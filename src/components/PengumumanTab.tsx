import React, { useState, useMemo } from 'react';
import { Megaphone, Plus, Trash2, Calendar, User, FileText, AlertCircle, X } from 'lucide-react';
import { Announcement, UserRole } from '../types';

interface PengumumanTabProps {
  announcements: Announcement[];
  onAddAnnouncement: (ann: Omit<Announcement, 'id'>) => void;
  onDeleteAnnouncement: (id: string) => void;
  currentUserRole: UserRole;
}

export default function PengumumanTab({
  announcements,
  onAddAnnouncement,
  onDeleteAnnouncement,
  currentUserRole
}: PengumumanTabProps) {

  const isReadOnly = currentUserRole !== 'ADMIN' && currentUserRole !== 'PENGURUS';

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState<'Biasa' | 'Penting' | 'Mendesak'>('Biasa');
  const [publisher, setPublisher] = useState('Ustadz Sholehuddin');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      alert('Isi judul dan isi pengumuman.');
      return;
    }

    onAddAnnouncement({
      title: title.trim(),
      content: content.trim(),
      date: new Date().toISOString().split('T')[0],
      priority,
      publisher
    });

    // Reset
    setTitle('');
    setContent('');
    setPriority('Biasa');
    setIsModalOpen(false);
  };

  const getPriorityColors = (p: string) => {
    switch (p) {
      case 'Mendesak':
        return {
          bg: 'bg-rose-50 border-rose-200',
          badge: 'bg-rose-100 text-rose-800 border-rose-200',
          text: 'text-rose-950',
          bullet: 'bg-rose-500'
        };
      case 'Penting':
        return {
          bg: 'bg-amber-50 border-amber-200',
          badge: 'bg-amber-100 text-amber-800 border-amber-200',
          text: 'text-amber-950',
          bullet: 'bg-amber-500'
        };
      default:
        return {
          bg: 'bg-blue-50 border-blue-200',
          badge: 'bg-blue-100 text-blue-800 border-blue-200',
          text: 'text-blue-950',
          bullet: 'bg-blue-500'
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Megaphone className="text-[#002B16]" />
            <span>Mading & Pengumuman Digital Masjid</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Publikasi maklumat ibadah, kegiatan DKM, syiar qurban, serta laporan penyaluran zakat terkini.
          </p>
        </div>

        {!isReadOnly && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-3.5 py-2 bg-[#002B16] hover:bg-emerald-950 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <Plus size={14} />
            <span>Buat Pengumuman</span>
          </button>
        )}
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {announcements.map((ann) => {
          const colors = getPriorityColors(ann.priority);
          return (
            <div 
              key={ann.id} 
              className={`p-5 rounded-2xl border ${colors.bg} shadow-sm flex flex-col justify-between hover:scale-[1.01] transition-transform duration-200`}
            >
              <div>
                <div className="flex justify-between items-center mb-3">
                  <span className={`text-[8px] font-bold uppercase tracking-wider border px-2 py-0.5 rounded-full ${colors.badge}`}>
                    {ann.priority}
                  </span>
                  <span className="text-[10px] text-gray-400 font-mono font-bold flex items-center gap-1">
                    <Calendar size={12} />
                    <span>{ann.date}</span>
                  </span>
                </div>

                <h3 className={`font-bold text-sm leading-snug ${colors.text}`}>{ann.title}</h3>
                <p className="text-xs text-gray-600 mt-2.5 whitespace-pre-line leading-relaxed font-sans font-medium">
                  {ann.content}
                </p>
              </div>

              <div className="mt-5 pt-3.5 border-t border-gray-200/50 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[10px] text-gray-500 font-medium">
                  <User size={12} className="text-gray-400" />
                  <span>DKM: {ann.publisher}</span>
                </div>

                {!isReadOnly && (
                  <button
                    onClick={() => {
                      setDeleteConfirmId(ann.id);
                    }}
                    className="p-1.5 hover:bg-rose-100 text-rose-500 rounded-lg transition-colors cursor-pointer"
                    title="Hapus Maklumat"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-[#002B16] p-4 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Megaphone className="text-[#C48F0E]" size={18} />
                <h3 className="font-bold text-sm">Terbitkan Pengumuman Baru</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-white/80 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
              {/* Title */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Judul Maklumat</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Penerimaan Hewan Kurban 1447H"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-2 text-xs border border-gray-200 focus:outline-none"
                />
              </div>

              {/* Priority */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Skala Prioritas</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-2 text-xs border border-gray-200 focus:outline-none font-semibold"
                >
                  <option value="Biasa">Biasa (Informasi Umum)</option>
                  <option value="Penting">Penting (Wajib Diketahui)</option>
                  <option value="Mendesak">Mendesak (Urgensi Tinggi / Qurban / Ramadhan)</option>
                </select>
              </div>

              {/* Content */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Isi Pesan Maklumat</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Ketik isi pengumuman untuk jamaah secara detail..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-2 text-xs border border-gray-200 focus:outline-none"
                />
              </div>

              {/* Publisher */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Petugas Penerbit (DKM)</label>
                <input
                  type="text"
                  value={publisher}
                  onChange={(e) => setPublisher(e.target.value)}
                  className="w-full bg-gray-100 text-gray-500 rounded-xl px-3 py-2 text-xs border border-gray-200 focus:outline-none font-semibold"
                />
              </div>

              {/* Submit */}
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-1.5 rounded-xl bg-gray-100 text-gray-600 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-1.5 rounded-xl bg-[#002B16] text-white font-bold hover:bg-emerald-950"
                >
                  Terbitkan Maklumat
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
                <h3 className="font-bold text-sm">Hapus Pengumuman</h3>
              </div>
              <button onClick={() => setDeleteConfirmId(null)} className="text-white/80 hover:text-white cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs text-gray-600">
              <p className="leading-relaxed">
                Apakah Anda yakin ingin menghapus maklumat pengumuman ini dari papan informasi digital secara permanen?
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
                    onDeleteAnnouncement(deleteConfirmId);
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
    </div>
  );
}
