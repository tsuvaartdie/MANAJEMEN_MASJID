import { useState, useMemo, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  HandHeart, 
  Calendar, 
  Bell, 
  Megaphone,
  ArrowUpRight,
  ArrowDownRight,
  MessageSquare,
  QrCode,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  LineChart,
  Line
} from 'recharts';
import { CashTransaction, Jamaah, MosqueActivity, Announcement, UserRole } from '../types';

interface DashboardTabProps {
  transactions: CashTransaction[];
  jamaahList: Jamaah[];
  activities: MosqueActivity[];
  announcements: Announcement[];
  onOpenQuickDonation: () => void;
  onOpenQuickActivity: () => void;
  onTriggerBroadcast: (activityId: string) => void;
  currentUserRole: UserRole;
  setCurrentTab: (tab: string) => void;
}

export default function DashboardTab({
  transactions,
  jamaahList,
  activities,
  announcements,
  onOpenQuickDonation,
  onOpenQuickActivity,
  onTriggerBroadcast,
  currentUserRole,
  setCurrentTab
}: DashboardTabProps) {

  const [aiSummary, setAiSummary] = useState<string>('');
  const [loadingSummary, setLoadingSummary] = useState<boolean>(false);
  const [summaryError, setSummaryError] = useState<string>('');
  const [chartView, setChartView] = useState<'area' | 'line'>('area');

  // Financial Stats Calculation
  const stats = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    let juneIncome = 0;
    let juneExpense = 0;

    transactions.forEach(t => {
      if (t.type === 'INCOME') {
        totalIncome += t.amount;
        if (t.date.startsWith('2026-06')) {
          juneIncome += t.amount;
        }
      } else {
        totalExpense += t.amount;
        if (t.date.startsWith('2026-06')) {
          juneExpense += t.amount;
        }
      }
    });

    const totalCash = totalIncome - totalExpense;
    const activeJamaahCount = jamaahList.filter(j => j.status === 'Aktif').length;

    return {
      totalCash,
      juneIncome,
      juneExpense,
      totalIncome,
      totalExpense,
      activeJamaahCount
    };
  }, [transactions, jamaahList]);

  const fetchSmartSummary = async () => {
    setLoadingSummary(true);
    setSummaryError('');
    try {
      const response = await fetch('/api/smart-summary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          transactions,
          jamaahCount: stats.activeJamaahCount,
          activitiesCount: activities.length,
          mosqueName: "Daarul Falaah"
        })
      });
      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setAiSummary(data.summary);
    } catch (err: any) {
      console.error('Error fetching smart summary:', err);
      setSummaryError(err.message || 'Gagal terhubung dengan server analisis AI.');
    } finally {
      setLoadingSummary(false);
    }
  };

  useEffect(() => {
    fetchSmartSummary();
  }, []);

  // Formatted Currency Helper
  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(num);
  };

  // Chart Data Preparation (Grouped by Month Jan-Jun 2026)
  const chartData = useMemo(() => {
    const months = [
      { key: '2026-01', name: 'Jan' },
      { key: '2026-02', name: 'Feb' },
      { key: '2026-03', name: 'Mar' },
      { key: '2026-04', name: 'Apr' },
      { key: '2026-05', name: 'Mei' },
      { key: '2026-06', name: 'Jun' }
    ];

    return months.map(m => {
      let income = 0;
      let expense = 0;

      transactions.forEach(t => {
        if (t.date.startsWith(m.key)) {
          if (t.type === 'INCOME') {
            income += t.amount;
          } else {
            expense += t.amount;
          }
        }
      });

      return {
        name: m.name,
        Pemasukan: income,
        Pengeluaran: expense,
        Saldo: income - expense
      };
    });
  }, [transactions]);

  // Get next 3 upcoming activities
  const upcomingActivities = useMemo(() => {
    return [...activities]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 3);
  }, [activities]);

  // Recent 5 transactions
  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 4);
  }, [transactions]);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#002B16] to-[#043d20] rounded-2xl p-6 text-white shadow-lg border border-emerald-900/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold font-sans tracking-tight">Assalamualaikum, Pengurus Masjid</h1>
          <p className="text-xs text-emerald-200 mt-1 max-w-xl">
            Sistem Informasi Manajemen Masjid (SIMAS) Daarul Falaah Jati Padang siap memudahkan pengelolaan administrasi, transparansi keuangan donatur, dan koordinasi syiar dakwah.
          </p>
        </div>
        <div className="flex gap-2.5 shrink-0">
          {(currentUserRole === 'ADMIN' || currentUserRole === 'BENDAHARA' || currentUserRole === 'JAMAAH') && (
            <button 
              onClick={onOpenQuickDonation}
              className="px-4 py-2 bg-[#C48F0E] hover:bg-[#a6790c] active:scale-95 text-[#002B16] font-bold text-xs rounded-xl shadow-lg shadow-black/20 transition-all flex items-center gap-1.5"
            >
              <QrCode size={14} />
              <span>Infak Digital</span>
            </button>
          )}
          {(currentUserRole === 'ADMIN' || currentUserRole === 'PENGURUS') && (
            <button 
              onClick={onOpenQuickActivity}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 active:scale-95 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center gap-1.5"
            >
              <Calendar size={14} />
              <span>Tambah Kegiatan</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Kas */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-semibold text-gray-400">Total Kas Masjid (Kas Utama)</span>
              <h3 className="text-xl md:text-2xl font-bold font-mono text-[#002B16] mt-1.5">
                {formatIDR(stats.totalCash)}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <DollarSign size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs">
            <span className="text-emerald-600 font-semibold flex items-center bg-emerald-50 px-1.5 py-0.5 rounded">
              <ArrowUpRight size={14} />
              <span>Real-time</span>
            </span>
            <span className="text-gray-400">Akumulasi Saldo Aktif</span>
          </div>
        </div>

        {/* Pemasukan Bulan Ini */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-semibold text-gray-400">Pemasukan Bulan Ini (Juni)</span>
              <h3 className="text-xl md:text-2xl font-bold font-mono text-emerald-600 mt-1.5">
                {formatIDR(stats.juneIncome)}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <TrendingUp size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs">
            <span className="text-emerald-600 font-semibold flex items-center">
              Pemasukan Sehat
            </span>
            <span className="text-gray-400">Termasuk infak & sedekah</span>
          </div>
        </div>

        {/* Pengeluaran Bulan Ini */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-semibold text-gray-400">Pengeluaran Bulan Ini (Juni)</span>
              <h3 className="text-xl md:text-2xl font-bold font-mono text-rose-500 mt-1.5">
                {formatIDR(stats.juneExpense)}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <TrendingDown size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs">
            <span className="text-rose-500 font-semibold flex items-center">
              Sesuai Anggaran
            </span>
            <span className="text-gray-400">Operasional & sosial</span>
          </div>
        </div>

        {/* Jamaah Terdaftar */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-semibold text-gray-400">Jamaah Aktif DKM</span>
              <h3 className="text-xl md:text-2xl font-bold font-mono text-[#C48F0E] mt-1.5">
                {stats.activeJamaahCount} <span className="text-xs font-normal text-gray-400">Jiwa</span>
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#C48F0E] flex items-center justify-center">
              <Users size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs">
            <span className="text-amber-600 font-semibold">
              {jamaahList.length} Total Terdaftar
            </span>
            <span className="text-gray-400">Keluarga warga sekitar</span>
          </div>
        </div>
      </div>

      {/* AI Smart Summary Card */}
      <div id="ai-smart-summary-card" className="bg-gradient-to-br from-emerald-50/50 to-amber-50/30 dark:from-emerald-950/10 dark:to-amber-950/5 border border-emerald-100 dark:border-emerald-900/30 rounded-2xl p-5 shadow-sm">
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 rounded-lg animate-pulse">
              <Sparkles size={16} />
            </div>
            <div>
              <h3 className="font-bold text-gray-800 dark:text-gray-100 text-sm md:text-base">Ringkasan Cerdas AI</h3>
              <p className="text-[10px] md:text-xs text-gray-400">Analisis otomatis arus kas & tren donasi DKM</p>
            </div>
          </div>
          <button
            onClick={fetchSmartSummary}
            disabled={loadingSummary}
            className="p-1.5 hover:bg-white/80 dark:hover:bg-gray-800/80 text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-lg transition-all cursor-pointer border border-transparent hover:border-gray-100 dark:hover:border-gray-700 flex items-center gap-1 text-[10px] md:text-xs font-semibold"
            title="Sintesis Ulang"
          >
            <RefreshCw size={12} className={loadingSummary ? "animate-spin text-emerald-600" : ""} />
            <span>{loadingSummary ? "Menganalisis..." : "Sintesis Ulang"}</span>
          </button>
        </div>

        <div className="text-xs md:text-sm text-gray-600 dark:text-gray-300 leading-relaxed font-sans">
          {loadingSummary ? (
            <div className="space-y-2 py-1 animate-pulse">
              <div className="h-3.5 bg-emerald-100/50 dark:bg-emerald-900/10 rounded w-full"></div>
              <div className="h-3.5 bg-emerald-100/30 dark:bg-emerald-900/5 rounded w-5/6"></div>
            </div>
          ) : summaryError ? (
            <div className="flex items-center justify-between bg-rose-50 dark:bg-rose-950/10 border border-rose-100 dark:border-rose-900/20 p-3 rounded-xl text-rose-600 dark:text-rose-400">
              <span>{summaryError}</span>
              <button 
                onClick={fetchSmartSummary}
                className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold text-[10px] transition-all cursor-pointer"
              >
                Coba Lagi
              </button>
            </div>
          ) : (
            <p className="font-medium">
              {aiSummary || "Memuat analisis cerdas pertama kali..."}
            </p>
          )}
        </div>
      </div>

      {/* Main Charts & Side Columns Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cash Flow Analytics Chart (Span 2) */}
        <div id="cash-flow-analytics-card" className="lg:col-span-2 bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between min-h-[380px]">
          <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-2">
              <div>
                <h3 className="font-bold text-gray-800 text-sm md:text-base">
                  {chartView === 'area' ? 'Grafik Arus Kas Bulanan (2026)' : 'Tren Arus Kas & Saldo 6 Bulan Terakhir'}
                </h3>
                <p className="text-xs text-gray-400">
                  {chartView === 'area' 
                    ? 'Perbandingan pemasukan, pengeluaran, dan tren kas berjalan' 
                    : 'Pertumbuhan akumulatif donasi masuk vs biaya operasional bulanan'}
                </p>
              </div>
              <div className="flex bg-gray-100 dark:bg-gray-800/80 p-0.5 rounded-lg border border-gray-200/50 dark:border-gray-700/50 text-[11px] font-semibold select-none self-end sm:self-auto shrink-0">
                <button
                  onClick={() => setChartView('area')}
                  className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                    chartView === 'area' 
                      ? 'bg-white dark:bg-gray-700 text-emerald-800 dark:text-emerald-400 shadow-sm' 
                      : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                  }`}
                >
                  Area (Arus Kas)
                </button>
                <button
                  onClick={() => setChartView('line')}
                  className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                    chartView === 'line' 
                      ? 'bg-white dark:bg-gray-700 text-emerald-800 dark:text-emerald-400 shadow-sm' 
                      : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                  }`}
                >
                  Line (Tren & Saldo)
                </button>
              </div>
            </div>
          </div>

          <div className="w-full h-64 mt-4 text-xs font-mono">
            {chartView === 'area' ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorPemasukan" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorPengeluaran" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="name" stroke="#9ca3af" />
                  <YAxis 
                    stroke="#9ca3af" 
                    tickFormatter={(v) => `Rp ${v/1000000}M`} 
                  />
                  <Tooltip 
                    formatter={(value: any) => [formatIDR(value), '']}
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e5e7eb' }}
                  />
                  <Legend iconType="circle" />
                  <Area type="monotone" dataKey="Pemasukan" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorPemasukan)" />
                  <Area type="monotone" dataKey="Pengeluaran" stroke="#f43f5e" strokeWidth={2} fillOpacity={1} fill="url(#colorPengeluaran)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="name" stroke="#9ca3af" />
                  <YAxis 
                    stroke="#9ca3af" 
                    tickFormatter={(v) => `Rp ${v/1000000}M`} 
                  />
                  <Tooltip 
                    formatter={(value: any) => [formatIDR(value), '']}
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e5e7eb' }}
                  />
                  <Legend iconType="circle" />
                  <Line 
                    type="monotone" 
                    dataKey="Pemasukan" 
                    name="Pemasukan (Donasi)" 
                    stroke="#10b981" 
                    strokeWidth={3} 
                    activeDot={{ r: 6 }} 
                  />
                  <Line 
                    type="monotone" 
                    dataKey="Pengeluaran" 
                    name="Pengeluaran (Operasional)" 
                    stroke="#f43f5e" 
                    strokeWidth={3} 
                    activeDot={{ r: 6 }} 
                  />
                  <Line 
                    type="monotone" 
                    dataKey="Saldo" 
                    name="Saldo Kas Bulanan" 
                    stroke="#C48F0E" 
                    strokeWidth={2} 
                    strokeDasharray="5 5" 
                    activeDot={{ r: 5 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Upcoming Activities Side Panel */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="font-bold text-gray-800 text-sm">Jadwal Kajian Terdekat</h3>
                <p className="text-[11px] text-gray-400">Agenda dakwah DKM</p>
              </div>
              <button 
                onClick={() => setCurrentTab('fasilitas')}
                className="text-xs font-semibold text-[#C48F0E] hover:underline"
              >
                Lihat Semua
              </button>
            </div>

            <div className="space-y-3.5">
              {upcomingActivities.map((act) => (
                <div key={act.id} className="p-3 bg-gray-50 border border-gray-100 rounded-xl relative group hover:border-[#C48F0E]/30 transition-all">
                  <div className="flex justify-between items-start gap-1">
                    <span className="text-[9px] px-1.5 py-0.5 font-bold uppercase rounded bg-emerald-50 text-emerald-800 border border-emerald-100">
                      {act.type}
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono flex items-center gap-0.5">
                      📅 {act.date}
                    </span>
                  </div>
                  <h4 className="font-bold text-gray-800 text-xs mt-1.5 leading-tight">{act.title}</h4>
                  <p className="text-[10px] text-gray-500 font-medium mt-0.5">🎤 {act.speaker}</p>
                  <p className="text-[10px] text-gray-400 mt-1 font-mono">⏰ {act.time}</p>

                  {/* Broadcast WA button if Admin/Pengurus */}
                  {(currentUserRole === 'ADMIN' || currentUserRole === 'PENGURUS') && (
                    <button
                      onClick={() => onTriggerBroadcast(act.id)}
                      className={`mt-2 w-full py-1 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 border transition-colors ${
                        act.whatsappNotificationSent
                          ? 'bg-sky-50 text-sky-700 border-sky-200'
                          : 'bg-[#128C7E] hover:bg-emerald-700 text-white border-transparent shadow-sm'
                      }`}
                    >
                      <MessageSquare size={10} />
                      <span>{act.whatsappNotificationSent ? 'Kirim Ulang Notifikasi' : 'Kirim Siaran WhatsApp'}</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-gray-100">
            <span className="text-[9px] text-gray-400 block text-center font-mono uppercase">
              • INTEGRASI WHATSAPP GATEWAY AKTIF •
            </span>
          </div>
        </div>
      </div>

      {/* Announcements & Recent Transactions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bulletins / Announcements */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm lg:col-span-1 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="font-bold text-gray-800 text-sm flex items-center gap-1.5">
                  <Megaphone size={16} className="text-[#C48F0E]" />
                  <span>Mading Masjid & Syiar</span>
                </h3>
                <p className="text-[11px] text-gray-400">Pengumuman penting untuk jamaah</p>
              </div>
            </div>

            <div className="space-y-3.5">
              {announcements.slice(0, 2).map((ann) => (
                <div key={ann.id} className="p-3.5 rounded-xl border border-gray-100 hover:border-gray-200 transition-colors bg-gradient-to-br from-white to-gray-50/50">
                  <div className="flex items-center justify-between">
                    <span className={`text-[8px] font-bold uppercase px-1.5 py-0.5 rounded border ${
                      ann.priority === 'Mendesak' 
                        ? 'bg-rose-50 text-rose-700 border-rose-200' 
                        : ann.priority === 'Penting'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-blue-50 text-blue-700 border-blue-200'
                    }`}>
                      {ann.priority}
                    </span>
                    <span className="text-[10px] text-gray-400 font-mono">{ann.date}</span>
                  </div>
                  <h4 className="font-bold text-gray-800 text-xs mt-2">{ann.title}</h4>
                  <p className="text-[10px] text-gray-500 leading-relaxed mt-1 line-clamp-3">
                    {ann.content}
                  </p>
                  <span className="text-[9px] text-gray-400 block mt-2 font-medium">Oleh: {ann.publisher}</span>
                </div>
              ))}
            </div>
          </div>
          
          <button 
            onClick={() => setCurrentTab('pengumuman')}
            className="w-full mt-4 text-center py-2 bg-gray-50 hover:bg-gray-100 rounded-xl text-xs text-gray-600 hover:text-gray-800 font-medium transition-colors"
          >
            Lihat Semua Pengumuman
          </button>
        </div>

        {/* Recent Transactions List (Span 2) */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm lg:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="font-bold text-gray-800 text-sm">Histori Kas Terbaru</h3>
              <p className="text-[11px] text-gray-400">4 mutasi keuangan terakhir</p>
            </div>
            <button 
              onClick={() => setCurrentTab('keuangan')}
              className="text-xs font-semibold text-[#C48F0E] hover:underline"
            >
              Mutasi Lengkap
            </button>
          </div>

          <div className="space-y-2.5">
            {recentTransactions.map((tx) => (
              <div 
                key={tx.id} 
                className="flex items-center justify-between p-3 rounded-xl border border-gray-50 hover:bg-gray-50/50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* Status Indicator */}
                  <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center ${
                    tx.type === 'INCOME' 
                      ? 'bg-emerald-50 text-emerald-600' 
                      : 'bg-rose-50 text-rose-500'
                  }`}>
                    {tx.type === 'INCOME' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-gray-800 text-xs truncate max-w-[150px] sm:max-w-xs">{tx.description}</span>
                      <span className="text-[8px] px-1.5 py-0.5 rounded-full border bg-gray-50 text-gray-500 font-mono">
                        {tx.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 text-[10px] text-gray-400 font-mono">
                      <span>{tx.date}</span>
                      <span>•</span>
                      <span>Oleh: {tx.pic}</span>
                      <span>•</span>
                      <span className="bg-slate-50 text-slate-600 px-1 rounded text-[9px]">{tx.paymentMethod}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className={`font-mono text-xs font-bold ${
                    tx.type === 'INCOME' ? 'text-emerald-600' : 'text-rose-500'
                  }`}>
                    {tx.type === 'INCOME' ? '+' : '-'}{formatIDR(tx.amount)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
