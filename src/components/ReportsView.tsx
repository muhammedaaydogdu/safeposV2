import React, { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  Percent,
  Calculator,
  RotateCcw,
  Download,
  DollarSign,
  PieChart,
  Sliders,
  CheckCircle,
  AlertCircle,
  FileSpreadsheet,
} from 'lucide-react';
import { Order, Product, TaxBreakdown } from '../types';

interface ReportsViewProps {
  orders: Order[];
  products: Product[];
  onBulkUpdateProducts: (params: {
    category?: string;
    type: 'percentage' | 'amount';
    value: number;
    vat_rate?: number;
  }) => Promise<void>;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  orders,
  products,
  onBulkUpdateProducts,
}) => {
  const [dateRange, setDateRange] = useState<'today' | 'week' | 'month' | 'all'>('all');

  // Bulk Price Update Wizard State
  const [bulkCategory, setBulkCategory] = useState<string>('Tümü');
  const [bulkType, setBulkType] = useState<'percentage' | 'amount'>('percentage');
  const [bulkValue, setBulkValue] = useState<number>(5); // default %5 zam
  const [bulkVatRate, setBulkVatRate] = useState<string>(''); // custom or selected KDV %
  const [showBulkSuccess, setShowBulkSuccess] = useState(false);

  // Filter orders by date range - Optimize with useMemo to prevent complex nested iterations on every form field keystroke
  const filteredOrders = React.useMemo(() => {
    const now = new Date();
    return orders.filter((o) => {
      if (o.status === 'İPTAL') return false;
      const orderDate = new Date(o.created_at);
      if (dateRange === 'today') {
        return orderDate.toDateString() === now.toDateString();
      }
      if (dateRange === 'week') {
        const oneWeekAgo = new Date(now.getTime() - 7 * 86400000);
        return orderDate >= oneWeekAgo;
      }
      if (dateRange === 'month') {
        return (
          orderDate.getMonth() === now.getMonth() &&
          orderDate.getFullYear() === now.getFullYear()
        );
      }
      return true;
    });
  }, [orders, dateRange]);

  // Comprehensive Tax & Accounting Calculations - Optimize with useMemo to avoid recomputing when bulk update wizard values change
  const accountingStats = React.useMemo(() => {
    const grossSales = filteredOrders.reduce((acc, o) => acc + o.subtotal, 0);
    const totalDiscounts = filteredOrders.reduce((acc, o) => acc + o.discount, 0);
    const totalNetRevenue = filteredOrders.reduce((acc, o) => acc + o.total, 0);

    // Calculate detailed KDV breakdown (%1, %10, %20, and custom)
    let vat1Base = 0, vat1Amount = 0;
    let vat10Base = 0, vat10Amount = 0;
    let vat20Base = 0, vat20Amount = 0;
    let customVatBase = 0, customVatAmount = 0;

    filteredOrders.forEach((order) => {
      order.items.forEach((item) => {
        const itemTotal = item.total;
        const rate = item.vat_rate || 10;
        const vatPart = (itemTotal * rate) / (100 + rate);
        const basePart = itemTotal - vatPart;

        if (rate === 1) {
          vat1Base += basePart;
          vat1Amount += vatPart;
        } else if (rate === 10) {
          vat10Base += basePart;
          vat10Amount += vatPart;
        } else if (rate === 20) {
          vat20Base += basePart;
          vat20Amount += vatPart;
        } else {
          customVatBase += basePart;
          customVatAmount += vatPart;
        }
      });
    });

    const totalCalculatedVat = vat1Amount + vat10Amount + vat20Amount + customVatAmount;
    // Estimated deductible VAT (gider KDV tahmini %40 of sales)
    const estimatedDeductibleVat = totalCalculatedVat * 0.4;
    const netPayableVat = Math.max(0, totalCalculatedVat - estimatedDeductibleVat);

    // Withholding tax (Muhtasar) estimate
    const estimatedMuhtasar = totalNetRevenue * 0.03; // ~%3 muhtasar/stopaj tahmini
    const stampTax = 308.5; // Sabit damga vergisi beyanname tutarı

    // Net Estimated Profit
    const netProfitEst = totalNetRevenue - totalCalculatedVat - totalDiscounts - estimatedMuhtasar;

    return {
      grossSales,
      totalDiscounts,
      totalNetRevenue,
      vat1Base,
      vat1Amount,
      vat10Base,
      vat10Amount,
      vat20Base,
      vat20Amount,
      customVatBase,
      customVatAmount,
      totalCalculatedVat,
      netPayableVat,
      estimatedMuhtasar,
      stampTax,
      netProfitEst,
    };
  }, [filteredOrders]);

  const {
    grossSales,
    totalDiscounts,
    totalNetRevenue,
    vat1Base,
    vat1Amount,
    vat10Base,
    vat10Amount,
    vat20Base,
    vat20Amount,
    customVatBase,
    customVatAmount,
    totalCalculatedVat,
    netPayableVat,
    estimatedMuhtasar,
    stampTax,
    netProfitEst,
  } = accountingStats;

  // Handle Bulk Update Submit
  const handleApplyBulkUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (confirm(`Seçilen kriterlerde (%${bulkValue} ${bulkType === 'percentage' ? 'zam' : 'fiyat güncellemesi'}) uygulansın mı?`)) {
      await onBulkUpdateProducts({
        category: bulkCategory === 'Tümü' ? undefined : bulkCategory,
        type: bulkType,
        value: bulkValue,
        vat_rate: bulkVatRate ? Number(bulkVatRate) : undefined,
      });
      setShowBulkSuccess(true);
      setTimeout(() => setShowBulkSuccess(false), 4000);
    }
  };

  // CSV Export
  const handleExportCSV = () => {
    const headers = ['Sipariş No', 'Müşteri', 'Ödeme', 'Tutar', 'KDV', 'Durum', 'Tarih'];
    const rows = filteredOrders.map((o) => [
      o.id,
      `"${o.customer_name}"`,
      `"${o.payment_name}"`,
      o.total.toFixed(2),
      o.vat_total.toFixed(2),
      o.status,
      new Date(o.created_at).toLocaleString('tr-TR'),
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `safepos-muhasebe-raporu-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto bg-slate-950 text-slate-100">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-white flex items-center space-x-2">
            <BarChart3 className="w-6 h-6 text-emerald-400" />
            <span>Kapsamlı Muhasebe, KDV & Vergi Raporları</span>
          </h1>
          <p className="text-xs text-slate-400">
            Ödenecek vergiler, KDV matrah dağılımı, Muhtasar tahmini ve toplu fiyat/KDV güncelleme sihirbazı.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {/* Date Filter */}
          <select
            value={dateRange}
            onChange={(e: any) => setDateRange(e.target.value)}
            className="bg-slate-900 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-800"
          >
            <option value="today">Bugün</option>
            <option value="week">Bu Hafta</option>
            <option value="month">Bu Ay</option>
            <option value="all">Tüm Zamanlar</option>
          </select>

          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/30 flex items-center space-x-1.5 transition"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Excel / CSV Raporu Al</span>
          </button>
        </div>
      </div>

      {/* Metric Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-2 shadow-lg">
          <span className="text-[11px] font-semibold text-slate-400 block">Toplam Net Ciro</span>
          <p className="text-2xl font-extrabold text-white">{totalNetRevenue.toFixed(2)} ₺</p>
          <span className="text-[10px] text-emerald-400 block">Brüt: {grossSales.toFixed(2)} ₺</span>
        </div>

        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-2 shadow-lg">
          <span className="text-[11px] font-semibold text-slate-400 block">Hesaplanan KDV</span>
          <p className="text-2xl font-extrabold text-amber-400">{totalCalculatedVat.toFixed(2)} ₺</p>
          <span className="text-[10px] text-slate-400 block">İndirilecek KDV sonrası net</span>
        </div>

        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-2 shadow-lg">
          <span className="text-[11px] font-semibold text-slate-400 block">Ödenecek Net KDV Tahmini</span>
          <p className="text-2xl font-extrabold text-rose-400">{netPayableVat.toFixed(2)} ₺</p>
          <span className="text-[10px] text-rose-300 block">Maliye beyanname tahmini</span>
        </div>

        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-2 shadow-lg">
          <span className="text-[11px] font-semibold text-slate-400 block">Tahmini Net Kar</span>
          <p className="text-2xl font-extrabold text-emerald-400">{netProfitEst.toFixed(2)} ₺</p>
          <span className="text-[10px] text-slate-400 block">Vergi ve iskontolar düşülmüş</span>
        </div>
      </div>

      {/* Tax & Accounting Format Breakdown Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Ödenecek Vergiler & KDV Matrah Dökümü */}
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4 shadow-lg">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <Calculator className="w-4 h-4 text-emerald-400" />
            <span>Ödenecek Vergiler & KDV Matrah Dağılımı</span>
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="p-2.5">KDV Oranı</th>
                  <th className="p-2.5 text-right">Matrah (KDV Hariç)</th>
                  <th className="p-2.5 text-right">Hesaplanan KDV</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-200">
                <tr>
                  <td className="p-2.5 font-bold text-emerald-400">%1 KDV (Temel Gıda / İçecek)</td>
                  <td className="p-2.5 text-right">{vat1Base.toFixed(2)} ₺</td>
                  <td className="p-2.5 text-right font-semibold">{vat1Amount.toFixed(2)} ₺</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-bold text-amber-400">%10 KDV (Hizmet / Yeme-İçme)</td>
                  <td className="p-2.5 text-right">{vat10Base.toFixed(2)} ₺</td>
                  <td className="p-2.5 text-right font-semibold">{vat10Amount.toFixed(2)} ₺</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-bold text-blue-400">%20 KDV (Genel Oran)</td>
                  <td className="p-2.5 text-right">{vat20Base.toFixed(2)} ₺</td>
                  <td className="p-2.5 text-right font-semibold">{vat20Amount.toFixed(2)} ₺</td>
                </tr>
                {customVatAmount > 0 && (
                  <tr>
                    <td className="p-2.5 font-bold text-indigo-400">Özel KDV Oranları</td>
                    <td className="p-2.5 text-right">{customVatBase.toFixed(2)} ₺</td>
                    <td className="p-2.5 text-right font-semibold">{customVatAmount.toFixed(2)} ₺</td>
                  </tr>
                )}
                <tr className="bg-slate-950/80 font-bold text-white border-t border-slate-700">
                  <td className="p-2.5">TOPLAM KDV HESABI</td>
                  <td className="p-2.5 text-right">
                    {(vat1Base + vat10Base + vat20Base + customVatBase).toFixed(2)} ₺
                  </td>
                  <td className="p-2.5 text-right text-emerald-400 font-extrabold">
                    {totalCalculatedVat.toFixed(2)} ₺
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Additional Tax Estimates (Muhtasar / Damga) */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>Muhtasar / Stopaj Vergisi Tahmini (~%3):</span>
              <span className="font-bold text-amber-300">{estimatedMuhtasar.toFixed(2)} ₺</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Aylık Beyanname Damga Vergisi:</span>
              <span className="font-bold text-slate-200">{stampTax.toFixed(2)} ₺</span>
            </div>
          </div>
        </div>

        {/* Toplu Fiyat Güncelleme Sihirbazı (%5 Zam Yap vb.) */}
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4 shadow-lg">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-amber-400" />
              <span>Toplu Fiyat & KDV Güncelleme Sihirbazı</span>
            </h3>
            <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2.5 py-0.5 rounded-full font-bold">
              %5 Zam Yap V2
            </span>
          </div>

          {showBulkSuccess && (
            <div className="bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 p-3 rounded-xl text-xs flex items-center space-x-2 animate-in fade-in">
              <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>Toplu fiyat güncellemesi tüm ürün kataloğuna başarıyla uygulandı!</span>
            </div>
          )}

          <form onSubmit={handleApplyBulkUpdate} className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-slate-400 block mb-1">Kategori Seçimi</label>
                <select
                  value={bulkCategory}
                  onChange={(e) => setBulkCategory(e.target.value)}
                  className="w-full bg-slate-950 text-slate-200 p-2 rounded-xl border border-slate-800"
                >
                  <option value="Tümü">Tüm Kategoriler</option>
                  {Array.from(new Set(products.map((p) => p.category))).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">İşlem Türü</label>
                <select
                  value={bulkType}
                  onChange={(e: any) => setBulkType(e.target.value)}
                  className="w-full bg-slate-950 text-slate-200 p-2 rounded-xl border border-slate-800"
                >
                  <option value="percentage">Yüzdelik Zam / İndirim (%)</option>
                  <option value="amount">Sabit Tutar Ekle (TL)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-slate-400 block mb-1">
                  {bulkType === 'percentage' ? 'Zam Oranı (%)' : 'Tutar (TL)'}
                </label>
                <div className="flex items-center space-x-1">
                  {[5, 10, 15, 20].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setBulkValue(rate)}
                      className={`px-2 py-1 rounded text-[11px] font-bold border transition ${
                        bulkValue === rate
                          ? 'bg-amber-500 text-slate-950 border-amber-400'
                          : 'bg-slate-950 text-slate-400 border-slate-800'
                      }`}
                    >
                      +{rate}%
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={bulkValue}
                  onChange={(e) => setBulkValue(Number(e.target.value))}
                  className="w-full mt-1.5 bg-slate-950 text-white p-2 rounded-xl border border-slate-800"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">
                  KDV Oranını Değiştir (Elle % Girin)
                </label>
                <input
                  type="number"
                  placeholder="Değişmeyecekse boş bırakın (örn: 10)"
                  value={bulkVatRate}
                  onChange={(e) => setBulkVatRate(e.target.value)}
                  className="w-full bg-slate-950 text-white p-2 rounded-xl border border-slate-800"
                />
              </div>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-[11px] text-slate-300">
              <span className="font-bold text-amber-300 block mb-1">Örnek Önizleme:</span>
              <p>
                100.00 TL tutarındaki bir ürün %{bulkValue} zam sonrası:{' '}
                <strong className="text-emerald-400">
                  {(100 * (1 + (bulkType === 'percentage' ? bulkValue : 0) / 100) + (bulkType === 'amount' ? bulkValue : 0)).toFixed(2)} TL
                </strong>{' '}
                olacaktır.
              </p>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 transition"
            >
              Toplu Güncellemeyi Kataloğa Uygula
            </button>
          </form>
        </div>

      </div>

    </div>
  );
};
