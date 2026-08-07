import React, { useState } from 'react';
import { Printer, Check, Eye, Sliders } from 'lucide-react';
import { BusinessSettings, PrinterSettings } from '../types';

interface PrinterViewProps {
  printerSettings: PrinterSettings;
  businessSettings: BusinessSettings;
  onSavePrinterSettings: (settings: PrinterSettings) => Promise<void>;
}

export const PrinterView: React.FC<PrinterViewProps> = ({
  printerSettings,
  businessSettings,
  onSavePrinterSettings,
}) => {
  const [formData, setFormData] = useState<PrinterSettings>({ ...printerSettings });
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSavePrinterSettings(formData);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 4000);
  };

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto bg-slate-950 text-slate-100">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-white flex items-center space-x-2">
            <Printer className="w-6 h-6 text-indigo-400" />
            <span>Yazıcı & Fiş Şablon Düzenleyici</span>
          </h1>
          <p className="text-xs text-slate-400">
            Termal fiş yazıcısı genişliği (80mm / 58mm), otomatik yazdırma ve başlık-dipnot ayarları.
          </p>
        </div>

        {savedSuccess && (
          <div className="bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>Yazıcı ayarları kaydedildi!</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Settings Form */}
        <form onSubmit={handleSubmit} className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4 shadow-lg text-xs">
          <h3 className="text-xs font-bold text-white border-b border-slate-800 pb-3 flex items-center space-x-2">
            <Sliders className="w-4 h-4 text-emerald-400" />
            <span>Termal Fiş Parametreleri</span>
          </h3>

          <div>
            <label className="text-slate-400 block mb-1 font-semibold">Kağıt Genişliği Formatı</label>
            <div className="grid grid-cols-3 gap-2">
              {(['80mm', '58mm', 'A4'] as const).map((width) => (
                <button
                  key={width}
                  type="button"
                  onClick={() => setFormData({ ...formData, paper_width: width })}
                  className={`py-2 rounded-xl font-bold border text-xs transition ${
                    formData.paper_width === width
                      ? 'bg-emerald-600 text-white border-emerald-500'
                      : 'bg-slate-950 text-slate-400 border-slate-800'
                  }`}
                >
                  {width}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-slate-300 font-semibold">Sipariş Sonrası Otomatik Fiş Yazdır</span>
              <input
                type="checkbox"
                checked={formData.auto_print}
                onChange={(e) => setFormData({ ...formData, auto_print: e.target.checked })}
                className="w-4 h-4 rounded text-emerald-600"
              />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-300 font-semibold">Fiş Başlığında İşletme Logosunu Göster</span>
              <input
                type="checkbox"
                checked={formData.show_logo}
                onChange={(e) => setFormData({ ...formData, show_logo: e.target.checked })}
                className="w-4 h-4 rounded text-emerald-600"
              />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-300 font-semibold">KDV Detaylarını Fişte Göster</span>
              <input
                type="checkbox"
                checked={formData.show_tax_details}
                onChange={(e) => setFormData({ ...formData, show_tax_details: e.target.checked })}
                className="w-4 h-4 rounded text-emerald-600"
              />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-300 font-semibold">Müşteri Adresini Teslimat Fişine Bas</span>
              <input
                type="checkbox"
                checked={formData.show_customer_address}
                onChange={(e) => setFormData({ ...formData, show_customer_address: e.target.checked })}
                className="w-4 h-4 rounded text-emerald-600"
              />
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-800">
            <div>
              <label className="text-slate-400 block mb-1 font-semibold">Fiş Üst Yazı Başlığı</label>
              <input
                type="text"
                value={formData.header_text}
                onChange={(e) => setFormData({ ...formData, header_text: e.target.value })}
                className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
              />
            </div>

            <div>
              <label className="text-slate-400 block mb-1 font-semibold">Fiş Alt Yazısı</label>
              <input
                type="text"
                value={formData.footer_text}
                onChange={(e) => setFormData({ ...formData, footer_text: e.target.value })}
                className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl shadow-lg shadow-emerald-600/30 transition"
          >
            Yazıcı Ayarlarını Kaydet
          </button>
        </form>

        {/* Live Thermal Receipt Preview Simulator */}
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4 shadow-lg flex flex-col items-center">
          <div className="w-full flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-xs font-bold text-white flex items-center space-x-2">
              <Eye className="w-4 h-4 text-emerald-400" />
              <span>Canlı Termal Fiş Önizleme ({formData.paper_width})</span>
            </h3>
            <button
              onClick={() => window.print()}
              className="text-[11px] font-bold text-emerald-400 hover:underline flex items-center space-x-1"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Test Çıktısı Al</span>
            </button>
          </div>

          <div
            className={`bg-white text-slate-900 font-mono text-[11px] p-5 rounded shadow-xl w-full border border-slate-300 leading-relaxed ${
              formData.paper_width === '58mm' ? 'max-w-[260px]' : 'max-w-[320px]'
            }`}
          >
            <div className="text-center border-b border-dashed border-slate-400 pb-2 mb-2">
              {formData.show_logo && businessSettings.logo_url && (
                <img src={businessSettings.logo_url} alt="Logo" className="w-10 h-10 mx-auto mb-1 rounded" />
              )}
              <h4 className="font-bold text-xs uppercase">{businessSettings.business_name}</h4>
              <p className="text-[10px] text-slate-600">{businessSettings.address}</p>
              <p className="text-[10px] text-slate-600">Tel: {businessSettings.phone}</p>
              <p className="font-bold text-[10px] mt-1">{formData.header_text}</p>
            </div>

            <div className="border-b border-dashed border-slate-400 pb-2 mb-2 space-y-0.5 text-[10px]">
              <div className="flex justify-between">
                <span>Fiş No: #1002</span>
                <span>07.08.2026 11:45</span>
              </div>
              <div className="flex justify-between font-bold">
                <span>Müşteri: Ahmet Yılmaz</span>
                <span>05321234567</span>
              </div>
              {formData.show_customer_address && (
                <p className="text-slate-700">Atatürk Cad. No:12 Kadıköy</p>
              )}
            </div>

            <div className="border-b border-dashed border-slate-400 pb-2 mb-2">
              <div className="flex justify-between py-0.5">
                <span>1x Adana Kebap</span>
                <span>280.00 ₺</span>
              </div>
              <div className="flex justify-between py-0.5">
                <span>1x Mercimek Çorbası</span>
                <span>90.00 ₺</span>
              </div>
            </div>

            <div className="space-y-0.5 text-right font-bold text-xs">
              <div className="flex justify-between text-[10px] font-normal">
                <span>Ara Toplam:</span>
                <span>370.00 ₺</span>
              </div>
              {formData.show_tax_details && (
                <div className="flex justify-between text-[10px] text-slate-600 font-normal">
                  <span>KDV (%10):</span>
                  <span>33.63 ₺</span>
                </div>
              )}
              <div className="flex justify-between text-sm pt-1 border-t border-slate-300">
                <span>TOPLAM:</span>
                <span>370.00 ₺</span>
              </div>
            </div>

            <div className="text-center text-[10px] text-slate-600 pt-3">
              <p>{formData.footer_text}</p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
