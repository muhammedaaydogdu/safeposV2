import React, { useState } from 'react';
import { MessageSquare, X, Send, CheckCircle } from 'lucide-react';
import { BusinessSettings, Feedback } from '../types';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  businessSettings: BusinessSettings;
  userName: string;
  onSendFeedback: (data: {
    user_name: string;
    subject: string;
    category: Feedback['category'];
    message: string;
  }) => Promise<void>;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isOpen,
  onClose,
  businessSettings,
  userName,
  onSendFeedback,
}) => {
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<Feedback['category']>('Öneri');
  const [message, setMessage] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);

  if (!isOpen) return null;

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
    setTimeout(() => {
      setSentSuccess(false);
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 rounded-2xl border border-slate-700 p-6 w-full max-w-md space-y-4 shadow-2xl">
        
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <MessageSquare className="w-4 h-4 text-blue-400" />
            <span>Geri Bildirim Gönder</span>
          </h3>
          <button onClick={onClose} aria-label="Kapat" className="text-slate-400 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:outline-none rounded-lg p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {sentSuccess ? (
          <div className="p-6 text-center space-y-2">
            <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
            <h4 className="font-bold text-white text-sm">Geri Bildirim İletildi!</h4>
            <p className="text-xs text-slate-400">
              Görüşünüz {businessSettings.email || 'muhammed.aaydogdu@gmail.com'} adresine iletildi.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            <div>
              <label htmlFor="feedback-email" className="text-slate-400 block mb-1">Hedef E-Posta</label>
              <input
                id="feedback-email"
                type="text"
                disabled
                value={businessSettings.email || 'muhammed.aaydogdu@gmail.com'}
                className="w-full bg-slate-950 text-emerald-400 font-mono p-2.5 rounded-xl border border-slate-800 cursor-not-allowed"
              />
            </div>

            <div>
              <label htmlFor="feedback-category" className="text-slate-400 block mb-1">Kategori</label>
              <select
                id="feedback-category"
                value={category}
                onChange={(e: any) => setCategory(e.target.value)}
                className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800 focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:outline-none"
              >
                <option value="Hata Bildirimi">Hata Bildirimi</option>
                <option value="Öneri">Öneri</option>
                <option value="Teşekkür">Teşekkür</option>
                <option value="Ek İstek">Ek Özellik İsteği</option>
              </select>
            </div>

            <div>
              <label htmlFor="feedback-subject" className="text-slate-400 block mb-1">Konu Başlığı</label>
              <input
                id="feedback-subject"
                type="text"
                required
                placeholder="Konu başlığı..."
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800 focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:outline-none"
              />
            </div>

            <div>
              <label htmlFor="feedback-message" className="text-slate-400 block mb-1">Mesajınız</label>
              <textarea
                id="feedback-message"
                rows={3}
                required
                placeholder="Görüş, istek veya hata ayrıntısı..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800 focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:outline-none"
              />
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button type="button" onClick={onClose} className="px-4 py-2 text-slate-400">
                İptal
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl flex items-center space-x-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Gönder</span>
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
