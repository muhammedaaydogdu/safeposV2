import React, { useState } from 'react';
import {
  Receipt,
  Search,
  CheckCircle,
  Clock,
  Truck,
  XCircle,
  Printer,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { Order } from '../types';

interface OrdersViewProps {
  orders: Order[];
  onUpdateOrderStatus: (orderId: number, status: Order['status']) => void;
  onOpenReceipt: (order: Order) => void;
}

export const OrdersView: React.FC<OrdersViewProps> = ({
  orders,
  onUpdateOrderStatus,
  onOpenReceipt,
}) => {
  const [selectedStatus, setSelectedStatus] = useState<string>('Tümü');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Pre-calculate status counts in a single O(N) pass to avoid repeated filter iterations during tab rendering
  const statusCounts = React.useMemo(() => {
    const counts: Record<string, number> = {
      Tümü: orders.length,
      HAZIRLANIYOR: 0,
      YOLDA: 0,
      TAMAMLANDI: 0,
      İPTAL: 0,
    };
    orders.forEach((o) => {
      if (counts[o.status] !== undefined) {
        counts[o.status]++;
      }
    });
    return counts;
  }, [orders]);

  // Filter orders by status and search query - Optimized with useMemo to prevent re-filtering on unrelated state updates
  // and hoists query string transformations outside the array iteration callback.
  const filteredOrders = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      const matchStatus =
        selectedStatus === 'Tümü' || o.status === selectedStatus;
      if (!matchStatus) return false;
      if (!q) return true;
      return (
        o.id.toString().includes(q) ||
        (o.customer_name && o.customer_name.toLowerCase().includes(q)) ||
        (o.customer_phone && o.customer_phone.includes(q))
      );
    });
  }, [orders, selectedStatus, searchQuery]);

  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'HAZIRLANIYOR':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
            <Clock className="w-3 h-3 mr-1 animate-spin" />
            Hazırlanıyor
          </span>
        );
      case 'YOLDA':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
            <Truck className="w-3 h-3 mr-1" />
            Yolda / Kuryede
          </span>
        );
      case 'TAMAMLANDI':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <CheckCircle className="w-3 h-3 mr-1" />
            Tamamlandı
          </span>
        );
      case 'İPTAL':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
            <XCircle className="w-3 h-3 mr-1" />
            İptal Edildi
          </span>
        );
    }
  };

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto bg-slate-950 text-slate-100">
      
      {/* Top Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-white flex items-center space-x-2">
            <Receipt className="w-6 h-6 text-emerald-400" />
            <span>Sipariş Yönetimi</span>
          </h1>
          <p className="text-xs text-slate-400">
            Tüm canlı, kurye ve geçmiş siparişleri takip edin ve durumlarını yönetin.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Sipariş no, müşteri veya tel ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900 text-slate-200 text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-3 overflow-x-auto">
        {['Tümü', 'HAZIRLANIYOR', 'YOLDA', 'TAMAMLANDI', 'İPTAL'].map((st) => (
          <button
            key={st}
            onClick={() => setSelectedStatus(st)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
              selectedStatus === st
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            {st === 'Tümü' ? 'Tüm Siparişler' : st} ({statusCounts[st] ?? 0})
          </button>
        ))}
      </div>

      {/* Orders List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredOrders.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-500 text-xs bg-slate-900/50 rounded-2xl border border-slate-800">
            Hiç sipariş bulunamadı.
          </div>
        ) : (
          filteredOrders.map((order) => (
            <div
              key={order.id}
              className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4 hover:border-slate-700 transition shadow-lg"
            >
              {/* Card Top */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-mono font-bold text-emerald-400">
                      Sipariş #{order.id}
                    </span>
                    {getStatusBadge(order.status)}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {new Date(order.created_at).toLocaleString('tr-TR')}
                  </p>
                </div>

                <button
                  onClick={() => onOpenReceipt(order)}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 flex items-center space-x-1.5 transition"
                >
                  <Printer className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Fiş Yazdır</span>
                </button>
              </div>

              {/* Customer Details */}
              <div className="text-xs space-y-1 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                <div className="flex justify-between font-semibold">
                  <span className="text-white">{order.customer_name || 'Misafir'}</span>
                  <span className="text-slate-400">{order.customer_phone}</span>
                </div>
                {order.delivery_address && (
                  <p className="text-slate-400 text-[11px] line-clamp-2">
                    Adres: {order.delivery_address}
                  </p>
                )}
                {order.note && (
                  <p className="text-amber-300 font-medium text-[11px] bg-amber-500/10 p-1.5 rounded mt-1">
                    Not: {order.note}
                  </p>
                )}
              </div>

              {/* Items List */}
              <div className="space-y-1.5 text-xs">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-slate-300">
                    <span>
                      {item.quantity}x {item.product_name}
                    </span>
                    <span className="font-semibold text-white">
                      {(item.unit_price * item.quantity).toFixed(2)} ₺
                    </span>
                  </div>
                ))}
              </div>

              {/* Payment & Totals */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px]">Ödeme Yöntemi</span>
                  <span className="font-bold text-slate-200 uppercase">{order.payment_name}</span>
                </div>

                <div className="text-right">
                  <span className="text-slate-400 block text-[10px]">Toplam Tutar</span>
                  <span className="text-base font-extrabold text-emerald-400">
                    {order.total.toFixed(2)} ₺
                  </span>
                </div>
              </div>

              {/* Action Buttons for Status Update */}
              <div className="pt-2 flex items-center space-x-2 overflow-x-auto">
                <button
                  onClick={() => onUpdateOrderStatus(order.id, 'HAZIRLANIYOR')}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition ${
                    order.status === 'HAZIRLANIYOR'
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  Hazırlanıyor Yap
                </button>
                <button
                  onClick={() => onUpdateOrderStatus(order.id, 'YOLDA')}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition ${
                    order.status === 'YOLDA'
                      ? 'bg-blue-600 text-white font-bold'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  Yolda Yap
                </button>
                <button
                  onClick={() => onUpdateOrderStatus(order.id, 'TAMAMLANDI')}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition ${
                    order.status === 'TAMAMLANDI'
                      ? 'bg-emerald-600 text-white font-bold'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  Tamamlandı Yap
                </button>
                <button
                  onClick={() => onUpdateOrderStatus(order.id, 'İPTAL')}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition ${
                    order.status === 'İPTAL'
                      ? 'bg-rose-600 text-white font-bold'
                      : 'bg-slate-800 text-rose-400 hover:bg-slate-700'
                  }`}
                >
                  İptal Et
                </button>
              </div>

            </div>
          ))
        )}
      </div>

    </div>
  );
};
