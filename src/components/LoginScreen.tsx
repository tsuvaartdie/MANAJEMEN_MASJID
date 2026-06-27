import React, { useState } from 'react';
import { 
  Building2, 
  Mail, 
  Phone, 
  Lock, 
  User, 
  MapPin, 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  Eye, 
  EyeOff,
  PlusCircle,
  HelpCircle,
  CheckCircle2
} from 'lucide-react';
import { UserAccount, UserRole, MosqueSettings } from '../types';

interface LoginScreenProps {
  mosquesList: { id: string; name: string; city: string }[];
  onLogin: (mosqueId: string, user: UserAccount) => void;
  onRegisterMosque: (
    newSettings: MosqueSettings, 
    newAdmin: Omit<UserAccount, 'id'>,
    seedDemoData: boolean
  ) => void;
  usersForMosque: (mosqueId: string) => UserAccount[];
}

export default function LoginScreen({
  mosquesList,
  onLogin,
  onRegisterMosque,
  usersForMosque
}: LoginScreenProps) {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  
  // Mosque selected for login
  const [selectedMosqueId, setSelectedMosqueId] = useState(mosquesList[0]?.id || 'daarul-falaah');
  
  // Login fields
  const [loginIdentifier, setLoginIdentifier] = useState(''); // email or phone
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Mosque Registration fields
  const [newMosqueName, setNewMosqueName] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPhone, setNewAdminPhone] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [seedDemoData, setSeedDemoData] = useState(true);

  // Fetch users for currently selected mosque to offer quick login buttons
  const activeUsers = usersForMosque(selectedMosqueId);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!loginIdentifier.trim() || !loginPassword) {
      alert('Masukkan Email/No. HP dan Password Anda.');
      return;
    }

    const cleanIdentifier = loginIdentifier.trim().toLowerCase();

    // Search user in current mosque
    const matchedUser = activeUsers.find(u => 
      (u.email.toLowerCase() === cleanIdentifier || u.phone === cleanIdentifier || u.username === cleanIdentifier) &&
      (u.password === loginPassword)
    );

    if (matchedUser) {
      if (matchedUser.status === 'INACTIVE') {
        alert('Maaf, akun Anda dalam status nonaktif. Hubungi Admin Utama.');
        return;
      }
      onLogin(selectedMosqueId, matchedUser);
    } else {
      alert('Kombinasi Email/No. HP dan Password tidak cocok dengan data pengurus di masjid ini.');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !newMosqueName.trim() || 
      !newAddress.trim() || 
      !newCity.trim() || 
      !newAdminName.trim() || 
      !newAdminEmail.trim() || 
      !newAdminPhone.trim() || 
      !newAdminPassword
    ) {
      alert('Silakan lengkapi seluruh formulir pendaftaran masjid.');
      return;
    }

    const settings: MosqueSettings = {
      mosqueName: newMosqueName.trim(),
      address: newAddress.trim(),
      city: newCity.trim(),
      waGatewayKey: 'SIMAS-WA-' + Math.floor(100000 + Math.random() * 900000),
      autoThankYouTemplate: `Terima kasih kepada [NAMA_DONATUR] atas donasi/infak sebesar Rp [NOMINAL] untuk [KATEGORI] di ${newMosqueName.trim()}. Jazakumullah khairan katsiran. Semoga Allah SWT membalas dengan kebaikan berlipat ganda. Amin.`,
      autoLectureReminderTemplate: `📢 UNDANGAN KAJIAN/PENGAJIAN BULANAN\nYth. Jamaah ${newMosqueName.trim()},\nHadirlah kajian *[JUDUL_KAJIAN]* bersama *[PEMBICARA]* pada:\n📅 Tanggal: [TANGGAL]\n⏰ Waktu: [WAKTU]\n📍 Lokasi: [LOKASI]\nMari ajak keluarga dan kerabat untuk mempererat tali silaturahmi. Wassalamu'alaikum Wr. Wb.`
    };

    const admin: Omit<UserAccount, 'id'> = {
      username: newAdminEmail.split('@')[0].toLowerCase() || 'admin',
      name: newAdminName.trim(),
      email: newAdminEmail.trim().toLowerCase(),
      phone: newAdminPhone.trim(),
      role: 'ADMIN',
      status: 'ACTIVE',
      password: newAdminPassword
    };

    onRegisterMosque(settings, admin, seedDemoData);
    
    // Clear registration fields and switch back
    setNewMosqueName('');
    setNewAddress('');
    setNewCity('');
    setNewAdminName('');
    setNewAdminEmail('');
    setNewAdminPhone('');
    setNewAdminPassword('');
    setIsRegisterMode(false);

    alert(`Selamat! Workspace untuk "${settings.mosqueName}" berhasil dibuat. Silakan login menggunakan akun administrator utama yang baru Anda daftarkan.`);
  };

  const handleQuickLogin = (user: UserAccount) => {
    setLoginIdentifier(user.email);
    setLoginPassword(user.password || 'admin123');
  };

  return (
    <div className="min-h-screen bg-[#F4F6F4] flex flex-col justify-center items-center p-4 font-sans relative overflow-hidden">
      
      {/* Decorative BG pattern elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-[#002B16]/5 pointer-events-none blur-3xl"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-[#C48F0E]/5 pointer-events-none blur-3xl"></div>

      {/* Main Container Card */}
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[620px] z-10 transition-all duration-300">
        
        {/* LEFT PROMO & EMBRANDING SIDEBAR: Info, Mosque Logo */}
        <div className="md:col-span-5 bg-[#002B16] text-white p-8 flex flex-col justify-between relative overflow-hidden">
          {/* Overlay glow */}
          <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-[#C48F0E]/10 blur-2xl"></div>

          {/* Header Branding */}
          <div className="z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-[#C48F0E] flex items-center justify-center shadow-lg shadow-black/20 shrink-0">
                <svg className="w-7 h-7 text-[#002B16]" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2L13.5 5.5L17 7L13.5 8.5L12 12L10.5 8.5L7 7L10.5 5.5L12 2Z" fill="currentColor"/>
                  <path d="M4 22V13C4 10.5 6.5 8 12 8C17.5 8 20 10.5 20 13V22H4Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M12 11V22M9 15V22M15 15V22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  <path d="M2 22H22" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </div>
              <div>
                <h1 className="font-bold tracking-wider text-base text-[#C48F0E] leading-tight">KDS-SIMAS</h1>
                <p className="text-[10px] text-gray-300 font-mono">Sistem Informasi Manajemen Masjid</p>
              </div>
            </div>

            <div className="space-y-4 mt-8">
              <h2 className="text-xl font-bold leading-tight">Solusi Administrasi Rumah Ibadah Terpadu</h2>
              <p className="text-xs text-emerald-200/90 leading-relaxed font-medium">
                KDS-SIMAS dirancang untuk mendigitalkan seluruh pembukuan keuangan masjid, manajemen data jamaah, agenda dakwah syiar, pelaporan kas otomatis, hingga gateway notifikasi WhatsApp donasi real-time.
              </p>
            </div>
          </div>

          {/* Quick info specs footer */}
          <div className="mt-8 pt-6 border-t border-emerald-900 z-10 text-[10px] text-emerald-300/80 font-mono space-y-2">
            <div className="flex items-center gap-2">
              <ShieldCheck size={14} className="text-[#C48F0E]" />
              <span>Multi-Tenant Workspace</span>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles size={14} className="text-[#C48F0E]" />
              <span>WhatsApp Gateway Simulator</span>
            </div>
          </div>
        </div>

        {/* RIGHT FORMS MODULE: LOGIN OR REGISTRATION */}
        <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          
          {/* Form Tabs Switch */}
          <div className="flex border-b border-gray-100 mb-6 pb-1">
            <button
              onClick={() => setIsRegisterMode(false)}
              className={`flex-1 text-center pb-2.5 text-xs font-bold transition-all border-b-2 ${
                !isRegisterMode 
                  ? 'border-[#002B16] text-[#002B16]' 
                  : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              Masuk Akun Pengurus
            </button>
            <button
              onClick={() => setIsRegisterMode(true)}
              className={`flex-1 text-center pb-2.5 text-xs font-bold transition-all border-b-2 ${
                isRegisterMode 
                  ? 'border-[#002B16] text-[#002B16]' 
                  : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              Registrasi Masjid Baru
            </button>
          </div>

          {!isRegisterMode ? (
            /* --- LOGIN FORM --- */
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-gray-800">Selamat Datang Kembali</h3>
                <p className="text-[11px] text-gray-400">Silakan pilih masjid Anda dan gunakan email/HP terdaftar.</p>
              </div>

              {/* Mosque Selector Dropdown */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1 flex items-center gap-1">
                  <Building2 size={12} className="text-[#002B16]" />
                  <span>Pilih Masjid / Workspace</span>
                </label>
                <select
                  value={selectedMosqueId}
                  onChange={(e) => setSelectedMosqueId(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 hover:border-gray-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#002B16] font-semibold text-gray-700"
                >
                  {mosquesList.map((m) => (
                    <option key={m.id} value={m.id}>
                      🕌 {m.name} ({m.city})
                    </option>
                  ))}
                </select>
              </div>

              {/* Login identifier */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">
                  Email atau Nomor HP Pengurus
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <User size={13} />
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="nama@email.com / 0812XXXXXXXX"
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#002B16] font-medium"
                  />
                </div>
              </div>

              {/* Login password */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">
                  Password Akun
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <Lock size={13} />
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Masukkan password Anda"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-9 pr-10 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#002B16] font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(prev => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              {/* Login action button */}
              <button
                type="submit"
                className="w-full bg-[#002B16] text-white hover:bg-emerald-950 rounded-xl py-2.5 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-lg shadow-emerald-950/10"
              >
                <span>Masuk Dashboard</span>
                <ArrowRight size={13} />
              </button>

              {/* Demo Account Quick-Fill Simulator */}
              {activeUsers.length > 0 && (
                <div className="mt-5 p-3.5 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="flex items-center gap-1.5 mb-2">
                    <Sparkles size={12} className="text-[#C48F0E]" />
                    <span className="text-[10px] font-bold font-mono uppercase text-gray-500">Isi Instan Akun Simulasi</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    {activeUsers.map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => handleQuickLogin(u)}
                        className="px-2 py-1.5 bg-white border border-gray-200 rounded-lg hover:bg-emerald-50 hover:border-emerald-200 text-left transition-all truncate"
                        title={`${u.name} (${u.role})`}
                      >
                        <span className="font-bold block text-gray-800">{u.name}</span>
                        <span className="text-gray-400 font-mono text-[8px]">{u.role}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </form>
          ) : (
            /* --- REGISTER NEW MOSQUE FORM --- */
            <form onSubmit={handleRegisterSubmit} className="space-y-4 max-h-[480px] overflow-y-auto pr-1 scrollbar-thin">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-gray-800">Daftar Akun & Workspace Masjid Baru</h3>
                <p className="text-[11px] text-gray-400">Siapkan platform KDS-SIMAS mandiri untuk masjid Anda dalam 1 menit.</p>
              </div>

              {/* Section 1: Mosque settings */}
              <div className="space-y-3 pt-1">
                <div className="flex items-center gap-1 border-b border-gray-100 pb-1">
                  <Building2 size={12} className="text-[#C48F0E]" />
                  <span className="text-[10px] font-bold font-mono text-gray-600 uppercase">Informasi Masjid Baru</span>
                </div>

                <div>
                  <label className="text-[9px] font-bold uppercase text-gray-400 font-mono block mb-0.5">Nama Masjid Utama</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Masjid Al-Ikhlas"
                    value={newMosqueName}
                    onChange={(e) => setNewMosqueName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#002B16]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[9px] font-bold uppercase text-gray-400 font-mono block mb-0.5">Kabupaten / Kota</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Bandung"
                      value={newCity}
                      onChange={(e) => setNewCity(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold uppercase text-gray-400 font-mono block mb-0.5">Alamat Fisik</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Jl. Diponegoro No. 2"
                      value={newAddress}
                      onChange={(e) => setNewAddress(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Admin settings */}
              <div className="space-y-3 pt-1">
                <div className="flex items-center gap-1 border-b border-gray-100 pb-1">
                  <User size={12} className="text-[#C48F0E]" />
                  <span className="text-[10px] font-bold font-mono text-gray-600 uppercase">Akun Administrator Utama</span>
                </div>

                <div>
                  <label className="text-[9px] font-bold uppercase text-gray-400 font-mono block mb-0.5">Nama Lengkap Pengurus</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Dr. H. Muhammad Ilyas"
                    value={newAdminName}
                    onChange={(e) => setNewAdminName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[9px] font-bold uppercase text-gray-400 font-mono block mb-0.5">Email Organisasi</label>
                    <input
                      type="email"
                      required
                      placeholder="ilyas@gmail.com"
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold uppercase text-gray-400 font-mono block mb-0.5">No. HP / WhatsApp</label>
                    <input
                      type="text"
                      required
                      placeholder="08123456789"
                      value={newAdminPhone}
                      onChange={(e) => setNewAdminPhone(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[9px] font-bold uppercase text-gray-400 font-mono block mb-0.5">Buat Password Baru</label>
                  <input
                    type="password"
                    required
                    placeholder="Kombinasi sandi kuat"
                    value={newAdminPassword}
                    onChange={(e) => setNewAdminPassword(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none"
                  />
                </div>
              </div>

              {/* Demo dataset check */}
              <div className="flex items-start gap-2 bg-emerald-50/50 p-3 rounded-xl border border-emerald-100 text-[10px]">
                <input
                  type="checkbox"
                  id="seedDemo"
                  checked={seedDemoData}
                  onChange={(e) => setSeedDemoData(e.target.checked)}
                  className="mt-0.5 accent-[#002B16]"
                />
                <label htmlFor="seedDemo" className="text-gray-600 font-medium cursor-pointer">
                  <span className="font-bold text-emerald-950 block mb-0.5">Sediakan Data Simulasi Berjalan</span>
                  Membantu mengunggah template data mutasi kas, inventaris dasar, jadwal kegiatan, dan 4 akun sampel awal untuk mempermudah evaluasi fitur.
                </label>
              </div>

              {/* Submit registration */}
              <button
                type="submit"
                className="w-full bg-[#002B16] text-white hover:bg-emerald-950 rounded-xl py-2 text-xs font-bold transition-all shadow-md shadow-emerald-950/10"
              >
                Daftarkan Masjid & Selesai
              </button>
            </form>
          )}

        </div>

      </div>

      <div className="mt-4 text-[10px] text-gray-400 font-mono text-center">
        KDS-SIMAS Digital Platform • Amankan integritas data kas masjid Anda
      </div>

    </div>
  );
}
