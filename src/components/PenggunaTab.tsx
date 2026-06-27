import React, { useState, useEffect } from 'react';
import { 
  UserCog, 
  Plus, 
  ShieldCheck, 
  Mail, 
  Phone, 
  Lock, 
  Eye, 
  EyeOff, 
  Check, 
  X, 
  ShieldAlert, 
  BadgeAlert, 
  Pencil, 
  Trash2 
} from 'lucide-react';
import { UserAccount, UserRole } from '../types';

interface PenggunaTabProps {
  users: UserAccount[];
  onAddUser: (user: Omit<UserAccount, 'id'>) => void;
  onEditUser: (id: string, updated: Partial<UserAccount>) => void;
  onDeleteUser: (id: string) => void;
}

export default function PenggunaTab({ 
  users, 
  onAddUser, 
  onEditUser,
  onDeleteUser
}: PenggunaTabProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);
  const [deleteConfirmUser, setDeleteConfirmUser] = useState<UserAccount | null>(null);
  
  // Form fields
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>('PENGURUS');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Prefill form when editingUser is set
  useEffect(() => {
    if (editingUser) {
      setUsername(editingUser.username);
      setName(editingUser.name);
      setEmail(editingUser.email);
      setPhone(editingUser.phone);
      setRole(editingUser.role);
      setPassword(editingUser.password || 'admin123');
      setIsModalOpen(true);
    } else {
      setUsername('');
      setName('');
      setEmail('');
      setPhone('');
      setRole('PENGURUS');
      setPassword('');
    }
  }, [editingUser]);

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
    setShowPassword(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !name.trim() || !email.trim() || !password.trim()) {
      alert('Silakan lengkapi semua kolom wajib termasuk password.');
      return;
    }

    if (editingUser) {
      // Edit User mode
      onEditUser(editingUser.id, {
        username: username.trim().toLowerCase(),
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || '-',
        role,
        password: password
      });
      alert(`Akun "${name}" berhasil diperbarui.`);
    } else {
      // Add User mode
      onAddUser({
        username: username.trim().toLowerCase(),
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || '-',
        role,
        status: 'ACTIVE',
        password: password
      });
      alert(`Akun baru untuk "${name}" berhasil ditambahkan.`);
    }

    handleCloseModal();
  };

  const handleDeleteClick = (u: UserAccount) => {
    setDeleteConfirmUser(u);
  };

  const getRoleBadge = (r: UserRole) => {
    switch (r) {
      case 'ADMIN':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'BENDAHARA':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'PENGURUS':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <UserCog className="text-[#002B16]" />
            <span>Manajemen Pengguna & Hak Akses (RBAC)</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Konfigurasi akun pengurus DKM, pembatasan hak akses demi integritas buku kas masjid, dan audit keamanan data.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingUser(null);
            setIsModalOpen(true);
          }}
          className="px-3.5 py-2 bg-[#002B16] hover:bg-emerald-950 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
        >
          <Plus size={14} />
          <span>Buat Akun Pengguna</span>
        </button>
      </div>

      {/* Permissions matrix warning alert */}
      <div className="bg-emerald-50 border border-emerald-200/60 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-start text-xs text-emerald-950">
        <ShieldCheck size={28} className="text-[#C48F0E] shrink-0" />
        <div>
          <span className="font-bold text-sm block mb-1">Matriks Hak Akses Organisasi</span>
          <p className="text-emerald-800 leading-relaxed font-medium">
            Sistem menggunakan model <b>Role-Based Access Control (RBAC)</b> untuk mencegah kebocoran data. Anda dapat berpindah simulasi peran (Admin, Bendahara, Pengurus, Jamaah) secara instan melalui dropdown selector di pojok kiri atas (Sidebar) untuk memverifikasi proteksi visual dan pembatasan fungsi masing-masing modul.
          </p>
        </div>
      </div>

      {/* Matrix Details */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-sans">
        {[
          { role: 'Ketua DKM (Admin)', color: 'border-purple-200 bg-purple-50/20 text-purple-950', desc: 'Hak akses penuh tanpa batas ke semua tab, konfigurasi, pembuatan user, edit buku kas, dan penghapusan data.' },
          { role: 'Bendahara Masjid', color: 'border-emerald-200 bg-emerald-50/20 text-emerald-950', desc: 'Akses penuh ke modul Keuangan, Zakat & Infak, donasi digital, ekspor LPJ PDF/Excel. Tidak dapat mengedit setelan utama atau mengelola user.' },
          { role: 'Pengurus Masjid', color: 'border-blue-200 bg-blue-50/20 text-blue-950', desc: 'Akses penuh ke data Jamaah, inventaris barang, penjadwalan khutbah/kajian, dan siaran WA. Tidak dapat melihat saldo mutasi kas masjid.' },
          { role: 'Jamaah / Donatur', color: 'border-gray-200 bg-gray-50/20 text-gray-950', desc: 'Akses transparansi kas masjid (Read-only), akses kalkulator zakat, melakukan infak online QRIS/E-Wallet, dan melihat jadwal dakwah.' }
        ].map((item, idx) => (
          <div key={idx} className={`p-4 rounded-xl border ${item.color} flex flex-col gap-1 shadow-sm`}>
            <span className="font-bold">{item.role}</span>
            <p className="opacity-80 leading-relaxed text-[11px] font-medium">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* User Accounts List */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-bold text-gray-800 text-sm">Akun Pengurus & Anggota DKM</h3>
          <span className="text-[10px] text-gray-400 font-mono font-bold">
            Total Terdaftar: {users.length} Akun Pengguna
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 font-mono uppercase text-[10px]">
                <th className="p-3.5 font-semibold">Username / Akun</th>
                <th className="p-3.5 font-semibold">Nama Lengkap</th>
                <th className="p-3.5 font-semibold">Kontak & Password</th>
                <th className="p-3.5 font-semibold">Hak Akses Role</th>
                <th className="p-3.5 font-semibold">Status</th>
                <th className="p-3.5 font-semibold text-right">Aksi Manajemen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="p-3.5 font-mono text-gray-700 font-semibold">{u.username}</td>
                  <td className="p-3.5">
                    <div className="font-bold text-gray-800">{u.name}</div>
                    <div className="text-[10px] text-gray-400 mt-0.5">UID: {u.id}</div>
                  </td>
                  <td className="p-3.5">
                    <div className="flex flex-col gap-0.5 text-gray-500 font-medium">
                      <span>📧 {u.email}</span>
                      <span>📞 {u.phone}</span>
                      <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100/50 w-max font-mono mt-0.5">🔑 Sandi: {u.password || 'admin123'}</span>
                    </div>
                  </td>
                  <td className="p-3.5">
                    <span className={`inline-block border px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${getRoleBadge(u.role)}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold ${
                      u.status === 'ACTIVE' 
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${u.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                      <span>{u.status === 'ACTIVE' ? 'AKTIF' : 'NONAKTIF'}</span>
                    </span>
                  </td>
                  <td className="p-3.5 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      {/* Edit Button */}
                      <button
                        onClick={() => setEditingUser(u)}
                        title="Edit Data Pengguna"
                        className="p-1.5 bg-gray-50 hover:bg-blue-50 text-gray-500 hover:text-blue-600 rounded-lg border border-gray-200 hover:border-blue-200 transition-colors cursor-pointer"
                      >
                        <Pencil size={13} />
                      </button>

                      {/* Toggle suspend */}
                      <button
                        onClick={() => {
                          const newStatus = u.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
                          onEditUser(u.id, { status: newStatus });
                        }}
                        className={`px-2 py-1.5 rounded text-[10px] font-bold border transition-colors cursor-pointer ${
                          u.status === 'ACTIVE'
                            ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                        }`}
                      >
                        {u.status === 'ACTIVE' ? 'Suspend' : 'Aktifkan'}
                      </button>

                      {/* Delete Button */}
                      <button
                        onClick={() => handleDeleteClick(u)}
                        title="Hapus Pengguna Permanen"
                        className="p-1.5 bg-gray-50 hover:bg-red-50 text-gray-500 hover:text-red-600 rounded-lg border border-gray-200 hover:border-red-200 transition-colors cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal create & edit user */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-[#002B16] p-4 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <UserCog className="text-[#C48F0E]" size={18} />
                <h3 className="font-bold text-sm">
                  {editingUser ? 'Edit Akun Pengguna' : 'Registrasi Akun Pengguna'}
                </h3>
              </div>
              <button onClick={handleCloseModal} className="text-white/80 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
              {/* Username */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Username Pengguna</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: hidayat.dkm"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-2 text-xs border border-gray-200 focus:outline-none font-mono"
                />
              </div>

              {/* Name */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Drs. Hidayatullah"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-2 text-xs border border-gray-200 focus:outline-none"
                />
              </div>

              {/* Email */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Alamat Email Organisasi</label>
                <input
                  type="email"
                  required
                  placeholder="Contoh: hidayat@daarulfalaah.or.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-2 text-xs border border-gray-200 focus:outline-none"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Nomor HP / WA</label>
                <input
                  type="text"
                  placeholder="Contoh: 0812XXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-2 text-xs border border-gray-200 focus:outline-none font-mono"
                />
              </div>

              {/* Password */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Password Akun</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Masukkan password kuat"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-gray-50 rounded-xl pl-3 pr-10 py-2 text-xs border border-gray-200 focus:outline-none font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(prev => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              {/* Role */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Hak Akses Sistem (Role)</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-2 text-xs border border-gray-200 focus:outline-none font-semibold text-gray-700"
                >
                  <option value="ADMIN">ADMIN (Ketua DKM / Full Control)</option>
                  <option value="BENDAHARA">BENDAHARA (Finance & Reports Only)</option>
                  <option value="PENGURUS">PENGURUS (Schedules, Inventory, Jamaah)</option>
                  <option value="JAMAAH">JAMAAH (Transparansi & Digital Donation Only)</option>
                </select>
              </div>

              {/* Submit */}
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-1.5 rounded-xl bg-[#002B16] hover:bg-emerald-950 text-white font-bold transition-colors"
                >
                  {editingUser ? 'Simpan Perubahan' : 'Daftarkan Akun'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom User Delete Confirmation Modal */}
      {deleteConfirmUser && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-rose-600 p-4 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Trash2 size={18} />
                <h3 className="font-bold text-sm">Konfirmasi Hapus Pengguna</h3>
              </div>
              <button onClick={() => setDeleteConfirmUser(null)} className="text-white/80 hover:text-white cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs text-gray-600">
              <p className="leading-relaxed">
                Apakah Anda yakin ingin menghapus akun pengguna <strong className="text-gray-800 font-bold">"{deleteConfirmUser.name}"</strong> ({deleteConfirmUser.role}) dari database secara permanen?
              </p>
              <p className="text-[10px] text-rose-500 font-semibold bg-rose-50 p-2.5 rounded-xl border border-rose-100">
                ⚠️ Tindakan ini tidak dapat dibatalkan. Pengguna tersebut akan langsung kehilangan hak akses masuk ke sistem SIMAS.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmUser(null)}
                  className="px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteUser(deleteConfirmUser.id);
                    setDeleteConfirmUser(null);
                  }}
                  className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold transition-all cursor-pointer"
                >
                  Ya, Hapus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
