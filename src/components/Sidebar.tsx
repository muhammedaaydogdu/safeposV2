import React from 'react';
import {
  ShoppingCart,
  Receipt,
  Users,
  PhoneCall,
  Package,
  BarChart3,
  Settings,
  Printer,
  ShieldCheck,
  MessageSquare,
  HelpCircle,
} from 'lucide-react';
import { Permission } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  permissions: Permission;
  unhandledCallsCount: number;
  pendingOrdersCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  permissions,
  unhandledCallsCount,
  pendingOrdersCount,
}) => {
  const menuItems = [
    {
      id: 'pos',
      label: 'POS Kasa',
      icon: ShoppingCart,
      badge: null,
      permission: permissions.pos,
    },
    {
      id: 'orders',
      label: 'Siparişler',
      icon: Receipt,
      badge: pendingOrdersCount > 0 ? pendingOrdersCount : null,
      badgeColor: 'bg-emerald-500 text-white',
      permission: permissions.orders,
    },
    {
      id: 'customers',
      label: 'Müşteriler',
      icon: Users,
      badge: null,
      permission: permissions.customers,
    },
    {
      id: 'calls',
      label: 'Arama Takip',
      icon: PhoneCall,
      badge: unhandledCallsCount > 0 ? unhandledCallsCount : null,
      badgeColor: 'bg-amber-500 text-slate-900',
      permission: permissions.calls,
    },
    {
      id: 'products',
      label: 'Ürün Kataloğu',
      icon: Package,
      badge: null,
      permission: permissions.products,
    },
    {
      id: 'reports',
      label: 'Muhasebe & Raporlar',
      icon: BarChart3,
      badge: null,
      permission: permissions.reports,
    },
    {
      id: 'users',
      label: 'Roller & İzinler',
      icon: ShieldCheck,
      badge: null,
      permission: permissions.users,
    },
    {
      id: 'settings',
      label: 'İşletme Ayarları',
      icon: Settings,
      badge: null,
      permission: permissions.settings,
    },
    {
      id: 'printer',
      label: 'Yazıcı & Fiş',
      icon: Printer,
      badge: null,
      permission: permissions.printer,
    },
    {
      id: 'feedback',
      label: 'Geri Bildirimler',
      icon: MessageSquare,
      badge: null,
      permission: permissions.feedback,
    },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0 hidden md:flex">
      <nav aria-label="Ana Menü" className="p-4 space-y-1">
        <p className="px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
          Ana Menü
        </p>

        {menuItems.map((item) => {
          if (!item.permission) return null;
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon aria-hidden="true" className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>

              {item.badge !== null && (
                <span
                  aria-label={`${item.badge} adet bildirim`}
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    item.badgeColor || 'bg-slate-700 text-slate-200'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800 text-center text-slate-400 text-[11px]">
        <p className="font-semibold text-slate-300">SafePos V2 Pro</p>
        <p className="mt-0.5 text-slate-400">Lisanslı Kasa Otomasyonu</p>
      </div>
    </aside>
  );
};
