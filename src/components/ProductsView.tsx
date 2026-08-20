import React, { useState } from 'react';
import {
  Package,
  Plus,
  Search,
  Edit2,
  Trash2,
  Tag,
  Percent,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { Product } from '../types';

interface ProductsViewProps {
  products: Product[];
  categories: string[];
  onSaveProduct: (prod: Partial<Product>) => Promise<Product>;
  onDeleteProduct: (id: number) => Promise<void>;
  onAddCategory: (catName: string) => void;
}

export const ProductsView: React.FC<ProductsViewProps> = ({
  products,
  categories,
  onSaveProduct,
  onDeleteProduct,
  onAddCategory,
}) => {
  const [selectedCategory, setSelectedCategory] = useState('Tümü');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState(categories[0] || 'Genel');
  const [price, setPrice] = useState<number>(0);
  const [vatRate, setVatRate] = useState<number>(10);
  const [imageUrl, setImageUrl] = useState('');
  const [active, setActive] = useState(true);

  // New Category Modal
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCatName, setNewCatName] = useState('');

  // Filter products by category and search - Optimize with useMemo to prevent redundant filtering when managing modals, modal form fields, or active states
  const filteredProducts = React.useMemo(() => {
    return products.filter((p) => {
      const matchCategory =
        selectedCategory === 'Tümü' || p.category === selectedCategory;
      const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  const handleOpenNew = () => {
    setEditId(null);
    setName('');
    setCategory(categories[0] || 'Genel');
    setPrice(0);
    setVatRate(10);
    setImageUrl('');
    setActive(true);
    setShowModal(true);
  };

  const handleOpenEdit = (p: Product) => {
    setEditId(p.id);
    setName(p.name);
    setCategory(p.category);
    setPrice(p.price);
    setVatRate(p.vat_rate || 10);
    setImageUrl(p.image_url || '');
    setActive(p.active);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Security check: ensure image URL uses http or https protocol to prevent XSS (e.g. javascript: URIs)
    const trimmedUrl = imageUrl.trim();
    if (trimmedUrl && !/^https?:\/\//i.test(trimmedUrl)) {
      alert('Güvenlik Uyarısı: Görsel URL adresi yalnızca http:// veya https:// ile başlamalıdır.');
      return;
    }
    await onSaveProduct({
      id: editId || undefined,
      name,
      category,
      price: Number(price),
      vat_rate: Number(vatRate),
      image_url: trimmedUrl,
      active,
    });
    setShowModal(false);
  };

  const handleAddCatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    onAddCategory(newCatName.trim());
    setNewCatName('');
    setShowCategoryModal(false);
  };

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto bg-slate-950 text-slate-100">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-white flex items-center space-x-2">
            <Package className="w-6 h-6 text-emerald-400" />
            <span>Ürün & Kategori Yönetimi</span>
          </h1>
          <p className="text-xs text-slate-400">
            Fiyatlandırma, özel KDV oranları (%1, %10, %20 veya elle girilen) ve ürün görselleri.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowCategoryModal(true)}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition"
          >
            + Kategori Ekle
          </button>
          <button
            onClick={handleOpenNew}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/30 flex items-center space-x-1.5 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Yeni Ürün Ekle</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2 overflow-x-auto w-full sm:w-auto">
          <button
            onClick={() => setSelectedCategory('Tümü')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
              selectedCategory === 'Tümü'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            Tümü
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                selectedCategory === cat
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Ürün adı ile ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 text-slate-200 text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-800 focus:outline-none"
          />
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="p-3.5">Görsel / Ürün Adı</th>
                <th className="p-3.5">Kategori</th>
                <th className="p-3.5 text-right">Fiyat (TL)</th>
                <th className="p-3.5 text-center">KDV Oranı</th>
                <th className="p-3.5 text-center">Durum</th>
                <th className="p-3.5 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredProducts.map((p) => (
                <tr key={p.id} className="hover:bg-slate-850/50 transition">
                  <td className="p-3.5 flex items-center space-x-3">
                    {p.image_url ? (
                      <img
                        src={p.image_url}
                        alt={p.name}
                        className="w-10 h-10 rounded-lg object-cover bg-slate-800"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center font-bold text-[10px] text-slate-500">
                        SP
                      </div>
                    )}
                    <span className="font-bold text-white text-xs">{p.name}</span>
                  </td>
                  <td className="p-3.5 text-slate-400">{p.category}</td>
                  <td className="p-3.5 text-right font-extrabold text-emerald-400">
                    {p.price.toFixed(2)} ₺
                  </td>
                  <td className="p-3.5 text-center font-semibold text-slate-300">
                    %{p.vat_rate || 10}
                  </td>
                  <td className="p-3.5 text-center">
                    {p.active ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300">
                        Aktif
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-500">
                        Pasif
                      </span>
                    )}
                  </td>
                  <td className="p-3.5 text-right space-x-2">
                    <button
                      onClick={() => handleOpenEdit(p)}
                      className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg"
                      title="Düzenle"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={async () => {
                        if (confirm(`${p.name} silinsin mi?`)) {
                          await onDeleteProduct(p.id);
                        }
                      }}
                      className="p-1.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 rounded-lg"
                      title="Sil"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Product Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-2xl border border-slate-700 p-6 w-full max-w-md space-y-4">
            <h3 className="text-sm font-bold text-white">
              {editId ? 'Ürün Düzenle' : 'Yeni Ürün Ekle'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Ürün Adı</label>
                <input
                  type="text"
                  required
                  placeholder="örn: Adana Kebap"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 block mb-1">Kategori</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Fiyat (TL)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={price || ''}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
                  />
                </div>
              </div>

              {/* VAT Rate Selection / Custom Entry */}
              <div>
                <label className="text-slate-400 block mb-1">
                  KDV Oranı (%) — <span className="text-emerald-400 font-semibold">%1, %10, %20 veya Elle Giriniz</span>
                </label>
                <div className="flex items-center space-x-2">
                  {[1, 10, 20].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setVatRate(rate)}
                      className={`px-3 py-2 rounded-xl font-bold border transition ${
                        vatRate === rate
                          ? 'bg-emerald-600 text-white border-emerald-500'
                          : 'bg-slate-950 text-slate-400 border-slate-800'
                      }`}
                    >
                      %{rate}
                    </button>
                  ))}
                  <input
                    type="number"
                    placeholder="Özel KDV %"
                    value={vatRate || ''}
                    onChange={(e) => setVatRate(Number(e.target.value))}
                    className="w-24 bg-slate-950 text-white p-2 rounded-xl border border-slate-800 text-center font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Görsel URL (İsteğe Bağlı)</label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
                />
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="activeCheck"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="w-4 h-4 rounded text-emerald-600"
                />
                <label htmlFor="activeCheck" className="text-slate-300 font-semibold">
                  Ürün Satışta Aktif Olsun
                </label>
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

      {/* Add Category Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-2xl border border-slate-700 p-6 w-full max-w-sm space-y-4">
            <h3 className="text-sm font-bold text-white">Yeni Kategori Ekle</h3>
            <form onSubmit={handleAddCatSubmit} className="space-y-3 text-xs">
              <input
                type="text"
                required
                placeholder="örn: Yan Lezzetler, Soğuk Meze"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
              />
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  className="px-3 py-2 text-slate-400"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl"
                >
                  Kategori Ekle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
