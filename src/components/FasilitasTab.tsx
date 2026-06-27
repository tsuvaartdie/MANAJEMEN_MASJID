import React, { useState, useMemo } from 'react';
import { 
  CalendarDays, 
  Boxes, 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  MessageSquare, 
  CheckCircle, 
  AlertTriangle,
  X,
  ChevronRight,
  Sparkles,
  Info
} from 'lucide-react';
import { InventoryItem, MosqueActivity, UserRole, Jamaah } from '../types';

interface FasilitasTabProps {
  inventory: InventoryItem[];
  activities: MosqueActivity[];
  jamaahList: Jamaah[];
  onAddInventory: (item: Omit<InventoryItem, 'id'>) => void;
  onEditInventory: (id: string, updated: Partial<InventoryItem>) => void;
  onDeleteInventory: (id: string) => void;
  onAddActivity: (act: Omit<MosqueActivity, 'id'>) => void;
  onEditActivity: (id: string, updated: Partial<MosqueActivity>) => void;
  onDeleteActivity: (id: string) => void;
  onTriggerWhatsAppLog: (recipient: string, phone: string, msg: string, type: 'Donasi Baru' | 'Jadwal Kajian' | 'Pengingat Kas' | 'Umum') => void;
  currentUserRole: UserRole;
}

export default function FasilitasTab({
  inventory,
  activities,
  jamaahList,
  onAddInventory,
  onEditInventory,
  onDeleteInventory,
  onAddActivity,
  onEditActivity,
  onDeleteActivity,
  onTriggerWhatsAppLog,
  currentUserRole
}: FasilitasTabProps) {

  const isReadOnly = currentUserRole !== 'ADMIN' && currentUserRole !== 'PENGURUS';

  // State searches
  const [invSearch, setInvSearch] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleteConfirmName, setDeleteConfirmName] = useState<string>('');
  const [deleteConfirmType, setDeleteConfirmType] = useState<'inventory' | 'activity' | null>(null);
  const [actSearch, setActSearch] = useState('');

  // Modals status
  const [isInvModalOpen, setIsInvModalOpen] = useState(false);
  const [isActModalOpen, setIsActModalOpen] = useState(false);

  // Form states - Inventory
  const [editingInvId, setEditingInvId] = useState<string | null>(null);
  const [invName, setInvName] = useState('');
  const [invCode, setInvCode] = useState('');
  const [invQty, setInvQty] = useState('');
  const [invUnit, setInvUnit] = useState('Unit');
  const [invCondition, setInvCondition] = useState<'Baik' | 'Rusak Ringan' | 'Rusak Berat'>('Baik');
  const [invLocation, setInvLocation] = useState('');
  const [invDate, setInvDate] = useState('');

  // Form states - Activities
  const [editingActId, setEditingActId] = useState<string | null>(null);
  const [actTitle, setActTitle] = useState('');
  const [actSpeaker, setActSpeaker] = useState('');
  const [actDate, setActDate] = useState('');
  const [actTime, setActTime] = useState('');
  const [actLocation, setActLocation] = useState('');
  const [actType, setActType] = useState<'Kajian Rutin' | 'Pengajian Bulanan' | 'Shalat Jumat' | 'TPA/TPQ' | 'Sosial'>('Kajian Rutin');

  // Filtered lists
  const filteredInventory = useMemo(() => {
    return inventory.filter(item => 
      item.name.toLowerCase().includes(invSearch.toLowerCase()) ||
      item.code.toLowerCase().includes(invSearch.toLowerCase()) ||
      item.location.toLowerCase().includes(invSearch.toLowerCase())
    );
  }, [inventory, invSearch]);

  const filteredActivities = useMemo(() => {
    return activities.filter(act => 
      act.title.toLowerCase().includes(actSearch.toLowerCase()) ||
      act.speaker.toLowerCase().includes(actSearch.toLowerCase()) ||
      act.location.toLowerCase().includes(actSearch.toLowerCase())
    ).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [activities, actSearch]);

  // Submit Inventory
  const handleInventorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invName.trim() || !invQty || isNaN(Number(invQty))) {
      alert('Isi formulir inventaris dengan benar.');
      return;
    }

    const payload = {
      name: invName.trim(),
      code: invCode.trim() || 'INV-' + Math.floor(100 + Math.random() * 900),
      quantity: Number(invQty),
      unit: invUnit,
      condition: invCondition,
      location: invLocation.trim() || 'Masjid',
      purchaseDate: invDate || new Date().toISOString().split('T')[0]
    };

    if (editingInvId) {
      onEditInventory(editingInvId, payload);
    } else {
      onAddInventory(payload);
    }

    resetInvForm();
  };

  const resetInvForm = () => {
    setInvName('');
    setInvCode('');
    setInvQty('');
    setInvUnit('Unit');
    setInvCondition('Baik');
    setInvLocation('');
    setInvDate('');
    setEditingInvId(null);
    setIsInvModalOpen(false);
  };

  const handleStartEditInv = (item: InventoryItem) => {
    setEditingInvId(item.id);
    setInvName(item.name);
    setInvCode(item.code);
    setInvQty(item.quantity.toString());
    setInvUnit(item.unit);
    setInvCondition(item.condition);
    setInvLocation(item.location);
    setInvDate(item.purchaseDate);
    setIsInvModalOpen(true);
  };

  // Submit Activity
  const handleActivitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actTitle.trim() || !actSpeaker.trim() || !actDate || !actTime) {
      alert('Isi formulir kegiatan dengan lengkap.');
      return;
    }

    const payload = {
      title: actTitle.trim(),
      speaker: actSpeaker.trim(),
      date: actDate,
      time: actTime,
      location: actLocation.trim() || 'Ruang Utama Shalat',
      type: actType,
      whatsappNotificationSent: false
    };

    if (editingActId) {
      onEditActivity(editingActId, payload);
    } else {
      onAddActivity(payload);
    }

    resetActForm();
  };

  const resetActForm = () => {
    setActTitle('');
    setActSpeaker('');
    setActDate('');
    setActTime('');
    setActLocation('');
    setActType('Kajian Rutin');
    setEditingActId(null);
    setIsActModalOpen(false);
  };

  const handleStartEditAct = (act: MosqueActivity) => {
    setEditingActId(act.id);
    setActTitle(act.title);
    setActSpeaker(act.speaker);
    setActDate(act.date);
    setActTime(act.time);
    setActLocation(act.location);
    setActType(act.type);
    setIsActModalOpen(true);
  };

  // BROADCAST ACTIVITY VIA WHATSAPP (TO ALL JAMAAH)
  const handleBroadcastActivity = (act: MosqueActivity) => {
    const totalRecipients = jamaahList.length;
    if (totalRecipients === 0) {
      alert('Tidak ada jamaah terdaftar dalam database untuk menerima siaran.');
      return;
    }

    // Build the beautiful WhatsApp broadcast text
    const messageBody = `📢 UNDANGAN KAJIAN/PENGAJIAN BULANAN\nYth. Jamaah Masjid Daarul Falaah,\nHadirlah kajian *${act.title}* bersama *${act.speaker}* pada:\n📅 Tanggal: ${act.date}\n⏰ Waktu: ${act.time}\n📍 Lokasi: ${act.location}\nMari ajak keluarga dan kerabat untuk mempererat tali silaturahmi. Wassalamu'alaikum Wr. Wb.`;

    // Trigger WhatsApp Log simulating broadcast sending
    onTriggerWhatsAppLog(
      `Database Jamaah (${totalRecipients})`, 
      'Broadcast', 
      messageBody, 
      'Jadwal Kajian'
    );

    // Toggle broadcast status on activity item
    onEditActivity(act.id, { whatsappNotificationSent: true });

    alert(`Sukses menyebarkan siaran jadwal kajian otomatis via WhatsApp Gateway kepada ${totalRecipients} nomor jamaah terdaftar!`);
  };

  return (
    <div className="space-y-6">
      
      {/* Visual Tab Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* 1. LEFT SIDE: ASSET INVENTORIES (INVENTARIS BARANG) */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm flex flex-col justify-between min-h-[500px]">
          <div>
            <div className="flex justify-between items-start gap-2 mb-4">
              <div>
                <h3 className="font-bold text-gray-800 text-sm md:text-base flex items-center gap-1.5">
                  <Boxes size={18} className="text-[#002B16]" />
                  <span>Inventaris Fasilitas & Aset Masjid</span>
                </h3>
                <p className="text-[11px] text-gray-400">Pembukuan barang, jumlah fisik, dan audit kelayakan fasilitas</p>
              </div>

              {!isReadOnly && (
                <button
                  onClick={() => {
                    setEditingInvId(null);
                    setIsInvModalOpen(true);
                  }}
                  className="px-2.5 py-1.5 bg-[#002B16] hover:bg-emerald-950 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 transition-colors"
                >
                  <Plus size={12} />
                  <span>Aset Baru</span>
                </button>
              )}
            </div>

            {/* Inventory search */}
            <div className="relative mb-3.5">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Cari nama aset, kode inventaris, lokasi..."
                value={invSearch}
                onChange={(e) => setInvSearch(e.target.value)}
                className="w-full bg-gray-50 text-[11px] rounded-xl pl-8 pr-4 py-1.5 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16] transition-all"
              />
            </div>

            {/* Inventory List Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[11px] border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 font-mono uppercase text-[9px] tracking-wider">
                    <th className="p-2.5 font-semibold">Nama Barang</th>
                    <th className="p-2.5 font-semibold">Kode</th>
                    <th className="p-2.5 font-semibold text-center">Jumlah</th>
                    <th className="p-2.5 font-semibold">Kondisi</th>
                    <th className="p-2.5 text-right">Opsi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredInventory.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-gray-400 font-medium">
                        Aset tidak ditemukan.
                      </td>
                    </tr>
                  ) : (
                    filteredInventory.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50/40 transition-colors">
                        <td className="p-2.5">
                          <div className="font-bold text-gray-800">{item.name}</div>
                          <div className="text-[9px] text-gray-400">Lokasi: {item.location}</div>
                        </td>
                        <td className="p-2.5 font-mono text-gray-500 font-semibold">{item.code}</td>
                        <td className="p-2.5 text-center font-mono font-bold text-gray-700">
                          {item.quantity} {item.unit}
                        </td>
                        <td className="p-2.5">
                          <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-bold ${
                            item.condition === 'Baik' 
                              ? 'bg-emerald-50 text-emerald-700' 
                              : item.condition === 'Rusak Ringan'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}>
                            {item.condition === 'Baik' ? (
                              <CheckCircle size={10} className="text-emerald-500" />
                            ) : (
                              <AlertTriangle size={10} className={item.condition === 'Rusak Berat' ? 'text-rose-500' : 'text-amber-500'} />
                            )}
                            <span>{item.condition}</span>
                          </span>
                        </td>
                        <td className="p-2.5 text-right whitespace-nowrap">
                          {!isReadOnly ? (
                            <div className="flex justify-end gap-1">
                              <button
                                onClick={() => handleStartEditInv(item)}
                                className="p-1 hover:bg-gray-100 text-gray-500 hover:text-gray-800 rounded transition-colors"
                              >
                                <Edit size={11} />
                              </button>
                              <button
                                onClick={() => {
                                  setDeleteConfirmId(item.id);
                                  setDeleteConfirmName(item.name);
                                  setDeleteConfirmType('inventory');
                                }}
                                className="p-1 hover:bg-rose-50 text-rose-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                              >
                                <Trash2 size={11} />
                              </button>
                            </div>
                          ) : (
                            <span className="text-gray-300 font-mono text-[9px]">View Only</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center gap-1.5 text-[9px] text-gray-400 font-mono">
            <Info size={11} className="text-[#002B16]" />
            <span>Audit kelayakan inventaris dilakukan berkala setiap akhir triwulan</span>
          </div>
        </div>

        {/* 2. RIGHT SIDE: MOUSQUE ACTIVITIES (JADWAL KEGIATAN & BROADCAST) */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm flex flex-col justify-between min-h-[500px]">
          <div>
            <div className="flex justify-between items-start gap-2 mb-4">
              <div>
                <h3 className="font-bold text-gray-800 text-sm md:text-base flex items-center gap-1.5">
                  <CalendarDays size={18} className="text-[#002B16]" />
                  <span>Jadwal Agenda Dakwah & Syiar</span>
                </h3>
                <p className="text-[11px] text-gray-400">Jadwal shalat jumat, kajian tafsir, tahfidz anak, dan tabligh akbar</p>
              </div>

              {!isReadOnly && (
                <button
                  onClick={() => {
                    setEditingActId(null);
                    setIsActModalOpen(true);
                  }}
                  className="px-2.5 py-1.5 bg-[#002B16] hover:bg-emerald-950 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 transition-colors"
                >
                  <Plus size={12} />
                  <span>Agenda Baru</span>
                </button>
              )}
            </div>

            {/* Activities search */}
            <div className="relative mb-3.5">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Cari tema kajian, nama ustadz/speaker..."
                value={actSearch}
                onChange={(e) => setActSearch(e.target.value)}
                className="w-full bg-gray-50 text-[11px] rounded-xl pl-8 pr-4 py-1.5 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16] transition-all"
              />
            </div>

            {/* Activity Stream Lists */}
            <div className="space-y-3 max-h-[360px] overflow-y-auto scrollbar-thin">
              {filteredActivities.length === 0 ? (
                <p className="text-center py-8 text-gray-400 font-medium text-xs">Jadwal agenda dakwah kosong.</p>
              ) : (
                filteredActivities.map((act) => (
                  <div key={act.id} className="p-3 bg-gray-50 border border-gray-100 hover:border-gray-200 transition-all rounded-xl relative">
                    <div className="flex justify-between items-start">
                      <span className="text-[8px] px-1.5 py-0.5 rounded bg-emerald-100 text-[#002B16] font-bold font-mono uppercase">
                        {act.type}
                      </span>
                      <span className="text-[10px] font-mono text-gray-500 font-medium">📅 {act.date}</span>
                    </div>

                    <h4 className="font-bold text-gray-800 text-xs mt-2">{act.title}</h4>
                    <p className="text-[10px] text-gray-500 font-semibold mt-0.5">🎤 {act.speaker}</p>
                    
                    <div className="flex items-center justify-between mt-2.5">
                      <span className="text-[10px] text-gray-400 font-mono font-medium">⏰ {act.time} | 📍 {act.location}</span>
                      
                      {/* Controls Row */}
                      <div className="flex items-center gap-1 shrink-0">
                        {/* WhatsApp Broadcast */}
                        <button
                          onClick={() => handleBroadcastActivity(act)}
                          className={`px-2 py-1 rounded text-[9px] font-bold flex items-center gap-1 transition-colors ${
                            act.whatsappNotificationSent
                              ? 'bg-sky-50 text-sky-700 border border-sky-100'
                              : 'bg-[#128C7E] text-white hover:bg-emerald-700'
                          }`}
                          title="Siarkan Undangan WhatsApp DKM"
                        >
                          <MessageSquare size={10} />
                          <span>{act.whatsappNotificationSent ? 'Disiarkan (Resend)' : 'Siarkan WA'}</span>
                        </button>

                        {!isReadOnly && (
                          <>
                            <button
                              onClick={() => handleStartEditAct(act)}
                              className="p-1 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded"
                            >
                              <Edit size={11} />
                            </button>
                            <button
                              onClick={() => {
                                setDeleteConfirmId(act.id);
                                setDeleteConfirmName(act.title);
                                setDeleteConfirmType('activity');
                              }}
                              className="p-1 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                            >
                              <Trash2 size={11} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center gap-1.5 text-[9px] text-[#C48F0E] font-mono font-bold animate-pulse">
            <Sparkles size={11} />
            <span>Pemberitahuan siaran WA didistribusikan real-time ke semua jemaah terdaftar!</span>
          </div>
        </div>

      </div>

      {/* MODAL 1: ADD/EDIT INVENTORY ITEM */}
      {isInvModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-[#002B16] p-4 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Boxes className="text-[#C48F0E]" size={18} />
                <h3 className="font-bold text-sm">{editingInvId ? 'Edit Pembukuan Aset' : 'Audit Inventaris Baru'}</h3>
              </div>
              <button onClick={resetInvForm} className="text-white/80 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleInventorySubmit} className="p-5 space-y-3.5 text-xs">
              {/* Name */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Nama Fasilitas / Aset</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: AC Daikin 2PK"
                  value={invName}
                  onChange={(e) => setInvName(e.target.value)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-1.5 text-xs border border-gray-200 focus:outline-none"
                />
              </div>

              {/* Code */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Kode Barang (Opsional)</label>
                <input
                  type="text"
                  placeholder="Contoh: INV-AC-002"
                  value={invCode}
                  onChange={(e) => setInvCode(e.target.value)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-1.5 text-xs border border-gray-200 focus:outline-none font-mono"
                />
              </div>

              {/* Quantity & Unit */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Jumlah Fisik</label>
                  <input
                    type="number"
                    required
                    placeholder="1"
                    value={invQty}
                    onChange={(e) => setInvQty(e.target.value)}
                    className="w-full bg-gray-50 rounded-xl px-3 py-1.5 text-xs border border-gray-200 focus:outline-none font-mono font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Satuan Ukur</label>
                  <input
                    type="text"
                    placeholder="Unit / Roll / Pcs"
                    value={invUnit}
                    onChange={(e) => setInvUnit(e.target.value)}
                    className="w-full bg-gray-50 rounded-xl px-3 py-1.5 text-xs border border-gray-200 focus:outline-none"
                  />
                </div>
              </div>

              {/* Condition */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Kondisi Kelayakan</label>
                <select
                  value={invCondition}
                  onChange={(e) => setInvCondition(e.target.value as any)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-1.5 text-xs border border-gray-200 focus:outline-none font-semibold"
                >
                  <option value="Baik">Baik (Berfungsi Normal)</option>
                  <option value="Rusak Ringan">Rusak Ringan (Perlu Kalibrasi)</option>
                  <option value="Rusak Berat">Rusak Berat (Tidak Berfungsi)</option>
                </select>
              </div>

              {/* Location */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Lokasi Penyimpanan</label>
                <input
                  type="text"
                  placeholder="Contoh: Ruang Utama Shalat"
                  value={invLocation}
                  onChange={(e) => setInvLocation(e.target.value)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-1.5 text-xs border border-gray-200 focus:outline-none"
                />
              </div>

              {/* Date */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Tanggal Pengadaan / Beli</label>
                <input
                  type="date"
                  value={invDate}
                  onChange={(e) => setInvDate(e.target.value)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-1.5 text-xs border border-gray-200 focus:outline-none font-mono"
                />
              </div>

              {/* Submit */}
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={resetInvForm}
                  className="flex-1 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-1.5 rounded-xl bg-[#002B16] text-white font-bold hover:bg-emerald-950"
                >
                  {editingInvId ? 'Simpan' : 'Tambahkan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD/EDIT ACTIVITY SCHEDULE */}
      {isActModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-[#002B16] p-4 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <CalendarDays className="text-[#C48F0E]" size={18} />
                <h3 className="font-bold text-sm">{editingActId ? 'Edit Jadwal Agenda' : 'Jadwalkan Dakwah Baru'}</h3>
              </div>
              <button onClick={resetActForm} className="text-white/80 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleActivitySubmit} className="p-5 space-y-3.5 text-xs">
              {/* Type */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Kategori Kegiatan</label>
                <select
                  value={actType}
                  onChange={(e) => setActType(e.target.value as any)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-1.5 text-xs border border-gray-200 focus:outline-none font-semibold"
                >
                  <option value="Kajian Rutin">Kajian Rutin</option>
                  <option value="Pengajian Bulanan">Pengajian Bulanan</option>
                  <option value="Shalat Jumat">Shalat Jumat (Khutbah)</option>
                  <option value="TPA/TPQ">TPA/TPQ Kelas Anak</option>
                  <option value="Sosial">Kegiatan Sosial (Santunan/Bansos)</option>
                </select>
              </div>

              {/* Title */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Tema / Judul Kegiatan</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Kajian Tafsir Jalalain Juz 30"
                  value={actTitle}
                  onChange={(e) => setActTitle(e.target.value)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-1.5 text-xs border border-gray-200 focus:outline-none"
                />
              </div>

              {/* Speaker */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Penceramah / Khotib / PJ</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Ustadz Dr. Adi Hidayat, Lc., MA"
                  value={actSpeaker}
                  onChange={(e) => setActSpeaker(e.target.value)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-1.5 text-xs border border-gray-200 focus:outline-none"
                />
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Tanggal</label>
                  <input
                    type="date"
                    required
                    value={actDate}
                    onChange={(e) => setActDate(e.target.value)}
                    className="w-full bg-gray-50 rounded-xl px-3 py-1.5 text-xs border border-gray-200 focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Waktu / Jam</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Ba'da Ashar / 18:30 WIB"
                    value={actTime}
                    onChange={(e) => setActTime(e.target.value)}
                    className="w-full bg-gray-50 rounded-xl px-3 py-1.5 text-xs border border-gray-200 focus:outline-none"
                  />
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Lokasi Agenda</label>
                <input
                  type="text"
                  placeholder="Contoh: Ruang Utama Shalat"
                  value={actLocation}
                  onChange={(e) => setActLocation(e.target.value)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-1.5 text-xs border border-gray-200 focus:outline-none"
                />
              </div>

              {/* Submit */}
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={resetActForm}
                  className="flex-1 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-1.5 rounded-xl bg-[#002B16] text-white font-bold hover:bg-emerald-950"
                >
                  {editingActId ? 'Simpan' : 'Jadwalkan'}
                </button>
              </div>
            </form>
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
                <h3 className="font-bold text-sm">
                  {deleteConfirmType === 'inventory' ? 'Hapus Aset Barang' : 'Batalkan Kegiatan'}
                </h3>
              </div>
              <button onClick={() => { setDeleteConfirmId(null); setDeleteConfirmType(null); }} className="text-white/80 hover:text-white cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs text-gray-600">
              <p className="leading-relaxed">
                Apakah Anda yakin ingin {deleteConfirmType === 'inventory' ? `menghapus aset "${deleteConfirmName}" dari pembukuan` : `membatalkan agenda kegiatan "${deleteConfirmName}"`} secara permanen?
              </p>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => { setDeleteConfirmId(null); setDeleteConfirmType(null); }}
                  className="px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (deleteConfirmType === 'inventory') {
                      onDeleteInventory(deleteConfirmId);
                    } else if (deleteConfirmType === 'activity') {
                      onDeleteActivity(deleteConfirmId);
                    }
                    setDeleteConfirmId(null);
                    setDeleteConfirmType(null);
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
