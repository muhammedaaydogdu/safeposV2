import React, { useState } from 'react';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  UserPlus,
  ShoppingBag,
  CreditCard,
  Banknote,
  CheckCircle2,
  Printer,
  MapPin,
  Tag,
  Percent,
} from 'lucide-react';
import {
  BusinessSettings,
  Customer,
  Order,
  OrderItem,
  Payment,
  Product,
} from '../types';

interface POSViewProps {
  products: Product[];
  categories: string[];
  customers: Customer[];
  payments: Payment[];
  businessSettings: BusinessSettings;
  selectedCustomerForOrder?: Customer | null;
  onOrderCompleted: (order: Order) => void;
  onAddNewCustomer: (cust: Partial<Customer>) => Promise<Customer>;
}

export const POSView: React.FC<POSViewProps> = ({
  products,
  categories,
  customers,
  payments,
  businessSettings,
  selectedCustomerForOrder,
  onOrderCompleted,
  onAddNewCustomer,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Tümü');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [cart, setCart] = useState<OrderItem[]>([]);

  // Customer & Address selection
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    selectedCustomerForOrder || customers[0] || null
  );
  const [selectedAddress, setSelectedAddress] = useState<string>(
    selectedCustomerForOrder?.address || customers[0]?.address || ''
  );

  // Discount & Payment
  const [discountType, setDiscountType] = useState<'fixed' | 'percent'>('fixed');
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [paymentId, setPaymentId] = useState<number>(payments[0]?.id || 1);
  const [orderNote, setOrderNote] = useState<string>('');

  // Quick New Customer Modal
  const [showQuickCustomerModal, setShowQuickCustomerModal] = useState(false);
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustName, setNewCustName] = useState('');
  const [newCustAddress, setNewCustAddress] = useState('');

  // Filter products by category and search - Optimize with useMemo to prevent redundant filtering when cart, notes, or discount states change
  const filteredProducts = React.useMemo(() => {
    return products.filter((p) => {
      if (!p.active) return false;
      const matchCategory =
        selectedCategory === 'Tümü' || p.category === selectedCategory;
      const matchSearch = p.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  // Cart operations
  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product_id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product_id === product.id
            ? {
                ...item,
                quantity: item.quantity + 1,
                total: (item.quantity + 1) * item.unit_price,
              }
            : item
        );
      }
      return [
        ...prev,
        {
          product_id: product.id,
          product_name: product.name,
          quantity: 1,
          unit_price: product.price,
          vat_rate: product.vat_rate || 10,
          total: product.price,
        },
      ];
    });
  };

  const updateQuantity = (productId: number, delta: number) => {
    setCart((prev) => {
      return prev
        .map((item) => {
          if (item.product_id === productId) {
            const newQty = item.quantity + delta;
            if (newQty <= 0) return null;
            return {
              ...item,
              quantity: newQty,
              total: newQty * item.unit_price,
            };
          }
          return item;
        })
        .filter(Boolean) as OrderItem[];
    });
  };

  const removeFromCart = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.product_id !== productId));
  };

  // Calculations
  const subtotal = cart.reduce((acc, item) => acc + item.total, 0);

  // VAT calculations based on individual item rates
  const vatTotal = cart.reduce((acc, item) => {
    const itemVat = (item.total * (item.vat_rate / 100)) / (1 + item.vat_rate / 100);
    return acc + itemVat;
  }, 0);

  let calculatedDiscount = 0;
  if (discountType === 'percent') {
    calculatedDiscount = (subtotal * discountValue) / 100;
  } else {
    calculatedDiscount = discountValue;
  }
  calculatedDiscount = Math.min(subtotal, Math.max(0, calculatedDiscount));

  const grandTotal = Math.max(0, subtotal - calculatedDiscount);

  // Handle Quick Customer Add
  const handleSaveQuickCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustPhone || !newCustName) return;
    const created = await onAddNewCustomer({
      phone: newCustPhone,
      full_name: newCustName,
      address: newCustAddress,
    });
    setSelectedCustomer(created);
    setSelectedAddress(created.address || '');
    setShowQuickCustomerModal(false);
    setNewCustPhone('');
    setNewCustName('');
    setNewCustAddress('');
  };

  // Handle Complete Order
  const handleCheckout = () => {
    if (cart.length === 0) {
      alert('Lütfen sepete en az bir ürün ekleyin.');
      return;
    }

    const paymentObj = payments.find((p) => p.id === paymentId);

    const newOrder: Order = {
      id: Date.now(),
      customer_id: selectedCustomer ? selectedCustomer.id : 0,
      customer_name: selectedCustomer ? selectedCustomer.full_name : 'Misafir Müşteri',
      customer_phone: selectedCustomer ? selectedCustomer.phone : '',
      payment_id: paymentId,
      payment_name: paymentObj ? paymentObj.name : 'Nakit Kasa',
      subtotal,
      vat_total: Math.round(vatTotal * 100) / 100,
      discount: Math.round(calculatedDiscount * 100) / 100,
      total: Math.round(grandTotal * 100) / 100,
      note: orderNote,
      delivery_address: selectedAddress || selectedCustomer?.address || '',
      status: 'TAMAMLANDI',
      created_at: new Date().toISOString(),
      items: cart,
    };

    onOrderCompleted(newOrder);
    setCart([]);
    setOrderNote('');
    setDiscountValue(0);
  };

  // Keyboard Shortcuts Hook
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 1. F4: Focus Search Input
      if (e.key === 'F4') {
        e.preventDefault();
        const searchInput = document.querySelector('input[placeholder*="Ürün adı ile ara"]') as HTMLInputElement;
        if (searchInput) {
          searchInput.focus();
          searchInput.select();
        }
      }

      // 2. F2: Complete Order (Checkout)
      if (e.key === 'F2') {
        e.preventDefault();
        if (cart.length > 0) {
          handleCheckout();
        }
      }

      // 3. F9: Open Quick Customer Modal
      if (e.key === 'F9') {
        e.preventDefault();
        setShowQuickCustomerModal(true);
      }

      // 4. Escape: Close Quick Customer Modal or clear search query
      if (e.key === 'Escape') {
        if (showQuickCustomerModal) {
          setShowQuickCustomerModal(false);
        } else if (searchQuery) {
          setSearchQuery('');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    cart,
    searchQuery,
    showQuickCustomerModal,
    selectedCustomer,
    selectedAddress,
    paymentId,
    orderNote,
    discountType,
    discountValue,
    subtotal,
    vatTotal,
    calculatedDiscount,
    grandTotal,
  ]);

  return (
    <div className="flex-1 flex flex-col lg:flex-row h-full overflow-hidden bg-slate-950 text-slate-100">
      
      {/* Left Column: Categories & Products */}
      <div className="flex-1 flex flex-col p-4 overflow-y-auto space-y-4 border-r border-slate-800">
        
        {/* Search & Category Pills */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Ürün adı ile ara (örn: Adana, Pide, Kola)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900 text-slate-100 placeholder-slate-500 text-xs pl-10 pr-12 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-emerald-500 transition"
            />
            <kbd className="absolute right-3 top-2.5 text-[9px] font-mono bg-slate-850 text-slate-400 px-1.5 py-0.5 rounded border border-slate-800 select-none">
              F4
            </kbd>
          </div>

          <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
            <button
              onClick={() => setSelectedCategory('Tümü')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                selectedCategory === 'Tümü'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              Tümü ({products.filter((p) => p.active).length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                  selectedCategory === cat
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                    : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
          {filteredProducts.map((product) => {
            const inCart = cart.find((item) => item.product_id === product.id);

            return (
              <div
                key={product.id}
                onClick={() => addToCart(product)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    addToCart(product);
                  }
                }}
                aria-label={`${product.name}, ${product.price.toFixed(2)} TL, ${product.category}. Sepete eklemek için Enter veya Boşluk tuşuna basın.`}
                className={`group cursor-pointer bg-slate-900 hover:bg-slate-850 rounded-2xl p-3 border transition flex flex-col justify-between relative overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  inCart ? 'border-emerald-500/80 ring-2 ring-emerald-500/30 bg-slate-900/90' : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                {inCart && (
                  <div className="absolute top-2 right-2 bg-emerald-500 text-slate-950 font-bold text-[11px] w-6 h-6 rounded-full flex items-center justify-center shadow-lg">
                    {inCart.quantity}
                  </div>
                )}

                <div className="space-y-2">
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-full h-24 rounded-xl object-cover bg-slate-800 group-hover:scale-105 transition duration-200"
                    />
                  ) : (
                    <div className="w-full h-20 rounded-xl bg-slate-800 flex items-center justify-center text-slate-600 font-bold text-xs">
                      SafePos
                    </div>
                  )}

                  <div>
                    <span className="text-[10px] text-slate-400 font-medium">{product.category}</span>
                    <h4 className="text-xs font-bold text-white line-clamp-2 leading-snug">{product.name}</h4>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between pt-2 border-t border-slate-800">
                  <div>
                    <span className="text-xs font-extrabold text-emerald-400">{product.price.toFixed(2)} ₺</span>
                    <span className="text-[10px] text-slate-500 ml-1">%{product.vat_rate} KDV</span>
                  </div>

                  <div className="w-7 h-7 rounded-lg bg-emerald-600/20 text-emerald-400 group-hover:bg-emerald-600 group-hover:text-white flex items-center justify-center transition">
                    <Plus className="w-4 h-4" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Column: Cart & Checkout Panel */}
      <div className="w-full lg:w-96 bg-slate-900 border-t lg:border-t-0 border-slate-800 flex flex-col h-full shrink-0">
        
        {/* Cart Header & Customer Selector */}
        <div className="p-4 border-b border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-white font-bold text-sm">
              <ShoppingBag className="w-4 h-4 text-emerald-400" />
              <span>Sipariş Sepeti</span>
              <span className="text-xs text-slate-400 font-normal">({cart.length} çeşit)</span>
            </div>
            {cart.length > 0 && (
              <button
                onClick={() => setCart([])}
                className="text-[11px] text-rose-400 hover:text-rose-300 font-medium flex items-center space-x-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Temizle</span>
              </button>
            )}
          </div>

          {/* Customer Selection Dropdown & Add Button */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Müşteri Seçimi</span>
              <button
                onClick={() => setShowQuickCustomerModal(true)}
                aria-label="Hızlı Müşteri Ekle (Klavye Kısayolu: F9)"
                className="text-emerald-400 hover:underline flex items-center space-x-1 text-[11px] font-semibold focus-visible:ring-2 focus-visible:ring-emerald-500 focus:outline-none rounded"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Yeni Ekle (F9)</span>
              </button>
            </div>

            <select
              value={selectedCustomer ? selectedCustomer.id : ''}
              onChange={(e) => {
                const custId = Number(e.target.value);
                const cust = customers.find((c) => c.id === custId) || null;
                setSelectedCustomer(cust);
                setSelectedAddress(cust?.address || '');
              }}
              className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-emerald-500"
            >
              <option value="">-- Misafir Müşteri --</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.full_name} ({c.phone})
                </option>
              ))}
            </select>

            {/* Delivery Address Selector if customer has multiple addresses */}
            {selectedCustomer && (
              <div className="pt-1">
                <div className="flex items-center space-x-1 text-[10px] text-slate-400 mb-1">
                  <MapPin className="w-3 h-3 text-emerald-400" />
                  <span>Teslimat Adresi</span>
                </div>
                {selectedCustomer.addresses && selectedCustomer.addresses.length > 0 ? (
                  <select
                    value={selectedAddress}
                    onChange={(e) => setSelectedAddress(e.target.value)}
                    className="w-full bg-slate-950 text-slate-300 text-[11px] px-2.5 py-1.5 rounded-lg border border-slate-800"
                  >
                    {selectedCustomer.addresses.map((addr) => (
                      <option key={addr.id} value={addr.address}>
                        [{addr.label}] {addr.address}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    placeholder="Adres bilgisi..."
                    value={selectedAddress}
                    onChange={(e) => setSelectedAddress(e.target.value)}
                    className="w-full bg-slate-950 text-slate-300 text-[11px] px-2.5 py-1.5 rounded-lg border border-slate-800"
                  />
                )}
              </div>
            )}
          </div>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {cart.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center text-slate-600 space-y-2">
              <ShoppingBag className="w-10 h-10 stroke-1" />
              <p className="text-xs">Sepetiniz boş. Sol taraftan ürün ekleyin.</p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.product_id}
                className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between"
              >
                <div className="flex-1 pr-2">
                  <h5 className="text-xs font-bold text-white leading-tight">{item.product_name}</h5>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {item.unit_price.toFixed(2)} ₺ x {item.quantity} ={' '}
                    <strong className="text-emerald-400 font-semibold">{item.total.toFixed(2)} ₺</strong>
                  </div>
                </div>

                <div className="flex items-center space-x-1.5 bg-slate-900 p-1 rounded-lg border border-slate-800">
                  <button
                    onClick={() => updateQuantity(item.product_id, -1)}
                    aria-label={`${item.product_name} miktarını azalt`}
                    className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center focus-visible:ring-2 focus-visible:ring-emerald-500 focus:outline-none"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-5 text-center text-xs font-bold text-white" aria-live="polite">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.product_id, 1)}
                    aria-label={`${item.product_name} miktarını artır`}
                    className="w-6 h-6 rounded bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center focus-visible:ring-2 focus-visible:ring-emerald-500 focus:outline-none"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Cart Totals & Payment Section */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 space-y-3">
          
          {/* Note Input */}
          <input
            type="text"
            placeholder="Sipariş Notu (örn: Köz biber bol olsun, zili çalmayın)..."
            value={orderNote}
            onChange={(e) => setOrderNote(e.target.value)}
            className="w-full bg-slate-900 text-slate-200 text-xs px-3 py-1.5 rounded-lg border border-slate-800 focus:outline-none"
          />

          {/* Discount & Payment Types */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <span className="text-[10px] text-slate-400 block mb-1">İndirim Türü & Tutar</span>
              <div className="flex items-center space-x-1">
                <button
                  type="button"
                  onClick={() => setDiscountType(discountType === 'fixed' ? 'percent' : 'fixed')}
                  className="px-2 py-1.5 bg-slate-800 hover:bg-slate-700 rounded text-xs font-bold text-emerald-400 border border-slate-700"
                >
                  {discountType === 'fixed' ? '₺' : '%'}
                </button>
                <input
                  type="number"
                  min="0"
                  value={discountValue || ''}
                  onChange={(e) => setDiscountValue(Number(e.target.value))}
                  placeholder="0"
                  className="w-full bg-slate-900 text-white text-xs px-2 py-1.5 rounded border border-slate-800 text-right"
                />
              </div>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 block mb-1">Ödeme Yöntemi</span>
              <select
                value={paymentId}
                onChange={(e) => setPaymentId(Number(e.target.value))}
                className="w-full bg-slate-900 text-slate-200 text-xs px-2 py-1.5 rounded border border-slate-800"
              >
                {payments.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Pricing Breakdown */}
          <div className="space-y-1 text-xs pt-2 border-t border-slate-800 text-slate-300">
            <div className="flex justify-between">
              <span>Ara Toplam:</span>
              <span>{subtotal.toFixed(2)} ₺</span>
            </div>

            <div className="flex justify-between text-[11px] text-slate-400">
              <span>Dahil KDV:</span>
              <span>{vatTotal.toFixed(2)} ₺</span>
            </div>

            {calculatedDiscount > 0 && (
              <div className="flex justify-between text-rose-400 font-semibold">
                <span>Uygulanan İndirim:</span>
                <span>-{calculatedDiscount.toFixed(2)} ₺</span>
              </div>
            )}

            <div className="flex justify-between text-base font-extrabold text-white pt-1.5 border-t border-slate-800">
              <span>TOPLAM:</span>
              <span className="text-emerald-400">{grandTotal.toFixed(2)} ₺</span>
            </div>
          </div>

          {/* Checkout Button */}
          <button
            onClick={handleCheckout}
            disabled={cart.length === 0}
            aria-label="Siparişi Tamamla ve Fiş Bastır (Klavye Kısayolu: F2)"
            className={`w-full py-3 rounded-xl font-bold text-xs shadow-lg flex items-center justify-center space-x-2 transition focus-visible:ring-2 focus-visible:ring-emerald-500 focus:outline-none ${
              cart.length > 0
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30 cursor-pointer'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Printer className="w-4 h-4" />
            <span>Siparişi Tamamla & Fiş Bastır (F2)</span>
          </button>
        </div>

      </div>

      {/* Quick Customer Add Modal */}
      {showQuickCustomerModal && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-2xl border border-slate-700 p-6 w-full max-w-sm space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <UserPlus className="w-4 h-4 text-emerald-400" />
              <span>Hızlı Müşteri Ekle</span>
            </h3>

            <form onSubmit={handleSaveQuickCustomer} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Telefon Numarası</label>
                <input
                  type="text"
                  required
                  placeholder="05321234567"
                  value={newCustPhone}
                  onChange={(e) => setNewCustPhone(e.target.value)}
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Müşteri Adı Soyadı</label>
                <input
                  type="text"
                  required
                  placeholder="Ahmet Öztürk"
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Teslimat Adresi</label>
                <textarea
                  rows={2}
                  placeholder="Adres detayları..."
                  value={newCustAddress}
                  onChange={(e) => setNewCustAddress(e.target.value)}
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowQuickCustomerModal(false)}
                  className="px-3 py-2 text-slate-400 hover:text-white"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl"
                >
                  Müşteriyi Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
