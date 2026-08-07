import React, { useState } from 'react';
import {
  MessageSquare,
  Send,
  CheckCircle,
  Mail,
  Store,
  Inbox,
  Tag,
} from 'lucide-react';
import { BusinessSettings, Feedback } from '../types';

interface FeedbackViewProps {
  feedbacks: Feedback[];
  businessSettings: BusinessSettings;
  userName: string;
  onSendFeedback: (data: {
    user_name: string;
    subject: string;
    category: Feedback['category'];
    message: string;
  }) => Promise<void>;
}

export const FeedbackView: React.FC<FeedbackViewProps> = ({
  feedbacks,
  businessSettings,
  userName,
  onSendFeedback,
}) => {
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<Feedback['category']>('Öneri');
  const [message, setMessage] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !message) return;

    await onSendFeedback({
      user_name: userName,
      subject,
      category,
      message,
    });

    setSentSuccess(true);
    setSubject('');
    setMessage('');
    setTimeout(() => setSentSuccess(false), 5000);
  };

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto bg-slate-950 text-slate-100">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-white flex items-center space-x-2">
            <MessageSquare className="w-6 h-6 text-blue-400" />
            <span>Geri Bildirim & İstek Paneli</span>
          </h1>
          <p className="text-xs text-slate-400">
            Hata bildirimi, geliştirme önerisi ve görüşlerinizi doğrudan işletme yetkilisine iletin.
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 px-3.5 py-2 rounded-xl text-xs text-slate-300">
          <Mail className="w-4 h-4 text-emerald-400" />
          <span>Hedef E-Posta: <strong className="text-white">{businessSettings.email || 'muhammed.aaydogdu@gmail.com'}</strong></span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Send Feedback Form */}
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4 shadow-lg text-xs">
          <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3 flex items-center space-x-2">
            <Send className="w-4 h-4 text-emerald-400" />
            <span>Yeni Geri Bildirim İlet</span>
          </h3>

          {sentSuccess && (
            <div className="bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 p-3 rounded-xl flex items-center space-x-2 animate-in fade-in">
              <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>Geri bildiriminiz e-posta servisine başarıyla iletildi!</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="text-slate-400 block mb-1 font-semibold">İşletme Unvanı</label>
              <input
                type="text"
                disabled
                value={businessSettings.business_name}
                className="w-full bg-slate-950 text-slate-400 p-2.5 rounded-xl border border-slate-800 cursor-not-allowed font-semibold"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Gönderen</label>
                <input
                  type="text"
                  disabled
                  value={userName}
                  className="w-full bg-slate-950 text-slate-400 p-2.5 rounded-xl border border-slate-800"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Kategori</label>
                <select
                  value={category}
                  onChange={(e: any) => setCategory(e.target.value)}
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
                >
                  <option value="Hata Bildirimi">Hata Bildirimi</option>
                  <option value="Öneri">Öneri / İstek</option>
                  <option value="Teşekkür">Teşekkür</option>
                  <option value="Ek İstek">Ek Özellik İsteği</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-slate-400 block mb-1 font-semibold">Konu Başlığı</label>
              <input
                type="text"
                required
                placeholder="örn: V2 Rapor ekranı KDV dökümü"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
              />
            </div>

            <div>
              <label className="text-slate-400 block mb-1 font-semibold">Detaylı Mesajınız</label>
              <textarea
                rows={4}
                required
                placeholder="Lütfen istek veya görüşünüzü açıklayınız..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-extrabold rounded-xl shadow-lg shadow-blue-600/30 flex items-center justify-center space-x-2 transition"
            >
              <Send className="w-4 h-4" />
              <span>Geri Bildirimi Gönder</span>
            </button>
          </form>
        </div>

        {/* Feedback History Log */}
        <div className="lg:col-span-2 bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4 shadow-lg">
          <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3 flex items-center space-x-2">
            <Inbox className="w-4 h-4 text-amber-400" />
            <span>Gönderilen Geri Bildirim Geçmişi ({feedbacks.length})</span>
          </h3>

          <div className="space-y-3 max-h-[500px] overflow-y-auto">
            {feedbacks.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs">
                Henüz gönderilmiş geri bildirim kaydı yok.
              </div>
            ) : (
              feedbacks.map((fb) => (
                <div
                  key={fb.id}
                  className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-white text-sm">{fb.subject}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                        {fb.category}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500">
                      {new Date(fb.created_at).toLocaleString('tr-TR')}
                    </span>
                  </div>

                  <p className="text-slate-300 leading-relaxed">{fb.message}</p>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-900 text-[10px] text-slate-500">
                    <span>Gönderen: {fb.user_name} ({fb.business_name})</span>
                    <span className="text-emerald-400 font-semibold">
                      İletilen E-Posta: {fb.target_email}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
