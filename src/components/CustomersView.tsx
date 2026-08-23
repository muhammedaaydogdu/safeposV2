import React, { useState } from 'react';
import {
  Users,
  Search,
  Plus,
  Phone,
  MapPin,
  FileText,
  ShoppingBag,
  Edit2,
  Trash2,
  CheckCircle,
} from 'lucide-react';
import { Customer, CustomerAddress } from '../types';

interface CustomersViewProps {
  customers: Customer[];
  onSaveCustomer: (cust: Partial<Customer>) => Promise<Customer>;
  onSelectCustomerForOrder: (cust: Customer) => void;
}

export const CustomersView: React.FC<CustomersViewProps> = ({
  customers,
  onSaveCustomer,
  onSelectCustomerForOrder,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCust, setSelectedCust] = useState<Customer | null>(
    customers[0] || null
  );

  // New/Edit Modal state
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [formPhone, setFormPhone] = useState('');
  const [formName, setFormName] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formNotes, setFormNotes] = useState('');

  // Memoize customer filtering to prevent unnecessary string operations and array filtering on unrelated re-renders
  const filteredCustomers = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) => {
      return (
        c.full_name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.address.toLowerCase().includes(q)
      );
    });
  }, [customers, searchQuery]);

  const handleOpenNew = () => {
    setEditId(null);
    setFormPhone('');
    setFormName('');
    setFormAddress('');
    setFormNotes('');
    setShowModal(true);
  };

  const handleOpenEdit = (cust: Customer) => {
    setEditId(cust.id);
    setFormPhone(cust.phone);
    setFormName(cust.full_name);
    setFormAddress(cust.address);
    setFormNotes(cust.notes || '');
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated = await onSaveCustomer({
      id: editId || undefined,
      phone: formPhone,
      full_name: formName,
      address: formAddress,
      notes: formNotes,
    });
    setSelectedCust(updated);
    setShowModal(false);
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row h-full overflow-hidden bg-slate-950 text-slate-100">
      
      {/* Left Column: Customer Search & List */}
      <div className="w-full md:w-80 bg-slate-900 border-r border-slate-800 flex flex-col h-full shrink-0">
        <div className="p-4 border-b border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-white flex items-center space-x-2">
              <Users className="w-4 h-4 text-emerald-400" />
              <span>Müşteri Rehberi ({customers.length})</span>
            </h2>
            <button
              onClick={handleOpenNew}
              className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center space-x-1 shadow-md shadow-emerald-600/30 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Yeni Ekle</span>
            </button>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Ad veya telefon ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 text-slate-200 text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Customer Items */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {filteredCustomers.map((cust) => {
            const isSelected = selectedCust?.id === cust.id;

            return (
              <div
                key={cust.id}
                onClick={() => setSelectedCust(cust)}
                className={`p-3 rounded-2xl border cursor-pointer transition ${
                  isSelected
                    ? 'bg-emerald-950/40 border-emerald-500/80 ring-1 ring-emerald-500/30'
                    : 'bg-slate-950 border-slate-850 hover:border-slate-750'
                }`}
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-white">{cust.full_name}</h4>
                  <span className="text-[10px] font-mono text-emerald-400">{cust.phone}</span>
                </div>
                <p className="text-[11px] text-slate-400 line-clamp-1 mt-1">{cust.address || 'Adres kaydı yok'}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Column: Selected Customer Details */}
      <div className="flex-1 p-6 overflow-y-auto space-y-6">
        {selectedCust ? (
          <div className="space-y-6 max-w-3xl">
            {/* Header */}
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
              <div>
                <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider">
                  Müşteri Profili
                </span>
                <h1 className="text-xl font-extrabold text-white mt-0.5">{selectedCust.full_name}</h1>
                <p className="text-xs text-slate-400 flex items-center space-x-2 mt-1">
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{selectedCust.phone}</span>
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => onSelectCustomerForOrder(selectedCust)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/30 flex items-center space-x-1.5 transition"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Bu Müşteriye Sipariş Al</span>
                </button>

                <button
                  onClick={() => handleOpenEdit(selectedCust)}
                  className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 transition"
                  title="Müşteri Bilgilerini Düzenle"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Addresses Card */}
            <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-3 shadow-lg">
              <h3 className="text-xs font-bold text-white flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-emerald-400" />
                <span>Kayıtlı Adresler ({selectedCust.addresses?.length || 1})</span>
              </h3>

              <div className="space-y-2">
                {selectedCust.addresses && selectedCust.addresses.length > 0 ? (
                  selectedCust.addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-start justify-between text-xs"
                    >
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-emerald-300">{addr.label}</span>
                          {addr.is_default && (
                            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-semibold border border-emerald-500/30">
                              Varsayılan
                            </span>
                          )}
                        </div>
                        <p className="text-slate-300 mt-1">{addr.address}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs text-slate-300">
                    {selectedCust.address || 'Adres bilgisi eklenmemiş.'}
                  </div>
                )}
              </div>
            </div>

            {/* Notes Card */}
            <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-2 shadow-lg">
              <h3 className="text-xs font-bold text-white flex items-center space-x-2">
                <FileText className="w-4 h-4 text-amber-400" />
                <span>Müşteri Özel Notu / Tercihleri</span>
              </h3>
              <p className="text-xs text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800 italic">
                {selectedCust.notes || 'Herhangi bir not eklenmemiş.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="h-full flex items-center justify-center text-slate-500 text-xs">
            Müşteri seçin.
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-2xl border border-slate-700 p-6 w-full max-w-md space-y-4">
            <h3 className="text-sm font-bold text-white">
              {editId ? 'Müşteri Düzenle' : 'Yeni Müşteri Ekle'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Telefon Numarası</label>
                <input
                  type="text"
                  required
                  placeholder="05321234567"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Ad Soyad</label>
                <input
                  type="text"
                  required
                  placeholder="Ahmet Öztürk"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Adres</label>
                <textarea
                  rows={2}
                  placeholder="Açık adres tanımı..."
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Özel Notlar</label>
                <input
                  type="text"
                  placeholder="Tercihler, kurye notları..."
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-slate-400 hover:text-white"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl"
                >
                  Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
