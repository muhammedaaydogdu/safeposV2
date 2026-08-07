import React, { useState } from 'react';
import {
  Settings,
  Store,
  Mail,
  Phone,
  FileText,
  MapPin,
  Image as ImageIcon,
  CheckCircle,
  Save,
} from 'lucide-react';
import { BusinessSettings } from '../types';

interface SettingsViewProps {
  businessSettings: BusinessSettings;
  onSaveSettings: (settings: BusinessSettings) => Promise<void>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  businessSettings,
  onSaveSettings,
}) => {
  const [formData, setFormData] = useState<BusinessSettings>({ ...businessSettings });
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveSettings(formData);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 4000);
  };

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto bg-slate-950 text-slate-100">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-white flex items-center space-x-2">
            <Settings className="w-6 h-6 text-amber-400" />
            <span>İşletme & Genel Uygulama Ayarları</span>
          </h1>
          <p className="text-xs text-slate-400">
            SafePos V2 genel adı altında işletmenizin adı, logosu, e-postası, adresi ve fiş bilgileri.
          </p>
        </div>

        {savedSuccess && (
          <div className="bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 animate-in fade-in">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span>İşletme ayarları başarıyla kaydedildi!</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">
        
        {/* Business Identity Card */}
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4 shadow-lg">
          <h3 className="text-xs font-bold text-white flex items-center space-x-2 border-b border-slate-800 pb-3">
            <Store className="w-4 h-4 text-emerald-400" />
            <span>İşletme Kimliği & Logo</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-slate-400 block mb-1 font-semibold">İşletme Ticari Unvanı / Adı</label>
              <input
                type="text"
                required
                value={formData.business_name}
                onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800 focus:border-emerald-500"
              />
              <p className="text-[10px] text-slate-500 mt-1">
                Anasayfa, fiş başlığı ve e-posta bildirimi üst bilgisinde görüntülenir.
              </p>
            </div>

            <div>
              <label className="text-slate-400 block mb-1 font-semibold">Uygulama Genel İsmi</label>
              <input
                type="text"
                required
                value={formData.app_title || 'SafePos V2'}
                onChange={(e) => setFormData({ ...formData, app_title: e.target.value })}
                className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
              />
            </div>
          </div>

          {/* Logo Upload / URL with Preview */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <label className="text-slate-400 block text-xs font-semibold">İşletme Logo Yükleme / URL</label>
            <div className="flex items-center space-x-4">
              {formData.logo_url ? (
                <img
                  src={formData.logo_url}
                  alt="Business Logo Preview"
                  className="w-16 h-16 rounded-2xl object-cover bg-slate-950 border border-slate-700 shadow-md"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-600 font-bold text-xs">
                  Logo
                </div>
              )}

              <div className="flex-1 space-y-1">
                <input
                  type="text"
                  placeholder="https://..."
                  value={formData.logo_url}
                  onChange={(e) => setFormData({ ...formData, logo_url: e.target.value })}
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800 text-xs"
                />
                <p className="text-[10px] text-slate-500">
                  Logo doğrudan üst menüde, basılı fişlerde ve bildirimlerde görünür.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact & Email Routing */}
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4 shadow-lg">
          <h3 className="text-xs font-bold text-white flex items-center space-x-2 border-b border-slate-800 pb-3">
            <Mail className="w-4 h-4 text-blue-400" />
            <span>İletişim & Geri Bildirim E-Posta Yönlendirmesi</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-slate-400 block mb-1 font-semibold">
                İşletme E-Posta Adresi (Geri Bildirim Yönlendirmesi)
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
              />
              <p className="text-[10px] text-amber-400 mt-1 font-medium">
                Geri bildirimler ve sistem güncellemeleri bu adres üzerinden yönlendirilir.
              </p>
            </div>

            <div>
              <label className="text-slate-400 block mb-1 font-semibold">Telefon Numarası</label>
              <input
                type="text"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
              />
            </div>
          </div>
        </div>

        {/* Tax & Legal Address */}
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4 shadow-lg">
          <h3 className="text-xs font-bold text-white flex items-center space-x-2 border-b border-slate-800 pb-3">
            <FileText className="w-4 h-4 text-amber-400" />
            <span>Fatura, Vergi & Açık Adres Detayları</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-slate-400 block mb-1 font-semibold">Vergi Dairesi</label>
              <input
                type="text"
                value={formData.tax_office}
                onChange={(e) => setFormData({ ...formData, tax_office: e.target.value })}
                className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
              />
            </div>

            <div>
              <label className="text-slate-400 block mb-1 font-semibold">Vergi Numarası</label>
              <input
                type="text"
                value={formData.tax_number}
                onChange={(e) => setFormData({ ...formData, tax_number: e.target.value })}
                className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
              />
            </div>
          </div>

          <div className="text-xs space-y-1">
            <label className="text-slate-400 block font-semibold">İşletme Açık Adresi</label>
            <textarea
              rows={2}
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
            />
          </div>

          <div className="text-xs space-y-1">
            <label className="text-slate-400 block font-semibold">Fiş Alt Yazısı / Teşekkür Notu</label>
            <input
              type="text"
              value={formData.receipt_footer_note}
              onChange={(e) => setFormData({ ...formData, receipt_footer_note: e.target.value })}
              className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
            />
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-600/30 flex items-center space-x-2 transition"
          >
            <Save className="w-4 h-4" />
            <span>Tüm İşletme Ayarlarını Kaydet</span>
          </button>
        </div>

      </form>

    </div>
  );
};
