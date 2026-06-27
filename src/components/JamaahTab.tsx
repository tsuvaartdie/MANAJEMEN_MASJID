import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  MessageSquare, 
  UserCheck, 
  Check, 
  X,
  Filter,
  UserPlus,
  Printer,
  FileText,
  QrCode,
  Camera,
  CheckCircle,
  Calendar
} from 'lucide-react';
import { Jamaah, UserRole, MosqueActivity } from '../types';

interface JamaahTabProps {
  jamaahList: Jamaah[];
  activities: MosqueActivity[];
  onAddJamaah: (jamaah: Omit<Jamaah, 'id'>) => void;
  onEditJamaah: (id: string, updated: Partial<Jamaah>) => void;
  onDeleteJamaah: (id: string) => void;
  onEditActivity: (id: string, updated: Partial<MosqueActivity>) => void;
  onTriggerWhatsAppLog: (recipient: string, phone: string, msg: string, type: 'Donasi Baru' | 'Jadwal Kajian' | 'Pengingat Kas' | 'Umum') => void;
  currentUserRole: UserRole;
}

export default function JamaahTab({
  jamaahList,
  activities,
  onAddJamaah,
  onEditJamaah,
  onDeleteJamaah,
  onEditActivity,
  onTriggerWhatsAppLog,
  currentUserRole
}: JamaahTabProps) {

  const isReadOnly = currentUserRole !== 'ADMIN' && currentUserRole !== 'PENGURUS';

  // Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterGender, setFilterGender] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');

  // Modal / Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Printable Report Modal
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formGender, setFormGender] = useState<'Laki-laki' | 'Perempuan'>('Laki-laki');
  const [formAge, setFormAge] = useState('');
  const [formStatus, setFormStatus] = useState<'Aktif' | 'Pasif'>('Aktif');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleteConfirmName, setDeleteConfirmName] = useState<string>('');

  // Scanner states
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [selectedActivityId, setSelectedActivityId] = useState<string>('');
  const [scannerSuccessMsg, setScannerSuccessMsg] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  
  // Member card states
  const [isCardModalOpen, setIsCardModalOpen] = useState(false);
  const [selectedJamaahForCard, setSelectedJamaahForCard] = useState<Jamaah | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Initialize selected activity
  useEffect(() => {
    if (activities && activities.length > 0 && !selectedActivityId) {
      setSelectedActivityId(activities[0].id);
    }
  }, [activities, selectedActivityId]);

  const playBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(1000, audioCtx.currentTime); // 1000Hz frequency
      gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
      oscillator.start();
      setTimeout(() => {
        oscillator.stop();
        audioCtx.close();
      }, 150);
    } catch (err) {
      console.log('AudioContext error playing beep:', err);
    }
  };

  const startCamera = async () => {
    setCameraError(null);
    setIsCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err: any) {
      console.log('Error opening camera:', err);
      setCameraError(err.message || 'Kamera tidak dapat diakses atau diblokir.');
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  useEffect(() => {
    if (isScannerOpen) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [isScannerOpen]);

  const handleMarkAttendance = (jamaahId: string, activityId: string) => {
    const act = activities.find(a => a.id === activityId);
    if (!act) return;

    const currentAttended = act.attendedJamaahIds || [];
    if (currentAttended.includes(jamaahId)) {
      setScannerSuccessMsg(`Jamaah sudah tercatat hadir.`);
      setTimeout(() => setScannerSuccessMsg(null), 3000);
      return;
    }

    const updatedAttended = [...currentAttended, jamaahId];
    onEditActivity(activityId, { attendedJamaahIds: updatedAttended });

    // Play sound feedback
    playBeep();

    const j = jamaahList.find(item => item.id === jamaahId);
    if (j) {
      setScannerSuccessMsg(`BERHASIL! ${j.name} tercatat hadir.`);
    } else {
      setScannerSuccessMsg(`BERHASIL! Kehadiran tercatat.`);
    }
    setTimeout(() => setScannerSuccessMsg(null), 3000);
  };

  const handleRemoveAttendance = (jamaahId: string, activityId: string) => {
    const act = activities.find(a => a.id === activityId);
    if (!act) return;

    const currentAttended = act.attendedJamaahIds || [];
    const updatedAttended = currentAttended.filter(id => id !== jamaahId);
    onEditActivity(activityId, { attendedJamaahIds: updatedAttended });
  };

  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(num);
  };

  // Filtered Jamaah List
  const filteredJamaah = useMemo(() => {
    return jamaahList.filter(j => {
      const matchesSearch = j.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            j.phone.includes(searchTerm) ||
                            j.address.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesGender = filterGender === 'ALL' || j.gender === filterGender;
      const matchesStatus = filterStatus === 'ALL' || j.status === filterStatus;

      return matchesSearch && matchesGender && matchesStatus;
    });
  }, [jamaahList, searchTerm, filterGender, filterStatus]);

  // Stat counts for printing
  const jamaahStats = useMemo(() => {
    let activeCount = 0;
    let passiveCount = 0;
    let maleCount = 0;
    let femaleCount = 0;

    filteredJamaah.forEach(j => {
      if (j.status === 'Aktif') activeCount++;
      else passiveCount++;

      if (j.gender === 'Laki-laki') maleCount++;
      else femaleCount++;
    });

    return {
      total: filteredJamaah.length,
      active: activeCount,
      passive: passiveCount,
      male: maleCount,
      female: femaleCount
    };
  }, [filteredJamaah]);

  // Handle submit (Add or Edit)
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPhone.trim() || !formAge || isNaN(Number(formAge))) {
      alert('Mohon isi semua kolom formulir dengan benar.');
      return;
    }

    if (editingId) {
      // Edit mode
      onEditJamaah(editingId, {
        name: formName.trim(),
        phone: formPhone.trim(),
        address: formAddress.trim(),
        gender: formGender,
        age: Number(formAge),
        status: formStatus
      });
    } else {
      // Create mode
      onAddJamaah({
        name: formName.trim(),
        phone: formPhone.trim(),
        address: formAddress.trim(),
        gender: formGender,
        age: Number(formAge),
        status: formStatus,
        lastContributionDate: new Date().toISOString().split('T')[0]
      });
    }

    // Reset Form
    resetForm();
  };

  const resetForm = () => {
    setFormName('');
    setFormPhone('');
    setFormAddress('');
    setFormGender('Laki-laki');
    setFormAge('');
    setFormStatus('Aktif');
    setEditingId(null);
    setIsModalOpen(false);
  };

  // Trigger editing fill
  const handleStartEdit = (j: Jamaah) => {
    setEditingId(j.id);
    setFormName(j.name);
    setFormPhone(j.phone);
    setFormAddress(j.address);
    setFormGender(j.gender);
    setFormAge(j.age.toString());
    setFormStatus(j.status);
    setIsModalOpen(true);
  };

  // Send WhatsApp individual invitation
  const handleSendPersonalInvite = (j: Jamaah) => {
    const customMessage = `Assalamu'alaikum Wr. Wb. Yth. Jamaah Masjid Daarul Falaah, Bapak/Ibu *${j.name}*.\nKami mengundang Bapak/Ibu untuk berpartisipasi aktif kembali dalam Shalat berjamaah dan pengajian bulanan terdekat. Kehadiran dan silaturahmi Bapak/Ibu sangat memakmurkan masjid kita. Terima kasih. Wassalamu'alaikum Wr. Wb.`;
    onTriggerWhatsAppLog(j.name, j.phone, customMessage, 'Umum');
    alert(`Notifikasi undangan WhatsApp dikirim simulasinya ke ${j.name}!`);
  };

  return (
    <div className="space-y-6">
      {/* Tab Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Users className="text-[#002B16]" />
            <span>Database Jamaah Masjid Daarul Falaah</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Data terpadu profil kependudukan jamaah sekitar masjid, status keaktifan ibadah, dan pelaporan syiar.
          </p>
        </div>

        {/* Top Control Buttons */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setIsReportModalOpen(true)}
            className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Printer size={14} />
            <span>Cetak Dokumen PDF</span>
          </button>

          <button
            onClick={() => setIsScannerOpen(true)}
            className="px-3.5 py-2 bg-[#C48F0E] hover:bg-[#a1750a] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md cursor-pointer"
          >
            <QrCode size={14} />
            <span>Scan Presensi Jamaah</span>
          </button>

          {!isReadOnly && (
            <button
              onClick={() => {
                setEditingId(null);
                setIsModalOpen(true);
              }}
              className="px-3.5 py-2 bg-[#002B16] hover:bg-emerald-950 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md cursor-pointer"
            >
              <UserPlus size={14} />
              <span>Registrasi Jamaah Baru</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter and Search Box */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Cari nama, No.HP, atau alamat jamaah..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-50 hover:bg-gray-100 focus:bg-white text-xs rounded-xl pl-9 pr-4 py-2 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16] transition-all"
            />
          </div>

          {/* Gender Filter */}
          <select
            value={filterGender}
            onChange={(e) => setFilterGender(e.target.value)}
            className="bg-gray-50 hover:bg-gray-100 text-xs rounded-xl px-3 py-2 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16] font-medium"
          >
            <option value="ALL">Semua Jenis Kelamin</option>
            <option value="Laki-laki">Laki-laki</option>
            <option value="Perempuan">Perempuan</option>
          </select>

          {/* Active Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-gray-50 hover:bg-gray-100 text-xs rounded-xl px-3 py-2 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16] font-medium"
          >
            <option value="ALL">Semua Keaktifan</option>
            <option value="Aktif">🟢 Jamaah Aktif</option>
            <option value="Pasif">🟡 Jamaah Pasif</option>
          </select>
        </div>
      </div>

      {/* Directory Grid/Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-bold text-gray-800 text-sm">Daftar Jamaah Tetap & Warga</h3>
          <span className="text-[10px] text-gray-400 font-mono font-bold">
            Total Terdaftar: {filteredJamaah.length} Jamaah
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 font-mono uppercase text-[10px]">
                <th className="p-3.5 font-semibold">Nama Jamaah</th>
                <th className="p-3.5 font-semibold">Jenis Kelamin</th>
                <th className="p-3.5 font-semibold">Umur</th>
                <th className="p-3.5 font-semibold">No. WhatsApp</th>
                <th className="p-3.5 font-semibold">Alamat Domisili</th>
                <th className="p-3.5 font-semibold">Status Keaktifan</th>
                <th className="p-3.5 font-semibold text-right">Opsi Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredJamaah.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-400 font-medium">
                    Belum ada data jamaah yang terdaftar dalam database SIMAS.
                  </td>
                </tr>
              ) : (
                filteredJamaah.map((j) => (
                  <tr key={j.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="p-3.5">
                      <div className="font-bold text-gray-800">{j.name}</div>
                      <div className="text-[10px] text-gray-400 mt-0.5">ID: {j.id}</div>
                    </td>
                    <td className="p-3.5 text-gray-500 font-semibold">{j.gender}</td>
                    <td className="p-3.5 text-gray-500 font-mono font-bold">{j.age} Tahun</td>
                    <td className="p-3.5 font-mono text-gray-600 font-medium">{j.phone}</td>
                    <td className="p-3.5 text-gray-500 max-w-xs truncate">{j.address || '-'}</td>
                    <td className="p-3.5">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                        j.status === 'Aktif' 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${j.status === 'Aktif' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                        <span>{j.status}</span>
                      </span>
                    </td>
                    <td className="p-3.5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Broadcast custom WA invite */}
                        <button
                          onClick={() => handleSendPersonalInvite(j)}
                          className="p-1.5 hover:bg-emerald-50 text-emerald-700 rounded-lg border border-transparent hover:border-emerald-200 transition-all"
                          title="Kirim Undangan WhatsApp"
                        >
                          <MessageSquare size={14} />
                        </button>
                        
                        {/* Print/View KTA Member Card with QR */}
                        <button
                          onClick={() => {
                            setSelectedJamaahForCard(j);
                            setIsCardModalOpen(true);
                          }}
                          className="p-1.5 hover:bg-emerald-50 text-[#002B16] rounded-lg border border-transparent hover:border-emerald-200 transition-all cursor-pointer"
                          title="Cetak KTA (Kartu Tanda Anggota)"
                        >
                          <QrCode size={14} />
                        </button>
                        
                        {!isReadOnly && (
                          <>
                            <button
                              onClick={() => handleStartEdit(j)}
                              className="p-1.5 hover:bg-amber-50 text-amber-600 rounded-lg border border-transparent hover:border-amber-200 transition-all"
                              title="Edit Profil"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              onClick={() => {
                                setDeleteConfirmId(j.id);
                                setDeleteConfirmName(j.name);
                              }}
                              className="p-1.5 hover:bg-rose-50 text-rose-500 rounded-lg border border-transparent hover:border-rose-200 transition-all cursor-pointer"
                              title="Hapus"
                            >
                              <Trash2 size={14} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal Drawer */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-[#002B16] p-4 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Users className="text-[#C48F0E]" size={18} />
                <h3 className="font-bold text-sm">{editingId ? 'Edit Profil Jamaah' : 'Registrasi Jamaah Baru'}</h3>
              </div>
              <button onClick={resetForm} className="text-white/80 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
              {/* Name */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1.5">Nama Lengkap Jamaah</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: H. Bambang Subianto"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-2 text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16]"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1.5">Nomor HP / WhatsApp</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: 0812XXXXXXXX"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-2 text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16] font-mono"
                />
              </div>

              {/* Gender & Age */}
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1.5">Jenis Kelamin</label>
                  <select
                    value={formGender}
                    onChange={(e) => setFormGender(e.target.value as any)}
                    className="w-full bg-gray-50 rounded-xl px-3 py-2 text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16] font-medium"
                  >
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1.5">Umur (Tahun)</label>
                  <input
                    type="number"
                    required
                    placeholder="Contoh: 45"
                    value={formAge}
                    onChange={(e) => setFormAge(e.target.value)}
                    className="w-full bg-gray-50 rounded-xl px-3 py-2 text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16] font-mono font-semibold"
                  />
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1.5">Alamat Domisili Tetap</label>
                <input
                  type="text"
                  placeholder="Contoh: Gg. Melati No. 12, RW 05 Jati Padang"
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-2 text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16]"
                />
              </div>

              {/* Status */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1.5">Status Keaktifan Jamaah</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormStatus('Aktif')}
                    className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                      formStatus === 'Aktif' 
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300' 
                        : 'bg-gray-50 text-gray-500 border-gray-100 hover:bg-gray-100'
                    }`}
                  >
                    🔵 Aktif Berjamaah
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormStatus('Pasif')}
                    className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                      formStatus === 'Pasif' 
                        ? 'bg-amber-50 text-amber-800 border-amber-200' 
                        : 'bg-gray-50 text-gray-500 border-gray-100 hover:bg-gray-100'
                    }`}
                  >
                    🟡 Pasif / Jarang Hadir
                  </button>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 py-2 rounded-xl text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-xl text-xs font-bold bg-[#002B16] hover:bg-emerald-950 text-white transition-colors"
                >
                  {editingId ? 'Simpan Perubahan' : 'Daftarkan Jamaah'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official printable report preview modal for Jamaah */}
      {isReportModalOpen && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl my-8 overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh]">
            {/* Modal Controls Banner (non-printable) */}
            <div className="bg-[#002B16] p-4 text-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <FileText className="text-[#C48F0E]" size={18} />
                <h3 className="font-bold text-xs sm:text-sm font-sans">Dokumen Administrasi Jamaah (Preview)</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1 bg-[#C48F0E] hover:bg-[#a1750a] text-[#002B16] text-xs font-bold rounded-lg flex items-center gap-1 transition-all cursor-pointer"
                >
                  <Printer size={12} />
                  <span>Cetak / Save PDF</span>
                </button>
                <button onClick={() => setIsReportModalOpen(false)} className="text-white/80 hover:text-white cursor-pointer">
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Document Body (Sized perfectly for Letter/A4 printing) */}
            <div id="printable-area" className="flex-1 overflow-y-auto p-8 sm:p-12 bg-white text-gray-900 font-serif leading-relaxed">
              {/* Official Kop Surat (Letterhead) */}
              <div className="border-b-4 border-[#002B16] pb-4 mb-6 text-center relative flex flex-col items-center">
                {/* Logo emblem */}
                <div className="w-16 h-16 rounded-full border-2 border-[#002B16] flex items-center justify-center mb-2 text-[#002B16]">
                  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2L13.5 5.5L17 7L13.5 8.5L12 12L10.5 8.5L7 7L10.5 5.5L12 2Z" fill="currentColor"/>
                    <path d="M4 22V13C4 10.5 6.5 8 12 8C17.5 8 20 10.5 20 13V22H4Z" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
                
                <h1 className="text-xl font-bold uppercase tracking-wide text-gray-900 font-sans">Dewan Kemakmuran Masjid (DKM)</h1>
                <h2 className="text-2xl font-black text-[#002B16] font-sans">MASJID DAARUL FALAAH</h2>
                <p className="text-xs text-gray-500 font-sans mt-1">
                  Jl. Jati Padang Raya No. 42, Kel. Jati Padang, Kec. Pasar Minggu, Jakarta Selatan, DKI Jakarta
                </p>
                <p className="text-[10px] text-gray-400 font-sans font-mono">
                  Telp: 021-78901234 | Email: sekretariat@daarulfalaah.or.id
                </p>
              </div>

              {/* Title */}
              <div className="text-center mb-6">
                <h3 className="text-base font-bold uppercase font-sans text-gray-800 underline">
                  LAPORAN DIREKTORI DAN DATABASE JAMAAH MASJID
                </h3>
                <span className="text-xs text-gray-500 block font-sans mt-1">
                  Nomor Dokumen: DKM/REP-JAM/2026/06 | Tanggal Laporan: 26 Juni 2026
                </span>
              </div>

              {/* Intro text */}
              <p className="text-xs text-gray-700 mb-4 font-serif">
                Bismillahirrohmanirrohim. Segala puji bagi Allah SWT Tuhan semesta alam, yang telah memberikan kekuatan dan kemudahan kepada pengurus dalam mendata dan membina para jamaah sekitar wilayah Masjid Daarul Falaah. Sholawat serta salam semoga senantiasa tercurah kepada Baginda Nabi Muhammad SAW.
              </p>
              <p className="text-xs text-gray-700 mb-4 font-serif">
                Laporan resmi ini menyajikan ringkasan profil kependudukan jamaah tetap, tingkat partisipasi atau keaktifan ibadah, serta sebaran jemaah secara tertulis guna membantu perancangan kegiatan dakwah, pembinaan umat, dan program kemakmuran masjid ke depannya:
              </p>

              {/* Statistical summary */}
              <div className="grid grid-cols-5 gap-2 p-3 bg-gray-50 rounded-xl border border-gray-200 mb-6 font-sans text-center">
                <div>
                  <span className="text-[9px] text-gray-400 uppercase tracking-wider block">Total Terfilter</span>
                  <span className="text-sm font-bold font-mono text-gray-800">{jamaahStats.total}</span>
                </div>
                <div className="border-l border-gray-200">
                  <span className="text-[9px] text-gray-400 uppercase tracking-wider block">Laki-laki</span>
                  <span className="text-sm font-bold font-mono text-gray-800">{jamaahStats.male}</span>
                </div>
                <div className="border-l border-gray-200">
                  <span className="text-[9px] text-gray-400 uppercase tracking-wider block">Perempuan</span>
                  <span className="text-sm font-bold font-mono text-gray-800">{jamaahStats.female}</span>
                </div>
                <div className="border-l border-gray-200">
                  <span className="text-[9px] text-gray-400 uppercase tracking-wider block">Status Aktif</span>
                  <span className="text-sm font-bold font-mono text-emerald-700">{jamaahStats.active}</span>
                </div>
                <div className="border-l border-gray-200">
                  <span className="text-[9px] text-gray-400 uppercase tracking-wider block">Status Pasif</span>
                  <span className="text-sm font-bold font-mono text-amber-600">{jamaahStats.passive}</span>
                </div>
              </div>

              {/* Detail Items Table */}
              <div className="mb-6">
                <span className="text-xs font-bold uppercase block mb-2 font-sans text-[#002B16]">Daftar Jamaah Tetap & Warga</span>
                <table className="w-full text-left text-[11px] border-collapse border border-gray-300">
                  <thead>
                    <tr className="bg-gray-100 border-b border-gray-300 text-gray-800 font-sans uppercase text-[9px] font-bold">
                      <th className="p-2 border border-gray-300 w-10 text-center">No</th>
                      <th className="p-2 border border-gray-300">Nama Lengkap</th>
                      <th className="p-2 border border-gray-300">Gender</th>
                      <th className="p-2 border border-gray-300 text-center">Umur</th>
                      <th className="p-2 border border-gray-300">No. WhatsApp</th>
                      <th className="p-2 border border-gray-300">Alamat Domisili</th>
                      <th className="p-2 border border-gray-300 text-center">Keaktifan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredJamaah.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-4 text-center text-gray-400 font-medium">
                          Tidak ada data jamaah yang sesuai filter.
                        </td>
                      </tr>
                    ) : (
                      filteredJamaah.map((j, idx) => (
                        <tr key={j.id} className="border-b border-gray-300">
                          <td className="p-2 border border-gray-300 text-center font-mono text-gray-500">{idx + 1}</td>
                          <td className="p-2 border border-gray-300 font-bold text-gray-800">{j.name}</td>
                          <td className="p-2 border border-gray-300">{j.gender}</td>
                          <td className="p-2 border border-gray-300 text-center font-mono">{j.age} Thn</td>
                          <td className="p-2 border border-gray-300 font-mono text-gray-600">{j.phone}</td>
                          <td className="p-2 border border-gray-300 text-gray-600">{j.address || '-'}</td>
                          <td className="p-2 border border-gray-300 text-center font-bold text-gray-700">
                            <span className={j.status === 'Aktif' ? 'text-emerald-700' : 'text-amber-700'}>
                              {j.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Signature section */}
              <div className="grid grid-cols-2 gap-4 mt-8 pt-8 border-t border-gray-200 font-sans text-xs">
                <div className="text-center flex flex-col items-center">
                  <span className="text-gray-500 block mb-12">Mengetahui,<br/><b>Ketua DKM Masjid Daarul Falaah</b></span>
                  <span className="font-bold underline text-gray-900">H. Ahmad Fauzi</span>
                  <span className="text-[10px] text-gray-400">NIP. DKM-770021</span>
                </div>
                <div className="text-center flex flex-col items-center">
                  <span className="text-gray-500 block mb-12">Melaporkan,<br/><b>Sekretariat / Bidang Jamaah</b></span>
                  <span className="font-bold underline text-gray-900">H. Budi Setiawan</span>
                  <span className="text-[10px] text-gray-400">NIP. DKM-770022</span>
                </div>
              </div>

              {/* Islamic closing stamp */}
              <div className="text-center mt-8 text-[10px] text-gray-400 font-serif italic">
                "Ukhuwah Islamiyah adalah fondasi kemakmuran masjid. Semoga Allah SWT senantiasa meridhoi langkah pengurus dalam berkhidmat kepada umat."
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-rose-600 p-4 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Trash2 size={18} />
                <h3 className="font-bold text-sm">Konfirmasi Hapus Jamaah</h3>
              </div>
              <button onClick={() => setDeleteConfirmId(null)} className="text-white/80 hover:text-white cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs text-gray-600">
              <p className="leading-relaxed">
                Apakah Anda yakin ingin menghapus data jamaah <strong className="text-gray-800 font-bold">{deleteConfirmName}</strong> dari database secara permanen?
              </p>
              <p className="text-[10px] text-rose-500 font-semibold bg-rose-50 p-2.5 rounded-xl border border-rose-100">
                ⚠️ Tindakan ini tidak dapat dibatalkan dan seluruh data riwayat personal jamaah bersangkutan akan hilang dari sistem.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmId(null)}
                  className="px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteJamaah(deleteConfirmId);
                    setDeleteConfirmId(null);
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

      {/* Attendance Scanner Modal */}
      {isScannerOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 grid grid-cols-1 md:grid-cols-12 max-h-[90vh]">
            
            {/* Header - Full Width */}
            <div className="md:col-span-12 bg-[#002B16] p-4 text-white flex justify-between items-center border-b border-emerald-950">
              <div className="flex items-center gap-2">
                <Camera className="text-[#C48F0E] animate-pulse" size={20} />
                <div>
                  <h3 className="font-bold text-sm">Scan Presensi Kehadiran Jamaah</h3>
                  <p className="text-[10px] text-emerald-300 font-mono">Pencatatan Kehadiran Event via QR Code</p>
                </div>
              </div>
              <button 
                onClick={() => {
                  setIsScannerOpen(false);
                  stopCamera();
                }}
                className="w-8 h-8 rounded-full bg-emerald-900 hover:bg-emerald-800 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Left Column: Webcam Scanner HUD (7 cols) */}
            <div className="md:col-span-7 p-6 bg-gray-950 flex flex-col justify-between text-white space-y-4">
              
              {/* Event Selector */}
              <div>
                <label className="text-[10px] font-bold uppercase text-emerald-400 font-mono block mb-1.5">Pilih Jadwal Kegiatan / Event</label>
                <select
                  value={selectedActivityId}
                  onChange={(e) => {
                    setSelectedActivityId(e.target.value);
                    setScannerSuccessMsg(null);
                  }}
                  className="w-full bg-emerald-950 border border-emerald-800 rounded-xl px-3 py-2 text-xs text-emerald-100 font-semibold focus:outline-none focus:ring-1 focus:ring-[#C48F0E]"
                >
                  {activities && activities.map(act => (
                    <option key={act.id} value={act.id} className="bg-[#002B16] text-white">
                      📅 [{act.type}] {act.title} - {act.date}
                    </option>
                  ))}
                  {(!activities || activities.length === 0) && (
                    <option value="" className="bg-[#002B16] text-white">Belum Ada Kegiatan Terjadwal</option>
                  )}
                </select>
              </div>

              {/* Viewport Frame */}
              <div className="relative aspect-video w-full bg-gray-900 rounded-2xl border-2 border-emerald-500/30 overflow-hidden flex flex-col items-center justify-center">
                
                {/* Scanner HUD target markers (Corners) */}
                <div className="absolute top-4 left-4 w-6 h-6 border-t-4 border-l-4 border-emerald-400 rounded-tl-md z-10"></div>
                <div className="absolute top-4 right-4 w-6 h-6 border-t-4 border-r-4 border-emerald-400 rounded-tr-md z-10"></div>
                <div className="absolute bottom-4 left-4 w-6 h-6 border-b-4 border-l-4 border-emerald-400 rounded-bl-md z-10"></div>
                <div className="absolute bottom-4 right-4 w-6 h-6 border-b-4 border-r-4 border-emerald-400 rounded-br-md z-10"></div>

                {/* Moving scanner line */}
                <div className="absolute top-4 bottom-4 left-1/2 -translate-x-1/2 w-[85%] border-b border-emerald-400/80 shadow-[0_2px_10px_rgba(16,185,129,0.5)] animate-bounce z-10"></div>

                {isCameraActive && !cameraError ? (
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center p-6 text-center text-gray-500">
                    <div className="w-16 h-16 rounded-full bg-emerald-950/40 border border-emerald-800 flex items-center justify-center text-emerald-400 mb-3 animate-pulse">
                      <Camera size={28} />
                    </div>
                    <p className="text-xs font-bold text-gray-300">Simulasi Kamera Aktif</p>
                    <p className="text-[10px] text-gray-500 max-w-xs mt-1">
                      Kamera fisik tidak aktif (Iframe Sandbox). Gunakan panel simulasi di sebelah kanan untuk merekabakti kehadiran!
                    </p>
                  </div>
                )}

                {/* Scan success message banner */}
                {scannerSuccessMsg && (
                  <div className="absolute inset-0 bg-emerald-950/95 z-20 flex flex-col items-center justify-center text-center p-4 animate-in fade-in duration-200">
                    <div className="w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center mb-3 shadow-lg shadow-emerald-500/30">
                      <CheckCircle size={36} />
                    </div>
                    <p className="text-sm font-bold text-white tracking-wide">{scannerSuccessMsg}</p>
                    <p className="text-[10px] text-emerald-400 font-mono mt-1">Sistem merespon dengan bunyi beep sukses</p>
                  </div>
                )}
              </div>

              {/* Status footer */}
              <div className="flex items-center justify-between text-[10px] text-emerald-500 font-mono">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                  <span>SISTEM SIAP MENERIMA CODE</span>
                </span>
                <span>DECODE FORMAT: QR-MEM-ID</span>
              </div>
            </div>

            {/* Right Column: Control & Logs (5 cols) */}
            <div className="md:col-span-5 p-6 bg-white flex flex-col justify-between max-h-[75vh] md:max-h-full overflow-y-auto">
              
              <div className="space-y-5">
                {/* Section Title */}
                <div>
                  <h4 className="font-bold text-xs text-[#002B16] uppercase tracking-wider mb-1">Simulasi Pembaca QR</h4>
                  <p className="text-[11px] text-gray-400">Pilih salah satu jamaah untuk mensimulasikan pemindaian QR Code kartu tanda anggota mereka.</p>
                </div>

                {/* Simulation Control Form */}
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 space-y-3.5">
                  <div>
                    <label className="text-[9px] font-extrabold uppercase text-gray-400 font-mono block mb-1">Pilih Member / Jamaah</label>
                    <select
                      id="sim-jamaah-select"
                      className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-700 font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    >
                      {jamaahList.map(j => (
                        <option key={j.id} value={j.id}>
                          👤 {j.name} (ID: {j.id})
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    onClick={() => {
                      const selectEl = document.getElementById('sim-jamaah-select') as HTMLSelectElement;
                      if (selectEl && selectEl.value && selectedActivityId) {
                        handleMarkAttendance(selectEl.value, selectedActivityId);
                      } else {
                        alert('Silakan pilih kegiatan dan jamaah terlebih dahulu.');
                      }
                    }}
                    className="w-full bg-[#002B16] hover:bg-emerald-950 text-white font-bold text-xs py-2 px-4 rounded-xl transition-all cursor-pointer shadow-md shadow-emerald-950/20 flex items-center justify-center gap-1.5"
                  >
                    <QrCode size={14} />
                    <span>Simulasikan Scan Kartu</span>
                  </button>
                </div>

                {/* Attendance List */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase text-gray-400 font-mono">
                      Daftar Hadir ({selectedActivityId ? (activities.find(a => a.id === selectedActivityId)?.attendedJamaahIds || []).length : 0} Jamaah)
                    </span>
                    <span className="text-[10px] font-bold text-[#C48F0E]">Target Kehadiran</span>
                  </div>

                  <div className="border border-gray-100 rounded-2xl overflow-hidden max-h-48 overflow-y-auto divide-y divide-gray-50">
                    {!selectedActivityId || (activities.find(a => a.id === selectedActivityId)?.attendedJamaahIds || []).length === 0 ? (
                      <div className="p-6 text-center text-gray-400 text-[11px] font-medium">
                        Belum ada jamaah yang dipindai hadir untuk event ini.
                      </div>
                    ) : (
                      (activities.find(a => a.id === selectedActivityId)?.attendedJamaahIds || []).map((id, index) => {
                        const j = jamaahList.find(item => item.id === id);
                        return (
                          <div key={id} className="p-3 flex items-center justify-between text-xs hover:bg-gray-50 transition-colors">
                            <div className="flex items-center gap-2">
                              <span className="w-5 h-5 bg-emerald-100 text-emerald-800 font-bold rounded-full text-[9px] flex items-center justify-center">
                                {index + 1}
                              </span>
                              <div>
                                <p className="font-bold text-gray-800">{j ? j.name : `ID: ${id}`}</p>
                                <p className="text-[9px] text-gray-400 font-mono font-medium">{j?.phone || 'No Phone'}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[9px] font-mono text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded font-bold">
                                🕒 Hadir
                              </span>
                              <button
                                onClick={() => handleRemoveAttendance(id, selectedActivityId)}
                                className="text-gray-300 hover:text-rose-500 p-1 rounded hover:bg-rose-50 transition-colors cursor-pointer"
                                title="Batalkan Kehadiran"
                              >
                                <X size={12} />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              {/* Action Banner footer */}
              <div className="pt-4 border-t border-gray-100 flex gap-2">
                <button
                  onClick={() => {
                    setIsScannerOpen(false);
                    stopCamera();
                  }}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer"
                >
                  Tutup Scanner
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* KTA ID Card Modal */}
      {isCardModalOpen && selectedJamaahForCard && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            
            {/* Header */}
            <div className="bg-[#002B16] p-4 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <QrCode className="text-[#C48F0E]" size={18} />
                <h3 className="font-bold text-sm">Kartu Tanda Anggota (KTA)</h3>
              </div>
              <button 
                onClick={() => {
                  setIsCardModalOpen(false);
                  setSelectedJamaahForCard(null);
                }} 
                className="text-white/80 hover:text-white cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 flex flex-col items-center space-y-6">
              
              {/* The Membership Card - Sized like a true ID Card */}
              <div 
                id="kta-print-card"
                className="w-full max-w-[420px] aspect-[1.58/1] rounded-2xl bg-gradient-to-br from-[#002B16] via-[#003c1f] to-emerald-950 p-4 text-white relative shadow-xl overflow-hidden border border-emerald-800 flex flex-col justify-between print:shadow-none print:border-black print:text-black"
              >
                {/* Background watermarks */}
                <div className="absolute right-[-40px] bottom-[-40px] w-48 h-48 opacity-10 bg-[#C48F0E] rounded-full blur-2xl"></div>
                <div className="absolute left-[-20px] top-[-20px] w-32 h-32 opacity-5 bg-white rounded-full blur-xl"></div>

                {/* Card Header */}
                <div className="flex items-center justify-between border-b border-emerald-800/60 pb-2 z-10">
                  <div className="flex items-center gap-1.5">
                    <span className="w-7 h-7 rounded bg-[#C48F0E] text-[#002B16] flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                      🕌
                    </span>
                    <div>
                      <h4 className="text-[9px] font-bold uppercase tracking-widest text-[#C48F0E] font-sans leading-tight">MEMBER CARD</h4>
                      <h3 className="text-[10px] font-extrabold font-sans text-white uppercase leading-tight">MASJID DAARUL FALAAH</h3>
                    </div>
                  </div>
                  <span className="text-[8px] font-bold font-mono text-emerald-400 bg-emerald-950/80 border border-emerald-800/60 px-2 py-0.5 rounded-full">
                    KTA-ONLINE
                  </span>
                </div>

                {/* Card Body */}
                <div className="grid grid-cols-12 gap-3 my-auto pt-2 z-10 items-center">
                  
                  {/* Left Side: Member Details */}
                  <div className="col-span-8 space-y-1.5">
                    <div>
                      <p className="text-[7px] uppercase tracking-wider text-emerald-400 font-mono font-bold leading-none">NAMA LENGKAP / NAME</p>
                      <p className="text-xs font-bold text-white uppercase tracking-tight truncate leading-tight mt-0.5">{selectedJamaahForCard.name}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-1">
                      <div>
                        <p className="text-[7px] uppercase tracking-wider text-emerald-400 font-mono font-bold leading-none">ID ANGGOTA</p>
                        <p className="text-[10px] font-mono font-bold text-gray-200 mt-0.5">{selectedJamaahForCard.id}</p>
                      </div>
                      <div>
                        <p className="text-[7px] uppercase tracking-wider text-emerald-400 font-mono font-bold leading-none">TELEPON / WA</p>
                        <p className="text-[10px] font-mono font-bold text-gray-200 mt-0.5 truncate">{selectedJamaahForCard.phone}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-[7px] uppercase tracking-wider text-emerald-400 font-mono font-bold leading-none">DOMISILI / ADDRESS</p>
                      <p className="text-[9px] font-medium text-gray-300 line-clamp-1 leading-snug mt-0.5">{selectedJamaahForCard.address || 'Pasar Minggu, Jakarta'}</p>
                    </div>
                  </div>

                  {/* Right Side: QR Code Area */}
                  <div className="col-span-4 flex flex-col items-center justify-center">
                    <div className="bg-white p-1.5 rounded-xl border border-emerald-800 shadow-lg shrink-0 aspect-square w-20 flex items-center justify-center">
                      <img 
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&color=002b16&data=${encodeURIComponent(selectedJamaahForCard.id)}`}
                        alt="QR Code ID Anggota"
                        referrerPolicy="no-referrer"
                        className="w-full h-full aspect-square"
                      />
                    </div>
                    <span className="text-[6px] font-mono text-emerald-400 mt-1 font-bold">SCAN QR TO ATTEND</span>
                  </div>

                </div>

                {/* Card Footer */}
                <div className="border-t border-emerald-800/50 pt-1.5 flex items-center justify-between text-[7px] font-mono text-emerald-400 z-10">
                  <span className="font-semibold text-emerald-300">DKM SEKSI HUMAS & JAMAAH</span>
                  <span className="font-bold text-[#C48F0E] uppercase">STATUS: {selectedJamaahForCard.status}</span>
                </div>

              </div>

              {/* Instructions / Controls */}
              <div className="text-center space-y-3.5 w-full">
                <p className="text-[11px] text-gray-500 max-w-xs mx-auto">
                  Tunjukkan QR code ini ke kamera scanner masjid saat menghadiri pengajian, shalat Jumat, atau kegiatan sosial untuk pencatatan otomatis.
                </p>
                
                <div className="flex gap-2.5 pt-2">
                  <button
                    onClick={() => {
                      setIsCardModalOpen(false);
                      setSelectedJamaahForCard(null);
                    }}
                    className="flex-1 py-2 rounded-xl text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors cursor-pointer"
                  >
                    Tutup
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="flex-1 py-2 rounded-xl text-xs font-bold bg-[#002B16] hover:bg-emerald-950 text-white flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Printer size={13} />
                    <span>Cetak Kartu KTA</span>
                  </button>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}
    </div>
  );
}
