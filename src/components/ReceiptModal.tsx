import React from 'react';
import { Printer, X, Check, FileText } from 'lucide-react';
import { BusinessSettings, Order, PrinterSettings } from '../types';

interface ReceiptModalProps {
  order: Order | null;
  businessSettings: BusinessSettings;
  printerSettings: PrinterSettings;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  order,
  businessSettings,
  printerSettings,
  onClose,
}) => {
  if (!order) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
        
        {/* Modal Header */}
        <div className="bg-slate-800 px-6 py-4 flex items-center justify-between border-b border-slate-700">
          <div className="flex items-center space-x-2 text-emerald-400 font-bold text-sm">
            <Printer className="w-5 h-5" />
            <span>Sipariş Fişi Önizleme ({printerSettings.paper_width})</span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-700 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Thermal Receipt Body */}
        <div className="p-6 bg-slate-950 flex flex-col items-center">
          {/* Simulated Paper */}
          <div
            id="printable-receipt"
            className={`bg-white text-slate-900 font-mono text-xs p-6 rounded-sm shadow-xl w-full border border-slate-300 leading-relaxed ${
              printerSettings.paper_width === '58mm' ? 'max-w-[280px]' : 'max-w-[340px]'
            }`}
          >
            {/* Header / Logo */}
            <div className="text-center border-b border-dashed border-slate-400 pb-3 mb-3">
              {printerSettings.show_logo && businessSettings.logo_url && (
                <img
                  src={businessSettings.logo_url}
                  alt="Business Logo"
                  className="w-12 h-12 mx-auto mb-1 rounded object-cover"
                />
              )}
              <h2 className="font-extrabold text-sm uppercase tracking-wide">
                {businessSettings.business_name}
              </h2>
              <p className="text-[10px] text-slate-600">{businessSettings.address}</p>
              <p className="text-[10px] text-slate-600">Tel: {businessSettings.phone}</p>
              {businessSettings.tax_office && (
                <p className="text-[10px] text-slate-600">
                  {businessSettings.tax_office} V.N: {businessSettings.tax_number}
                </p>
              )}
              <div className="mt-2 text-[10px] font-bold tracking-wider text-slate-800">
                {printerSettings.header_text}
              </div>
            </div>

            {/* Order Info */}
            <div className="border-b border-dashed border-slate-400 pb-2 mb-2 text-[10px] space-y-0.5">
              <div className="flex justify-between">
                <span>Fiş No:</span>
                <span className="font-bold">#{order.id}</span>
              </div>
              <div className="flex justify-between">
                <span>Tarih:</span>
                <span>{new Date(order.created_at).toLocaleString('tr-TR')}</span>
              </div>
              <div className="flex justify-between">
                <span>Müşteri:</span>
                <span className="font-bold">{order.customer_name || 'Misafir'}</span>
              </div>
              {order.customer_phone && (
                <div className="flex justify-between">
                  <span>Tel:</span>
                  <span>{order.customer_phone}</span>
                </div>
              )}
              {printerSettings.show_customer_address && order.delivery_address && (
                <div className="mt-1 pt-1 border-t border-slate-200">
                  <span className="font-bold block">Teslimat Adresi:</span>
                  <span className="text-slate-700">{order.delivery_address}</span>
                </div>
              )}
            </div>

            {/* Items Table */}
            <div className="border-b border-dashed border-slate-400 pb-2 mb-2">
              <div className="flex justify-between font-bold text-[10px] border-b border-slate-300 pb-1 mb-1">
                <span>Ürün Adı</span>
                <span className="text-right">AdxFiyat = Toplam</span>
              </div>
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-[11px] py-0.5">
                  <span className="pr-2 truncate">
                    {item.quantity}x {item.product_name}
                  </span>
                  <span className="font-bold whitespace-nowrap">
                    {(item.unit_price * item.quantity).toFixed(2)} ₺
                  </span>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="space-y-1 text-right text-[11px] border-b border-dashed border-slate-400 pb-3 mb-3">
              <div className="flex justify-between">
                <span>Ara Toplam:</span>
                <span>{order.subtotal.toFixed(2)} ₺</span>
              </div>

              {printerSettings.show_tax_details && (
                <div className="flex justify-between text-[10px] text-slate-600">
                  <span>Dahil KDV Tutarı:</span>
                  <span>{order.vat_total.toFixed(2)} ₺</span>
                </div>
              )}

              {order.discount > 0 && (
                <div className="flex justify-between text-rose-600 font-semibold">
                  <span>İndirim:</span>
                  <span>-{order.discount.toFixed(2)} ₺</span>
                </div>
              )}

              <div className="flex justify-between text-sm font-extrabold text-black pt-1 border-t border-slate-300">
                <span>GENEL TOPLAM:</span>
                <span>{order.total.toFixed(2)} ₺</span>
              </div>

              <div className="flex justify-between text-[10px] text-slate-600 pt-1">
                <span>Ödeme Türü:</span>
                <span className="font-bold uppercase">{order.payment_name}</span>
              </div>
            </div>

            {/* Footer Notes */}
            <div className="text-center text-[10px] text-slate-600 space-y-1">
              {order.note && (
                <p className="font-bold text-slate-800 bg-slate-100 p-1 rounded">
                  Not: {order.note}
                </p>
              )}
              <p>{printerSettings.footer_text}</p>
              <p>{businessSettings.receipt_footer_note}</p>
              <p className="pt-2 text-[9px] text-slate-400">SafePos V2 Otomasyon Sistemi</p>
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="bg-slate-800 px-6 py-4 flex items-center justify-between border-t border-slate-700">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-700 rounded-xl transition"
          >
            Kapat
          </button>
          <button
            onClick={handlePrint}
            className="px-5 py-2.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-lg shadow-emerald-600/30 flex items-center space-x-2 transition"
          >
            <Printer className="w-4 h-4" />
            <span>Fişi Yazdır</span>
          </button>
        </div>

      </div>
    </div>
  );
};
