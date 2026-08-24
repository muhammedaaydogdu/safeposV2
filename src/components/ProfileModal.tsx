import React, { useState } from 'react';
import { User as UserIcon, X, Key, CheckCircle } from 'lucide-react';
import { User } from '../types';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onUpdatePassword: (newPass: string) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUpdatePassword,
}) => {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!newPassword || newPassword.trim().length < 6) {
      setErrorMsg('Yeni şifre en az 6 karakter olmalıdır.');
      return;
    }
    onUpdatePassword(newPassword);
    setSuccessMsg(true);
    setTimeout(() => {
      setSuccessMsg(false);
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 rounded-2xl border border-slate-700 p-6 w-full max-w-md space-y-4 shadow-2xl">
        
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <UserIcon className="w-4 h-4 text-emerald-400" />
            <span>Kullanıcı Profili & Güvenlik</span>
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Ad Soyad:</span>
            <span className="font-bold text-white">{currentUser.full_name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Kullanıcı Adı:</span>
            <span className="font-mono text-emerald-400">@{currentUser.username}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">E-posta:</span>
            <span className="text-slate-200">{currentUser.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Sistem Rolü:</span>
            <span className="font-bold text-amber-400 uppercase">{currentUser.role_id}</span>
          </div>
        </div>

        {successMsg ? (
          <div className="p-4 bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 rounded-xl text-center text-xs flex items-center justify-center space-x-2">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span>Şifreniz başarıyla güncellendi!</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3 text-xs pt-2">
            <h4 className="font-bold text-white text-xs flex items-center space-x-1.5">
              <Key className="w-3.5 h-3.5 text-amber-400" />
              <span>Şifre Değiştir</span>
            </h4>

            <div>
              <label className="text-slate-400 block mb-1">Mevcut Şifre</label>
              <input
                type="password"
                required
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
              />
            </div>

            <div>
              <label className="text-slate-400 block mb-1">Yeni Şifre</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
              />
            </div>

            {errorMsg && (
              <p className="text-rose-400 text-xs font-medium">{errorMsg}</p>
            )}

            <div className="flex justify-end space-x-2 pt-2">
              <button type="button" onClick={onClose} className="px-4 py-2 text-slate-400">
                İptal
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl"
              >
                Şifreyi Güncelle
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
