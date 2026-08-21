import React, { useState, useEffect } from 'react';
import {
  Store,
  Phone,
  Bell,
  Clock,
  User as UserIcon,
  ChevronDown,
  Settings,
  HelpCircle,
  LogOut,
  Key,
  Printer,
  MessageSquare,
  CheckCircle,
  FileCode,
} from 'lucide-react';
import { BusinessSettings, CallLog, User } from '../types';

interface HeaderProps {
  businessSettings: BusinessSettings;
  currentUser: User;
  activeCallsCount: number;
  latestCall: CallLog | null;
  onOpenCallLogs: () => void;
  onOpenSettings: () => void;
  onOpenPrinter: () => void;
  onOpenFeedback: () => void;
  onOpenProfile: () => void;
  onDownloadZip: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  businessSettings,
  currentUser,
  activeCallsCount,
  latestCall,
  onOpenCallLogs,
  onOpenSettings,
  onOpenPrinter,
  onOpenFeedback,
  onOpenProfile,
  onDownloadZip,
}) => {
  const [time, setTime] = useState(new Date());
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header id="safepos-header" className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Left: Brand & Business Name */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            {businessSettings.logo_url ? (
              <img
                src={businessSettings.logo_url}
                alt="Logo"
                className="w-10 h-10 rounded-lg object-cover ring-2 ring-emerald-500/50 bg-slate-800"
              />
            ) : (
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center font-bold text-xl shadow-lg shadow-emerald-500/20">
                SP
              </div>
            )}
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-lg tracking-wide text-white">
                  SafePos <span className="text-emerald-400 font-semibold text-xs bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-500/30">V2 PRO</span>
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium truncate max-w-[200px] sm:max-w-xs">
                {businessSettings.business_name}
              </p>
            </div>
          </div>
        </div>

        {/* Center: Live Call Alert Badge & Download ZIP */}
        <div className="hidden md:flex items-center space-x-3">
          {latestCall && !latestCall.handled ? (
            <button
              onClick={onOpenCallLogs}
              className="flex items-center space-x-2 bg-amber-500/20 text-amber-300 border border-amber-500/40 px-3 py-1.5 rounded-full text-xs font-semibold animate-pulse hover:bg-amber-500/30 transition"
            >
              <Phone className="w-4 h-4 text-amber-400 animate-bounce" />
              <span>Gelen Arama: <strong className="text-white">{latestCall.phone}</strong> ({latestCall.full_name})</span>
            </button>
          ) : (
            <div className="flex items-center space-x-2 text-xs text-slate-400 bg-slate-800/80 px-3 py-1.5 rounded-full border border-slate-700/60">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              <span>Santral & Çağrı Sistemi Aktif</span>
            </div>
          )}

          <button
            onClick={onDownloadZip}
            aria-label="Proje Kaynak Kodunu İndir"
            className="flex items-center space-x-1.5 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            title="SafePos V2 Proje Kaynak Kodunu ZIP Olarak İndir"
          >
            <FileCode className="w-4 h-4" />
            <span>V2 ZIP İndir</span>
          </button>
        </div>

        {/* Right: Clock & User Profile Icon Dropdown */}
        <div className="flex items-center space-x-4">
          <div className="hidden lg:flex items-center space-x-1.5 text-xs text-slate-300 font-mono bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
            <Clock className="w-3.5 h-3.5 text-emerald-400" />
            <span>{time.toLocaleTimeString('tr-TR')}</span>
          </div>

          {/* Call Logs Badge */}
          <button
            onClick={onOpenCallLogs}
            aria-label="Arama Kayıtları"
            className="relative p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            title="Arama Kayıtları"
          >
            <Phone className="w-5 h-5" />
            {activeCallsCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-amber-500 text-slate-900 font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center animate-pulse">
                {activeCallsCount}
              </span>
            )}
          </button>

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              aria-label="Kullanıcı Menüsü"
              aria-expanded={showProfileMenu}
              aria-haspopup="true"
              className="flex items-center space-x-2 p-1.5 hover:bg-slate-800 rounded-xl transition border border-slate-700/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white font-bold flex items-center justify-center text-sm shadow-inner">
                {currentUser.full_name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-semibold text-white leading-tight">{currentUser.full_name}</p>
                <p className="text-[10px] text-emerald-400 font-medium uppercase">{currentUser.role_id}</p>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>

            {/* Profile Dropdown Menu */}
            {showProfileMenu && (
              <div
                className="absolute right-0 mt-2 w-64 bg-slate-800 rounded-xl shadow-2xl border border-slate-700 py-2 z-50 text-slate-200 animate-in fade-in slide-in-from-top-2 duration-150"
                onClick={() => setShowProfileMenu(false)}
              >
                <div className="px-4 py-3 border-b border-slate-700">
                  <p className="text-sm font-bold text-white">{currentUser.full_name}</p>
                  <p className="text-xs text-slate-400 truncate">{currentUser.email}</p>
                  <div className="mt-2 inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Rol: {currentUser.role_id.toUpperCase()}
                  </div>
                </div>

                <div className="py-1">
                  <button
                    onClick={onOpenProfile}
                    className="w-full text-left px-4 py-2 text-xs hover:bg-slate-700 flex items-center space-x-2.5 transition"
                  >
                    <UserIcon className="w-4 h-4 text-emerald-400" />
                    <span>Profilim & Şifre Değiştir</span>
                  </button>

                  <button
                    onClick={onOpenFeedback}
                    className="w-full text-left px-4 py-2 text-xs hover:bg-slate-700 flex items-center space-x-2.5 transition"
                  >
                    <MessageSquare className="w-4 h-4 text-blue-400" />
                    <span>Geri Bildirim Gönder</span>
                  </button>

                  <button
                    onClick={onOpenSettings}
                    className="w-full text-left px-4 py-2 text-xs hover:bg-slate-700 flex items-center space-x-2.5 transition"
                  >
                    <Settings className="w-4 h-4 text-amber-400" />
                    <span>İşletme Ayarları</span>
                  </button>

                  <button
                    onClick={onOpenPrinter}
                    className="w-full text-left px-4 py-2 text-xs hover:bg-slate-700 flex items-center space-x-2.5 transition"
                  >
                    <Printer className="w-4 h-4 text-indigo-400" />
                    <span>Yazıcı & Fiş Ayarları</span>
                  </button>
                </div>

                <div className="border-t border-slate-700 pt-1">
                  <button
                    onClick={() => alert('Oturum kapatıldı. Yeniden giriş yapabilirsiniz.')}
                    className="w-full text-left px-4 py-2 text-xs text-rose-400 hover:bg-slate-700 flex items-center space-x-2.5 transition"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Çıkış Yap</span>
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>

      </div>
    </header>
  );
};
