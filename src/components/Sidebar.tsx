import { 
  LayoutDashboard, 
  Wallet, 
  Coins, 
  Users, 
  CalendarDays, 
  Megaphone, 
  UserCog, 
  Settings, 
  LogOut, 
  Heart,
  Menu,
  X,
  UserCheck,
  QrCode
} from 'lucide-react';
import { UserRole } from '../types';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  currentUserRole: UserRole;
  setCurrentUserRole: (role: UserRole) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  mosqueName: string;
  address: string;
  city: string;
  loggedInUserName: string;
  onLogout: () => void;
  onOpenBarcodeModal: () => void;
}

export default function Sidebar({
  currentTab,
  setCurrentTab,
  currentUserRole,
  setCurrentUserRole,
  isOpen,
  setIsOpen,
  mosqueName,
  address,
  city,
  loggedInUserName,
  onLogout,
  onOpenBarcodeModal,
}: SidebarProps) {

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'BENDAHARA', 'PENGURUS', 'JAMAAH'] },
    { id: 'keuangan', label: 'Keuangan', icon: Wallet, roles: ['ADMIN', 'BENDAHARA', 'JAMAAH'] },
    { id: 'zakat', label: 'Keropak & Zakat', icon: Coins, roles: ['ADMIN', 'BENDAHARA', 'JAMAAH'] },
    { id: 'jamaah', label: 'Data Jamaah', icon: Users, roles: ['ADMIN', 'PENGURUS'] },
    { id: 'fasilitas', label: 'Fasilitas & Kegiatan', icon: CalendarDays, roles: ['ADMIN', 'PENGURUS', 'JAMAAH'] },
    { id: 'pengumuman', label: 'Pengumuman', icon: Megaphone, roles: ['ADMIN', 'PENGURUS', 'JAMAAH'] },
    { id: 'pengguna', label: 'Pengguna', icon: UserCog, roles: ['ADMIN'] },
    { id: 'pengaturan', label: 'Pengaturan', icon: Settings, roles: ['ADMIN'] },
  ];

  const filteredMenuItems = menuItems.filter(item => item.roles.includes(currentUserRole));

  const roleLabels: Record<UserRole, string> = {
    ADMIN: 'Admin (Ketua DKM)',
    BENDAHARA: 'Bendahara',
    PENGURUS: 'Pengurus Masjid',
    JAMAAH: 'Jamaah / Donatur'
  };

  return (
    <>
      {/* Mobile Toggle Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-[#002B16] text-white flex flex-col justify-between border-r border-[#043d20] shadow-2xl transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Branding Section */}
        <div className="p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            {/* Logo Group */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-[#C48F0E] flex items-center justify-center shadow-lg shadow-black/20">
                {/* Custom Vector Mosque Silhouette */}
                <svg className="w-7 h-7 text-[#002B16]" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2L13.5 5.5L17 7L13.5 8.5L12 12L10.5 8.5L7 7L10.5 5.5L12 2Z" fill="currentColor"/>
                  <path d="M4 22V13C4 10.5 6.5 8 12 8C17.5 8 20 10.5 20 13V22H4Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M12 11V22M9 15V22M15 15V22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  <path d="M2 22H22" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="font-bold tracking-wider text-sm text-[#C48F0E]">KDS-SIMAS</span>
                <span className="text-xs text-gray-300 truncate w-44 font-medium">{mosqueName}</span>
              </div>
            </div>

            {/* Mobile Close Button */}
            <button 
              onClick={() => setIsOpen(false)}
              className="lg:hidden p-1.5 rounded-lg hover:bg-[#053B20] text-gray-400 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Subheader Box */}
          <div className="bg-[#053B20] border border-[#0b5430] p-3 rounded-xl flex flex-col">
            <span className="font-semibold text-xs text-emerald-100">{mosqueName}</span>
            <span className="text-[10px] text-emerald-400 font-mono">{address}, {city}</span>
          </div>

          {/* Quick Role Switcher Selector */}
          <div className="bg-[#042111] p-2.5 rounded-xl border border-emerald-950/40">
            <div className="flex items-center gap-1.5 mb-1.5">
              <UserCheck size={12} className="text-[#C48F0E]" />
              <span className="text-[10px] uppercase tracking-wider font-mono text-emerald-400 font-semibold">Simulasi Akses Pengguna</span>
            </div>
            <select
              value={currentUserRole}
              onChange={(e) => {
                const newRole = e.target.value as UserRole;
                setCurrentUserRole(newRole);
                // Adjust tab if new role doesn't support the current active tab
                const supportsTab = menuItems.find(item => item.id === currentTab)?.roles.includes(newRole);
                if (!supportsTab) {
                  setCurrentTab('dashboard');
                }
              }}
              className="w-full bg-[#053B20] text-xs text-white rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#C48F0E] border-none font-medium cursor-pointer"
            >
              <option value="ADMIN">👑 {roleLabels['ADMIN']}</option>
              <option value="BENDAHARA">💼 {roleLabels['BENDAHARA']}</option>
              <option value="PENGURUS">🕌 {roleLabels['PENGURUS']}</option>
              <option value="JAMAAH">👥 {roleLabels['JAMAAH']}</option>
            </select>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-2 overflow-y-auto space-y-1 scrollbar-thin">
          {filteredMenuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentTab(item.id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium ${
                  isActive 
                    ? 'bg-[#C48F0E] text-[#002B16] font-bold shadow-md shadow-[#C48F0E]/10 scale-[1.02]' 
                    : 'text-gray-300 hover:bg-[#053B20] hover:text-white'
                }`}
              >
                <IconComponent size={20} className={isActive ? 'text-[#002B16]' : 'text-emerald-400/80'} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-[#043d20] flex flex-col gap-3">
          
          {/* Logged in user info */}
          <div className="bg-[#042111] p-3 rounded-xl border border-emerald-950/40 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#C48F0E] flex items-center justify-center text-[#002B16] font-bold text-xs uppercase shadow-sm">
              {loggedInUserName ? loggedInUserName.charAt(0) : 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-gray-100 truncate">{loggedInUserName || 'Pengurus Masjid'}</p>
              <p className="text-[9px] text-[#C48F0E] font-semibold uppercase tracking-wider font-mono">Aktif Login</p>
            </div>
          </div>

          {/* Logout Button */}
          <button 
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl bg-red-950/40 hover:bg-red-900/50 border border-red-900/35 hover:border-red-800 text-xs font-bold text-red-300 hover:text-white transition-all duration-200 cursor-pointer shadow-sm"
          >
            <LogOut size={14} className="text-red-400" />
            <span>Keluar Sesi</span>
          </button>

          {/* Support Dev Button */}
          <button 
            onClick={onOpenBarcodeModal}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-[#C48F0E]/15 hover:bg-[#C48F0E]/25 transition-colors text-xs text-emerald-100 hover:text-white font-medium cursor-pointer"
          >
            <QrCode size={14} className="text-[#C48F0E]" />
            <span>Cetak Barcode Infak</span>
          </button>

          <a 
            href="https://saweria.co/blackmaru"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-[#042111]/80 hover:bg-[#053B20] transition-colors text-xs text-gray-400 hover:text-white"
          >
            <Heart size={14} className="text-red-500 fill-red-500 animate-pulse" />
            <span>Support Dev (Donasi)</span>
          </a>

          {/* Copyright Watermark */}
          <div className="flex flex-col text-[10px] text-gray-500 font-mono">
            <span>© 2026 KDS Doeloeraink</span>
            <span className="text-[9px] text-emerald-600/80">SIMAS-DKM v2.4</span>
          </div>
        </div>
      </aside>
    </>
  );
}
