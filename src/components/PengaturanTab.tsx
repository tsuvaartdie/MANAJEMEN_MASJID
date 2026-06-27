import React, { useState, useEffect } from 'react';
import { Settings, Save, Smartphone, Key, FileCode, CheckCircle, RefreshCw, Sun, Moon, X } from 'lucide-react';
import { MosqueSettings } from '../types';

interface PengaturanTabProps {
  settings: MosqueSettings;
  onSaveSettings: (updated: MosqueSettings) => void;
}

export default function PengaturanTab({ settings, onSaveSettings }: PengaturanTabProps) {
  const [mosqueName, setMosqueName] = useState(settings.mosqueName);
  const [address, setAddress] = useState(settings.address);
  const [city, setCity] = useState(settings.city);
  const [waGatewayKey, setWaGatewayKey] = useState(settings.waGatewayKey);
  const [autoThankYouTemplate, setAutoThankYouTemplate] = useState(settings.autoThankYouTemplate);
  const [autoLectureReminderTemplate, setAutoLectureReminderTemplate] = useState(settings.autoLectureReminderTemplate);
  const [theme, setTheme] = useState<'light' | 'dark'>(settings.theme || 'light');
  const [lowBalanceThreshold, setLowBalanceThreshold] = useState<number>(settings.lowBalanceThreshold !== undefined ? settings.lowBalanceThreshold : 5000000);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    setMosqueName(settings.mosqueName);
    setAddress(settings.address);
    setCity(settings.city);
    setWaGatewayKey(settings.waGatewayKey);
    setAutoThankYouTemplate(settings.autoThankYouTemplate);
    setAutoLectureReminderTemplate(settings.autoLectureReminderTemplate);
    setTheme(settings.theme || 'light');
    setLowBalanceThreshold(settings.lowBalanceThreshold !== undefined ? settings.lowBalanceThreshold : 5000000);
  }, [settings]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      mosqueName: mosqueName.trim(),
      address: address.trim(),
      city: city.trim(),
      waGatewayKey: waGatewayKey.trim(),
      autoThankYouTemplate: autoThankYouTemplate.trim(),
      autoLectureReminderTemplate: autoLectureReminderTemplate.trim(),
      theme: theme,
      lowBalanceThreshold: Number(lowBalanceThreshold)
    });
    alert('Pengaturan umum dan tema berhasil disimpan!');
  };

  const handleThemeChange = (newTheme: 'light' | 'dark') => {
    setTheme(newTheme);
    onSaveSettings({
      mosqueName: mosqueName.trim(),
      address: address.trim(),
      city: city.trim(),
      waGatewayKey: waGatewayKey.trim(),
      autoThankYouTemplate: autoThankYouTemplate.trim(),
      autoLectureReminderTemplate: autoLectureReminderTemplate.trim(),
      theme: newTheme,
      lowBalanceThreshold: Number(lowBalanceThreshold)
    });
  };

  const handleResetTemplates = () => {
    setShowResetConfirm(true);
  };

  const confirmResetTemplates = () => {
    setAutoThankYouTemplate("Terima kasih kepada [NAMA_DONATUR] atas donasi/infak sebesar Rp [NOMINAL] untuk [KATEGORI] di Masjid Daarul Falaah - Jati Padang. Jazakumullah khairan katsiran. Semoga Allah SWT membalas dengan kebaikan berlipat ganda. Amin.");
    setAutoLectureReminderTemplate("📢 UNDANGAN KAJIAN/PENGAJIAN BULANAN\nYth. Jamaah Masjid Daarul Falaah,\nHadirlah kajian *[JUDUL_KAJIAN]* bersama *[PEMBICARA]* pada:\n📅 Tanggal: [TANGGAL]\n⏰ Waktu: [WAKTU]\n📍 Lokasi: [LOKASI]\nMari ajak keluarga dan kerabat untuk mempererat tali silaturahmi. Wassalamu'alaikum Wr. Wb.");
    setShowResetConfirm(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <Settings className="text-[#002B16]" />
          <span>Pengaturan Sistem & Template Integrasi</span>
        </h2>
        <p className="text-xs text-gray-400 mt-1">
          Konfigurasi identitas fisik masjid, API gateway, dan pengeditan template pesan siaran WhatsApp DKM.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6 text-xs">
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* 1. Identitas Masjid */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-gray-800 text-sm flex items-center gap-1.5">
              <Settings size={16} className="text-[#002B16]" />
              <span>Identitas & Profil Kemakmuran</span>
            </h3>

            <div>
              <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Nama Masjid Utama</label>
              <input
                type="text"
                required
                value={mosqueName}
                onChange={(e) => setMosqueName(e.target.value)}
                className="w-full bg-gray-50 rounded-xl px-3 py-2 text-xs border border-gray-200 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Kabupaten / Kota</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-2 text-xs border border-gray-200 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">API Token WhatsApp Gateway</label>
                <input
                  type="text"
                  required
                  value={waGatewayKey}
                  onChange={(e) => setWaGatewayKey(e.target.value)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-2 text-xs border border-gray-200 focus:outline-none font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Alamat Fisik Lengkap</label>
              <textarea
                required
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-gray-50 rounded-xl px-3 py-2 text-xs border border-gray-200 focus:outline-none leading-relaxed"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase text-[#C48F0E] font-mono block mb-1">Ambang Batas Minim Kas Operasional (Safety Threshold)</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-[11px] font-bold text-gray-400 font-mono">Rp</span>
                <input
                  type="number"
                  required
                  min="0"
                  step="50000"
                  value={lowBalanceThreshold}
                  onChange={(e) => setLowBalanceThreshold(Number(e.target.value))}
                  className="w-full bg-gray-50 rounded-xl pl-9 pr-3 py-2 text-xs border border-gray-200 focus:outline-none font-mono font-bold"
                />
              </div>
              <p className="text-[10px] text-gray-400 mt-1">
                Bila saldo kas operasional masjid turun di bawah angka ini, peringatan visual ("Low Operational Balance Warning") akan muncul di panel Keuangan.
              </p>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1.5">Tampilan Aplikasi (Tema)</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleThemeChange('light')}
                  className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 font-bold transition-all cursor-pointer ${
                    theme === 'light'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-sm'
                      : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Sun size={14} className={theme === 'light' ? 'text-[#C48F0E]' : ''} />
                  <span>Mode Terang</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleThemeChange('dark')}
                  className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 font-bold transition-all cursor-pointer ${
                    theme === 'dark'
                      ? 'bg-[#002B16] border-emerald-500 text-emerald-200 shadow-sm'
                      : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Moon size={14} className={theme === 'dark' ? 'text-amber-400' : ''} />
                  <span>Mode Gelap</span>
                </button>
              </div>
              <p className="text-[10px] text-gray-400 mt-1">Mengaktifkan skema warna gelap untuk kenyamanan pengurus pada shift malam.</p>
            </div>
          </div>

          {/* 2. WhatsApp API Integration guidelines */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-gray-800 text-sm flex items-center gap-1.5">
              <Smartphone size={16} className="text-emerald-600" />
              <span>Konektivitas WhatsApp DKM</span>
            </h3>

            <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-100 space-y-2 text-[11px] text-gray-600">
              <p className="leading-relaxed">
                Aplikasi SIMAS didukung oleh modul <b>WhatsApp Gateway (Foonte / Wablas API Compatible)</b>. Setiap kali ada donasi masuk atau broadcast kajian bulanan, sistem otomatis memicu payload webhook ke server gateway untuk menyebarkan notifikasi ke nomor handphone donatur / jamaah.
              </p>
              <div className="flex gap-2 items-center bg-white p-2 rounded-lg border border-gray-200">
                <Key size={14} className="text-[#C48F0E]" />
                <span className="font-mono text-[10px] font-bold text-gray-800">API Gateway Status: SIMULATOR STABLE</span>
              </div>
            </div>

            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 flex items-start gap-2.5 text-emerald-950 text-[11px]">
              <CheckCircle size={16} className="text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Log Notifikasi Aktif</span>
                Log pengiriman pesan dapat langsung diaudit kapan saja dengan mengeklik tombol <b>"Log WhatsApp"</b> di pojok kanan atas layar Anda.
              </div>
            </div>
          </div>

        </div>

        {/* 3. Message Template Editors */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-center mb-1">
            <div>
              <h3 className="font-bold text-gray-800 text-sm flex items-center gap-1.5">
                <FileCode size={16} className="text-[#C48F0E]" />
                <span>Kustomisasi Template Pesan Siaran</span>
              </h3>
              <p className="text-[11px] text-gray-400">Atur struktur pesan otomatis tanda terima donasi dan pengingat pengajian bulanan</p>
            </div>
            
            <button
              type="button"
              onClick={handleResetTemplates}
              className="px-2.5 py-1 text-[10px] font-bold border border-gray-200 rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-600 flex items-center gap-1 transition-colors"
            >
              <RefreshCw size={10} />
              <span>Sesuai Bawaan</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            {/* Thank you template */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-gray-700">Template Tanda Terima Donasi Baru</span>
                <span className="text-[9px] text-gray-400 font-mono">Pemicu: Transaksi Masuk Digital / Manual</span>
              </div>
              <textarea
                required
                rows={6}
                value={autoThankYouTemplate}
                onChange={(e) => setAutoThankYouTemplate(e.target.value)}
                className="w-full bg-gray-50 rounded-xl p-3 font-sans text-xs border border-gray-200 focus:outline-none leading-relaxed"
              />
              <div className="p-2.5 bg-gray-50 rounded-lg text-[9px] text-gray-400 font-mono space-y-1">
                <span className="font-bold block uppercase text-gray-500">Tag Pengganti yang Tersedia:</span>
                <div>• <code className="bg-white px-1 border rounded text-emerald-700 font-bold">[NAMA_DONATUR]</code> : Nama donatur / muzakki</div>
                <div>• <code className="bg-white px-1 border rounded text-emerald-700 font-bold">[NOMINAL]</code> : Jumlah nominal donasi dalam Rupiah</div>
                <div>• <code className="bg-white px-1 border rounded text-emerald-700 font-bold">[KATEGORI]</code> : Kategori donasi (Infak/Sedekah/Zakat)</div>
              </div>
            </div>

            {/* Lecture Reminder template */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-gray-700">Template Undangan Pengajian Bulanan</span>
                <span className="text-[9px] text-gray-400 font-mono">Pemicu: Tombol Broadcast di Jadwal</span>
              </div>
              <textarea
                required
                rows={6}
                value={autoLectureReminderTemplate}
                onChange={(e) => setAutoLectureReminderTemplate(e.target.value)}
                className="w-full bg-gray-50 rounded-xl p-3 font-sans text-xs border border-gray-200 focus:outline-none leading-relaxed"
              />
              <div className="p-2.5 bg-gray-50 rounded-lg text-[9px] text-gray-400 font-mono space-y-1">
                <span className="font-bold block uppercase text-gray-500">Tag Pengganti yang Tersedia:</span>
                <div>• <code className="bg-white px-1 border rounded text-emerald-700 font-bold">[JUDUL_KAJIAN]</code> : Tema kajian pengajian</div>
                <div>• <code className="bg-white px-1 border rounded text-emerald-700 font-bold">[PEMBICARA]</code> : Nama ustadz / penceramah</div>
                <div>• <code className="bg-white px-1 border rounded text-emerald-700 font-bold">[TANGGAL]</code> / <code className="bg-white px-1 border rounded text-emerald-700 font-bold">[WAKTU]</code> / <code className="bg-white px-1 border rounded text-emerald-700 font-bold">[LOKASI]</code> : Detail jadwal agenda</div>
              </div>
            </div>
          </div>
        </div>

        {/* Form Actions footer */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#002B16] hover:bg-emerald-950 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-md shadow-[#002B16]/10"
          >
            <Save size={14} />
            <span>Simpan Semua Pengaturan</span>
          </button>
        </div>

      </form>

      {/* Custom Reset Templates Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-rose-600 p-4 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <RefreshCw size={18} />
                <h3 className="font-bold text-sm">Konfirmasi Reset Template</h3>
              </div>
              <button onClick={() => setShowResetConfirm(false)} className="text-white/80 hover:text-white cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs text-gray-600">
              <p className="leading-relaxed">
                Apakah Anda yakin ingin menyetel ulang semua template pesan WhatsApp ke bawaan sistem?
              </p>
              <p className="text-[10px] text-rose-500 font-semibold bg-rose-50 p-2.5 rounded-xl border border-rose-100">
                ⚠️ Tindakan ini akan menimpa template yang sedang Anda gunakan saat ini.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(false)}
                  className="px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={confirmResetTemplates}
                  className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold transition-all cursor-pointer"
                >
                  Ya, Setel Ulang
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
