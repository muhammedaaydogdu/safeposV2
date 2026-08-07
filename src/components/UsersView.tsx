import React, { useState } from 'react';
import {
  ShieldCheck,
  UserPlus,
  Lock,
  CheckCircle,
  XCircle,
  Key,
  RotateCcw,
  Edit,
  Trash2,
  Sliders,
} from 'lucide-react';
import { Permission, Role, User } from '../types';

interface UsersViewProps {
  users: User[];
  roles: Role[];
  onSaveUser: (user: Partial<User>) => Promise<User>;
  onDeleteUser: (id: number) => Promise<void>;
  onSaveRole: (role: Role) => Promise<Role>;
}

export const UsersView: React.FC<UsersViewProps> = ({
  users,
  roles,
  onSaveUser,
  onDeleteUser,
  onSaveRole,
}) => {
  const [activeTab, setActiveTab] = useState<'users' | 'roles'>('users');

  // User Modal State
  const [showUserModal, setShowUserModal] = useState(false);
  const [editUserId, setEditUserId] = useState<number | null>(null);
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [roleId, setRoleId] = useState(roles[0]?.id || 'kasiyer');
  const [userActive, setUserActive] = useState(true);

  // Password Reset Modal
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetTargetUser, setResetTargetUser] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState('');

  // Selected Role for Permission Matrix
  const [selectedRole, setSelectedRole] = useState<Role>(roles[0] || roles[0]);

  const permissionLabels: { key: keyof Permission; label: string; desc: string }[] = [
    { key: 'pos', label: '🛒 POS Kasa Sayfası', desc: 'Sipariş alma, sepete ürün ekleme ve ödeme tamamlama.' },
    { key: 'orders', label: '📋 Sipariş Yönetimi', desc: 'Sipariş listesi, durum güncelleme ve fiş basımı.' },
    { key: 'customers', label: '👥 Müşteri Rehberi', desc: 'Müşteri kayıtları, adres ekleme ve düzenleme.' },
    { key: 'calls', label: '📞 Santral & Arama Takip', desc: 'Canlı gelen aramaları ve arayan numara loglarını görme.' },
    { key: 'products', label: '📦 Ürün & Kategori Yönetimi', desc: 'Fiyat değiştirme, ürün ve KDV ayarları.' },
    { key: 'reports', label: '📊 Muhasebe & Raporlar', desc: 'Ciro, KDV matrah dökümü, vergi hesapları ve toplu zam.' },
    { key: 'users', label: '🛡️ Kullanıcılar & Rol Yetkileri', desc: 'Kullanıcı hesabı açma, rol yetkilendirmesi.' },
    { key: 'settings', label: '⚙️ İşletme Ayarları', desc: 'İşletme adı, e-posta, logo ve adres değiştirme.' },
    { key: 'printer', label: '🖨️ Yazıcı & Fiş Tasarımı', desc: 'Kağıt genişliği, termal yazıcı ve fiş alt yazısı.' },
    { key: 'feedback', label: '📩 Geri Bildirim Sistemi', desc: 'Sistem sahiplerine e-posta ile geri bildirim iletme.' },
  ];

  const handleOpenNewUser = () => {
    setEditUserId(null);
    setUsername('');
    setFullName('');
    setEmail('');
    setRoleId('kasiyer');
    setUserActive(true);
    setShowUserModal(true);
  };

  const handleOpenEditUser = (u: User) => {
    setEditUserId(u.id);
    setUsername(u.username);
    setFullName(u.full_name);
    setEmail(u.email);
    setRoleId(u.role_id);
    setUserActive(u.active);
    setShowUserModal(true);
  };

  const handleSaveUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveUser({
      id: editUserId || undefined,
      username,
      full_name: fullName,
      email,
      role_id: roleId,
      active: userActive,
    });
    setShowUserModal(false);
  };

  const handleTogglePermission = async (permKey: keyof Permission) => {
    const updatedPermissions = {
      ...selectedRole.permissions,
      [permKey]: !selectedRole.permissions[permKey],
    };
    const updatedRole = {
      ...selectedRole,
      permissions: updatedPermissions,
    };
    setSelectedRole(updatedRole);
    await onSaveRole(updatedRole);
  };

  const handleResetPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`${resetTargetUser?.full_name} kullanıcısının şifresi güncellendi.`);
    setShowResetModal(false);
    setNewPassword('');
  };

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto bg-slate-950 text-slate-100">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-white flex items-center space-x-2">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            <span>Kullanıcılar & Rol Erişim İzinleri</span>
          </h1>
          <p className="text-xs text-slate-400">
            Kullanıcı hesapları, aktif/pasif durumları ve sayfa bazlı dinamik rol izin matrisi.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'users' ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-400'
            }`}
          >
            Kullanıcı Hesapları ({users.length})
          </button>

          <button
            onClick={() => setActiveTab('roles')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'roles' ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-400'
            }`}
          >
            Rol & Sayfa Yetki Matrisi ({roles.length})
          </button>

          <button
            onClick={handleOpenNewUser}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/30 flex items-center space-x-1.5 transition"
          >
            <UserPlus className="w-4 h-4" />
            <span>Yeni Kullanıcı Ekle</span>
          </button>
        </div>
      </div>

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-lg">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="p-3.5">Kullanıcı / Ad Soyad</th>
                <th className="p-3.5">E-posta</th>
                <th className="p-3.5">Atanan Rol</th>
                <th className="p-3.5 text-center">Durum</th>
                <th className="p-3.5 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {users.map((u) => {
                const roleObj = roles.find((r) => r.id === u.role_id);

                return (
                  <tr key={u.id} className="hover:bg-slate-850 transition">
                    <td className="p-3.5">
                      <div className="font-bold text-white">{u.full_name}</div>
                      <div className="text-[10px] text-slate-500">@{u.username}</div>
                    </td>
                    <td className="p-3.5 text-slate-400">{u.email}</td>
                    <td className="p-3.5">
                      <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase">
                        {roleObj?.name || u.role_id}
                      </span>
                    </td>
                    <td className="p-3.5 text-center">
                      <button
                        onClick={() =>
                          onSaveUser({ id: u.id, active: !u.active })
                        }
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition ${
                          u.active
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        }`}
                      >
                        {u.active ? 'Aktif (Erişebilir)' : 'Pasif (Erişim Engelli)'}
                      </button>
                    </td>
                    <td className="p-3.5 text-right space-x-2">
                      <button
                        onClick={() => {
                          setResetTargetUser(u);
                          setShowResetModal(true);
                        }}
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 rounded-lg"
                        title="Şifre Sıfırla"
                      >
                        <Key className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleOpenEditUser(u)}
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg"
                        title="Kullanıcıyı Düzenle"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      {u.username !== 'admin' && (
                        <button
                          onClick={() => {
                            if (confirm(`${u.full_name} silinsin mi?`)) {
                              onDeleteUser(u.id);
                            }
                          }}
                          className="p-1.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 rounded-lg"
                          title="Sil"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Role & Page Access Matrix Tab */}
      {activeTab === 'roles' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Role Selection List */}
          <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-2">
            <h3 className="text-xs font-bold text-white px-2 mb-2">Tanımlı Roller</h3>
            {roles.map((r) => (
              <button
                key={r.id}
                onClick={() => setSelectedRole(r)}
                className={`w-full text-left p-3 rounded-xl border text-xs font-semibold transition ${
                  selectedRole.id === r.id
                    ? 'bg-emerald-600 text-white border-emerald-500 shadow-md shadow-emerald-600/20'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="font-bold text-sm">{r.name}</div>
                <p className="text-[11px] opacity-80 mt-1 line-clamp-1">{r.description}</p>
              </button>
            ))}
          </div>

          {/* Dynamic Page Permissions Matrix */}
          <div className="lg:col-span-2 bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4 shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white">
                  [{selectedRole.name}] — Sayfa & Modül Erişim İzinleri
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Aşağıdaki anahtar düğmeler ile bu role sahip kullanıcıların hangi sayfaları görebileceğini anında seçebilir veya erişimi geri alabilirsiniz.
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-800 space-y-1">
              {permissionLabels.map((perm) => {
                const isAllowed = selectedRole.permissions[perm.key];

                return (
                  <div
                    key={perm.key}
                    className="py-3 flex items-center justify-between hover:bg-slate-850/50 px-2 rounded-xl transition"
                  >
                    <div>
                      <h5 className="text-xs font-bold text-white">{perm.label}</h5>
                      <p className="text-[11px] text-slate-400">{perm.desc}</p>
                    </div>

                    <button
                      onClick={() => handleTogglePermission(perm.key)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                        isAllowed
                          ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                          : 'bg-slate-800 text-slate-500 border border-slate-700'
                      }`}
                    >
                      {isAllowed ? (
                        <>
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Erişim Açık</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Erişim Kapalı</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

      {/* Add/Edit User Modal */}
      {showUserModal && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-2xl border border-slate-700 p-6 w-full max-w-md space-y-4">
            <h3 className="text-sm font-bold text-white">
              {editUserId ? 'Kullanıcı Düzenle' : 'Yeni Kullanıcı Oluştur'}
            </h3>

            <form onSubmit={handleSaveUserSubmit} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Kullanıcı Adı</label>
                <input
                  type="text"
                  required
                  placeholder="örn: kasiyer1"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Ad Soyad</label>
                <input
                  type="text"
                  required
                  placeholder="Ahmet Yılmaz"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">E-posta</label>
                <input
                  type="email"
                  required
                  placeholder="kasiyer@safepos.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Rol Ataması</label>
                <select
                  value={roleId}
                  onChange={(e) => setRoleId(e.target.value)}
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="userActiveCheck"
                  checked={userActive}
                  onChange={(e) => setUserActive(e.target.checked)}
                  className="w-4 h-4 rounded text-emerald-600"
                />
                <label htmlFor="userActiveCheck" className="text-slate-300 font-semibold">
                  Kullanıcı Hesabı Aktif Olsun
                </label>
              </div>

              <div className="flex justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowUserModal(false)}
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

      {/* Reset Password Modal */}
      {showResetModal && resetTargetUser && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-2xl border border-slate-700 p-6 w-full max-w-sm space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Key className="w-4 h-4 text-amber-400" />
              <span>Şifre Sıfırla — {resetTargetUser.full_name}</span>
            </h3>

            <form onSubmit={handleResetPasswordSubmit} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Yeni Şifre</label>
                <input
                  type="password"
                  required
                  placeholder="En az 6 karakter"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-800"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowResetModal(false)}
                  className="px-3 py-2 text-slate-400 hover:text-white"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl"
                >
                  Şifreyi Güncelle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
