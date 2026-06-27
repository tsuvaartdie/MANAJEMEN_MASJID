import { useState } from 'react';
import { WhatsAppLog } from '../types';
import { MessageSquare, CheckCheck, Send, BellOff, RefreshCw, X, ShieldAlert } from 'lucide-react';

interface WhatsAppLogPanelProps {
  logs: WhatsAppLog[];
  onClearLogs: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function WhatsAppLogPanel({ logs, onClearLogs, isOpen, onClose }: WhatsAppLogPanelProps) {
  const [filter, setFilter] = useState<string>('ALL');

  const filteredLogs = logs
    .filter(log => filter === 'ALL' || log.type === filter)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SENT': return 'text-sky-500';
      case 'FAILED': return 'text-rose-500';
      default: return 'text-amber-500';
    }
  };

  const getBadgeStyle = (type: string) => {
    switch (type) {
      case 'Donasi Baru': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Jadwal Kajian': return 'bg-violet-50 text-violet-700 border-violet-200';
      case 'Pengingat Kas': return 'bg-amber-50 text-amber-700 border-amber-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  return (
    <div 
      className={`fixed top-0 bottom-0 right-0 z-50 w-96 bg-gray-50 shadow-2xl border-l border-gray-200 flex flex-col justify-between transform transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      {/* Header */}
      <div className="bg-[#075E54] text-white p-4 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-emerald-800 flex items-center justify-center border border-emerald-500">
              <MessageSquare size={18} className="text-white" />
            </div>
            <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-400 border-2 border-[#075E54] rounded-full"></span>
          </div>
          <div>
            <h3 className="font-semibold text-sm leading-tight">Simulasi WhatsApp Gateway</h3>
            <span className="text-[10px] text-emerald-200 font-mono">STATUS: SIMULATOR ONLINE</span>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-emerald-800 transition-colors text-white/80 hover:text-white"
        >
          <X size={18} />
        </button>
      </div>

      {/* Warning Alert Banner */}
      <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 flex items-start gap-2 text-xs text-amber-800 font-sans">
        <ShieldAlert size={16} className="text-amber-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold">Mode Simulator Aktif:</span> Pesan otomatis terkirim secara simulatif di tray ini untuk mempermudah audit pesan DKM.
        </div>
      </div>

      {/* Filters */}
      <div className="px-3 py-2 bg-white border-b border-gray-200 flex gap-1.5 overflow-x-auto scrollbar-none">
        {['ALL', 'Donasi Baru', 'Jadwal Kajian', 'Pengingat Kas'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              filter === f 
                ? 'bg-[#128C7E] text-white' 
                : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
            }`}
          >
            {f === 'ALL' ? 'Semua Pesan' : f}
          </button>
        ))}
      </div>

      {/* Message Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#ECE5DD] scrollbar-thin">
        {filteredLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6">
            <div className="w-16 h-16 rounded-full bg-white/60 flex items-center justify-center text-gray-400 mb-3 shadow-sm">
              <BellOff size={24} />
            </div>
            <p className="text-xs font-semibold text-gray-500">Belum ada notifikasi keluar</p>
            <p className="text-[10px] text-gray-400 max-w-[200px] mt-1">
              Cobalah melakukan donasi digital atau memicu notifikasi jadwal kegiatan.
            </p>
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div key={log.id} className="flex flex-col gap-1 max-w-[90%] ml-auto">
              {/* Recipient Meta */}
              <div className="flex items-center justify-between px-1">
                <span className="text-[10px] font-semibold text-gray-600 truncate max-w-[150px]">
                  📲 ke: {log.recipient} ({log.recipientPhone})
                </span>
                <span className="text-[9px] font-mono text-gray-500">
                  {new Date(log.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              {/* Message Bubble */}
              <div className="bg-[#DCF8C6] rounded-2xl rounded-tr-none px-3.5 py-2 shadow-sm text-xs text-gray-800 border-l-4 border-emerald-500 relative">
                {/* Category Badge Inside Bubble */}
                <span className={`inline-block border px-1.5 py-0.5 rounded text-[8px] font-semibold uppercase mb-1.5 ${getBadgeStyle(log.type)}`}>
                  {log.type}
                </span>
                
                {/* Message Body */}
                <p className="whitespace-pre-line leading-relaxed font-sans">{log.message}</p>
                
                {/* Double Tick Status */}
                <div className="flex justify-end items-center gap-1 mt-1 text-[9px] text-gray-500 font-mono">
                  <span>Terkirim</span>
                  <CheckCheck size={12} className={getStatusColor(log.status)} />
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer Controls */}
      <div className="p-3 bg-white border-t border-gray-200 flex items-center justify-between gap-2.5">
        <button
          onClick={onClearLogs}
          disabled={logs.length === 0}
          className="text-xs font-medium text-rose-600 hover:text-rose-700 disabled:text-gray-400 flex items-center gap-1 px-2.5 py-1.5 rounded hover:bg-rose-50 transition-colors"
        >
          <RefreshCw size={13} />
          <span>Reset Log</span>
        </button>
        <span className="text-[10px] text-gray-400 font-mono">
          Total: {logs.length} Notifikasi
        </span>
      </div>
    </div>
  );
}
