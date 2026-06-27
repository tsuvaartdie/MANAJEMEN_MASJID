import React, { useState, useMemo } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { 
  Wallet, 
  Plus, 
  Download, 
  Printer, 
  TrendingUp, 
  TrendingDown, 
  Filter, 
  Search, 
  FileSpreadsheet, 
  FileText,
  CalendarDays,
  X,
  UserCheck,
  CheckCircle,
  HelpCircle,
  QrCode,
  Copy,
  Tag,
  FileImage,
  Paperclip,
  AlertTriangle,
  Zap,
  CreditCard
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  Legend
} from 'recharts';
import { CashTransaction, CashCategory, CashFlowType, UserRole } from '../types';

interface KeuanganTabProps {
  transactions: CashTransaction[];
  onAddTransaction: (tx: Omit<CashTransaction, 'id'>) => void;
  onUpdateTransaction?: (id: string, updated: Partial<CashTransaction>) => void;
  currentUserRole: UserRole;
  lowBalanceThreshold?: number;
}

export default function KeuanganTab({
  transactions,
  onAddTransaction,
  onUpdateTransaction,
  currentUserRole,
  lowBalanceThreshold
}: KeuanganTabProps) {

  const isReadOnly = currentUserRole === 'JAMAAH';

  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [filterMonth, setFilterMonth] = useState<string>('ALL');
  const [filterTag, setFilterTag] = useState<string>('ALL');
  const [filterStartDate, setFilterStartDate] = useState<string>('');
  const [filterEndDate, setFilterEndDate] = useState<string>('');

  // New Transaction form modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formType, setFormType] = useState<CashFlowType>('INCOME');
  const [formCategory, setFormCategory] = useState<CashCategory>('Infak Umum');
  const [formAmount, setFormAmount] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPic, setFormPic] = useState('H. Budi Setiawan');
  const [formSource, setFormSource] = useState('');
  const [formMethod, setFormMethod] = useState<'Tunai' | 'Transfer Bank' | 'E-Wallet' | 'QRIS'>('Tunai');
  const [formTags, setFormTags] = useState<string[]>([]);
  const [customTagInput, setCustomTagInput] = useState('');
  const [formIsRecurring, setFormIsRecurring] = useState(false);
  const [formRecurrenceFrequency, setFormRecurrenceFrequency] = useState<'weekly' | 'monthly'>('monthly');
  const [formReceiptUrl, setFormReceiptUrl] = useState('');
  const [formIsReconciled, setFormIsReconciled] = useState(false);

  // Receipt Preview state
  const [previewReceiptTx, setPreviewReceiptTx] = useState<CashTransaction | null>(null);

  // Printable Report Modal
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportType, setReportType] = useState<'BULANAN' | 'TAHUNAN'>('BULANAN');
  const [reportMonth, setReportMonth] = useState('06'); // June default

  // Budget forecasting state
  const [forecastMonths, setForecastMonths] = useState<number>(3);

  // Selected fiscal quarter for tag-based reporting (1 = Q1, 2 = Q2, 3 = Q3, 4 = Q4)
  const [selectedQuarter, setSelectedQuarter] = useState<1 | 2 | 3 | 4>(() => {
    const month = new Date().getMonth(); // 0-11
    const quarter = Math.floor(month / 3) + 1;
    return (quarter >= 1 && quarter <= 4) ? (quarter as 1 | 2 | 3 | 4) : 2;
  });

  // Dynamic QR Code tracking state
  const [selectedTransactionForQR, setSelectedTransactionForQR] = useState<CashTransaction | null>(null);
  const [copied, setCopied] = useState(false);

  // Quick Pay Simulation states
  const [selectedTransactionForQuickPay, setSelectedTransactionForQuickPay] = useState<CashTransaction | null>(null);
  const [quickPayStep, setQuickPayStep] = useState<'SCAN' | 'PAYING' | 'SUCCESS'>('SCAN');
  const [quickPayName, setQuickPayName] = useState('Hamba Allah');
  const [quickPayAmount, setQuickPayAmount] = useState<number>(0);
  const [quickPaySuccessTxId, setQuickPaySuccessTxId] = useState<string>('');

  // Handle simulated payment process
  React.useEffect(() => {
    if (quickPayStep === 'PAYING' && selectedTransactionForQuickPay) {
      const timer = setTimeout(() => {
        const simId = 'TX-' + Math.floor(100000 + Math.random() * 900000);
        
        onAddTransaction({
          type: 'INCOME',
          category: selectedTransactionForQuickPay.category,
          amount: quickPayAmount,
          description: `Infak Cepat via QRIS Quick Pay (${selectedTransactionForQuickPay.category})`,
          pic: 'Sistem QRIS Otomatis',
          sourceOrDestination: quickPayName || 'Donatur Hamba Allah',
          paymentMethod: 'QRIS',
          date: new Date().toISOString().split('T')[0],
          tags: ['Simulasi_QuickPay', 'Digital_QRIS'],
          isReconciled: true
        });

        setQuickPaySuccessTxId(simId);
        setQuickPayStep('SUCCESS');
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [quickPayStep, selectedTransactionForQuickPay, quickPayAmount, quickPayName, onAddTransaction]);

  const categories: CashCategory[] = [
    'Infak Umum', 'Infak Jumat', 'Sedekah', 'Zakat Fitrah', 'Zakat Maal', 
    'Operasional', 'Pembangunan', 'Sosial & Santunan', 'Lain-lain'
  ];

  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(num);
  };

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const matchesSearch = t.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            t.sourceOrDestination.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            t.pic.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            (t.tags && t.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())));
      const matchesType = filterType === 'ALL' || t.type === filterType;
      const matchesCategory = filterCategory === 'ALL' || t.category === filterCategory;
      const matchesMonth = filterMonth === 'ALL' || t.date.startsWith(`2026-${filterMonth}`);
      const matchesTag = filterTag === 'ALL' || (t.tags && t.tags.includes(filterTag));

      let matchesDateRange = true;
      if (filterStartDate) {
        matchesDateRange = matchesDateRange && (t.date >= filterStartDate);
      }
      if (filterEndDate) {
        matchesDateRange = matchesDateRange && (t.date <= filterEndDate);
      }

      return matchesSearch && matchesType && matchesCategory && matchesMonth && matchesTag && matchesDateRange;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, searchTerm, filterType, filterCategory, filterMonth, filterTag, filterStartDate, filterEndDate]);

  // Extract all unique project tags dynamically
  const allTags = useMemo(() => {
    const tagsSet = new Set<string>();
    transactions.forEach(t => {
      if (t.tags) {
        t.tags.forEach(tag => tagsSet.add(tag));
      }
    });
    // Add default project tags so they are always available as options
    tagsSet.add('Renovasi');
    tagsSet.add('Santunan Yatim');
    tagsSet.add('Pembangunan');
    tagsSet.add('Operasional');
    return Array.from(tagsSet);
  }, [transactions]);

  // Financial statistics from filtered set
  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    filteredTransactions.forEach(t => {
      if (t.type === 'INCOME') income += t.amount;
      else expense += t.amount;
    });
    return {
      income,
      expense,
      balance: income - expense
    };
  }, [filteredTransactions]);

  const overallTotalBalance = useMemo(() => {
    let income = 0;
    let expense = 0;
    transactions.forEach(t => {
      if (t.type === 'INCOME') income += t.amount;
      else expense += t.amount;
    });
    return income - expense;
  }, [transactions]);

  const threshold = lowBalanceThreshold !== undefined ? lowBalanceThreshold : 5000000;
  const isLowBalance = overallTotalBalance < threshold;

  // Budget forecasting calculations based on recurring cash transactions
  const forecastData = useMemo(() => {
    const recurringTxs = transactions.filter(t => t.isRecurring);
    let monthlyRecurringIncome = 0;
    let monthlyRecurringExpense = 0;

    recurringTxs.forEach(t => {
      const multiplier = t.recurrenceFrequency === 'weekly' ? 4 : 1;
      const monthlyValue = t.amount * multiplier;
      if (t.type === 'INCOME') {
        monthlyRecurringIncome += monthlyValue;
      } else {
        monthlyRecurringExpense += monthlyValue;
      }
    });

    const totalProjectedIncome = monthlyRecurringIncome * forecastMonths;
    const totalProjectedExpense = monthlyRecurringExpense * forecastMonths;
    const netProjectedBalance = totalProjectedIncome - totalProjectedExpense;

    return {
      recurringTxs,
      monthlyRecurringIncome,
      monthlyRecurringExpense,
      totalProjectedIncome,
      totalProjectedExpense,
      netProjectedBalance
    };
  }, [transactions, forecastMonths]);

  // Category chart data preparation
  const categoryChartData = useMemo(() => {
    const dataMap: Record<CashCategory, { income: number; expense: number }> = {} as any;
    categories.forEach(cat => {
      dataMap[cat] = { income: 0, expense: 0 };
    });

    transactions.forEach(t => {
      if (t.type === 'INCOME') {
        dataMap[t.category].income += t.amount;
      } else {
        dataMap[t.category].expense += t.amount;
      }
    });

    return Object.keys(dataMap).map(key => ({
      name: key,
      Pemasukan: dataMap[key as CashCategory].income,
      Pengeluaran: dataMap[key as CashCategory].expense,
    })).filter(item => item.Pemasukan > 0 || item.Pengeluaran > 0);
  }, [transactions]);

  // Tag-based chart data over the selected fiscal quarter of 2026, or custom date-range if active
  const tagChartData = useMemo(() => {
    const quarterMonths = {
      1: ['01', '02', '03'],
      2: ['04', '05', '06'],
      3: ['07', '08', '09'],
      4: ['10', '11', '12']
    }[selectedQuarter] || ['04', '05', '06'];

    const dataMap: Record<string, { income: number; expense: number }> = {};

    // Initialize with known project tags
    allTags.forEach(tag => {
      dataMap[tag] = { income: 0, expense: 0 };
    });

    transactions.forEach(t => {
      let isWithinTimeframe = false;
      if (filterStartDate || filterEndDate) {
        const afterStart = !filterStartDate || t.date >= filterStartDate;
        const beforeEnd = !filterEndDate || t.date <= filterEndDate;
        isWithinTimeframe = afterStart && beforeEnd;
      } else {
        const parts = t.date.split('-');
        const txYear = parts[0];
        const txMonth = parts[1];
        isWithinTimeframe = txYear === '2026' && quarterMonths.includes(txMonth);
      }

      if (isWithinTimeframe) {
        if (t.tags && t.tags.length > 0) {
          t.tags.forEach(tag => {
            if (!dataMap[tag]) {
              dataMap[tag] = { income: 0, expense: 0 };
            }
            if (t.type === 'INCOME') {
              dataMap[tag].income += t.amount;
            } else {
              dataMap[tag].expense += t.amount;
            }
          });
        }
      }
    });

    return Object.keys(dataMap).map(tag => ({
      name: tag,
      Pemasukan: dataMap[tag].income,
      Pengeluaran: dataMap[tag].expense,
    })).filter(item => item.Pemasukan > 0 || item.Pengeluaran > 0);
  }, [transactions, selectedQuarter, allTags, filterStartDate, filterEndDate]);

  // Donation streams (INCOME transactions) breakdown for the Pie Chart
  const PIE_COLORS = [
    '#10b981', // emerald-500
    '#0ea5e9', // sky-500
    '#f59e0b', // amber-500
    '#a855f7', // purple-500
    '#ec4899', // pink-500
    '#3b82f6', // blue-500
    '#6366f1', // indigo-500
    '#14b8a6', // teal-500
    '#f43f5e', // rose-500
  ];

  const donationPieData = useMemo(() => {
    const dataMap: Record<string, number> = {};
    transactions.forEach(t => {
      if (t.type === 'INCOME') {
        const cat = t.category;
        dataMap[cat] = (dataMap[cat] || 0) + t.amount;
      }
    });

    return Object.entries(dataMap)
      .map(([name, value]) => ({ name, value }))
      .filter(item => item.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  const totalDonationValue = useMemo(() => {
    return donationPieData.reduce((sum, item) => sum + item.value, 0);
  }, [donationPieData]);

  // Annual Transparency Grid Data (12 months summary of 2026)
  const annualReportData = useMemo(() => {
    const monthNames = [
      { num: '01', name: 'Januari' },
      { num: '02', name: 'Februari' },
      { num: '03', name: 'Maret' },
      { num: '04', name: 'April' },
      { num: '05', name: 'Mei' },
      { num: '06', name: 'Juni' },
      { num: '07', name: 'Juli' },
      { num: '08', name: 'Agustus' },
      { num: '09', name: 'September' },
      { num: '10', name: 'Oktober' },
      { num: '11', name: 'November' },
      { num: '12', name: 'Desember' }
    ];

    let runningBalance = 0;

    return monthNames.map(m => {
      let income = 0;
      let expense = 0;
      
      transactions.forEach(t => {
        if (t.date.startsWith(`2026-${m.num}`)) {
          if (t.type === 'INCOME') income += t.amount;
          else expense += t.amount;
        }
      });

      const net = income - expense;
      runningBalance += net;

      return {
        ...m,
        income,
        expense,
        net,
        balance: runningBalance
      };
    });
  }, [transactions]);

  // Handle Form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formAmount || isNaN(Number(formAmount))) {
      alert('Mohon masukkan nominal yang valid.');
      return;
    }
    onAddTransaction({
      date: new Date().toISOString().split('T')[0],
      type: formType,
      category: formCategory,
      amount: Number(formAmount),
      description: formDescription,
      pic: formPic,
      sourceOrDestination: formSource || (formType === 'INCOME' ? 'Hamba Allah' : 'Pihak Ketiga'),
      paymentMethod: formMethod,
      tags: formTags,
      isRecurring: formIsRecurring,
      recurrenceFrequency: formIsRecurring ? formRecurrenceFrequency : undefined,
      receiptUrl: formReceiptUrl || undefined,
      isReconciled: formIsReconciled
    });

    // Reset and close
    setFormAmount('');
    setFormDescription('');
    setFormSource('');
    setFormTags([]);
    setCustomTagInput('');
    setFormIsRecurring(false);
    setFormRecurrenceFrequency('monthly');
    setFormReceiptUrl('');
    setFormIsReconciled(false);
    setIsModalOpen(false);
  };

  // Excel / CSV Simulation Export
  const handleExportCSV = () => {
    const headers = ["ID", "Tanggal", "Tipe", "Kategori", "Nominal", "Keterangan", "Penanggung Jawab", "Donatur/Penerima", "Metode Pembayaran", "Proyek / Tag", "Rutin / Berulang", "Frekuensi Rutin", "Rekonsiliasi Bank"];
    const rows = filteredTransactions.map(t => [
      t.id,
      t.date,
      t.type === 'INCOME' ? 'Pemasukan' : 'Pengeluaran',
      t.category,
      t.amount.toString(),
      `"${t.description.replace(/"/g, '""')}"`,
      `"${t.pic.replace(/"/g, '""')}"`,
      `"${t.sourceOrDestination.replace(/"/g, '""')}"`,
      t.paymentMethod,
      `"${(t.tags || []).join('; ')}"`,
      t.isRecurring ? 'Ya' : 'Tidak',
      t.isRecurring ? (t.recurrenceFrequency === 'weekly' ? 'Mingguan' : 'Bulanan') : '-',
      t.isReconciled ? 'Terverifikasi (Verified)' : 'Belum Verifikasi'
    ]);

    const csvContent = "\ufeff" + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.setAttribute("href", url);
    const dateStr = new Date().toISOString().split('T')[0];
    link.setAttribute("download", `Laporan_Kas_Daarul_Falaah_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // PDF Export using jsPDF and jspdf-autotable
  const handleDownloadPDF = () => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    // Draw Kop Surat (Letterhead Banner)
    doc.setFillColor(0, 43, 22); // Deep green brand color #002B16
    doc.rect(10, 10, 190, 3, 'F');
    
    // Title of Kop Surat
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(0, 43, 22);
    doc.text("DEWAN KEMAKMURAN MASJID (DKM)", 105, 20, { align: "center" });
    doc.setFontSize(18);
    doc.text("MASJID DAARUL FALAAH", 105, 27, { align: "center" });
    
    // Address
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text("Jl. Jati Padang Raya No. 42, Kel. Jati Padang, Kec. Pasar Minggu, Jakarta Selatan", 105, 32, { align: "center" });
    doc.text("Telp: 021-78901234 | Email: sekretariat@daarulfalaah.or.id", 105, 36, { align: "center" });
    
    // Thin separator line
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.5);
    doc.line(10, 40, 200, 40);
    
    // Document Title
    const isBulanan = reportType === 'BULANAN';
    const monthName = {
      '01': 'Januari', '02': 'Februari', '03': 'Maret', '04': 'April', '05': 'Mei', '06': 'Juni',
      '07': 'Juli', '08': 'Agustus', '09': 'September', '10': 'Oktober', '11': 'November', '12': 'Desember'
    }[reportMonth] || 'Juni';
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(50, 50, 50);
    const titleText = isBulanan 
      ? `LAPORAN PERTANGGUNGJAWABAN KEUANGAN BULANAN - ${monthName.toUpperCase()} 2026`
      : `LAPORAN PERTANGGUNGJAWABAN KEUANGAN TAHUNAN - TAHUN 2026`;
    doc.text(titleText, 105, 48, { align: "center" });
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    const docNum = isBulanan 
      ? `Nomor Dokumen: DKM/LPJ-KEU/2026/${reportMonth}`
      : `Nomor Dokumen: DKM/LPJ-KEU/2026/YTD`;
    doc.text(docNum, 105, 52, { align: "center" });
    
    // Intro paragraphs
    doc.setFontSize(8);
    doc.setTextColor(50, 50, 50);
    const introText1 = "Bismillahirrohmanirrohim. Segala puji bagi Allah SWT Tuhan semesta alam, yang telah melimpahkan rahmat, taufik, serta hidayah-Nya kepada kita semua. Sholawat serta salam semoga senantiasa tercurahkan kepada junjungan nabi besar Muhammad SAW beserta keluarga, sahabat, dan para pengikutnya.";
    const introText2 = "Bersama dokumen administrasi resmi ini, Dewan Kemakmuran Masjid (DKM) Daarul Falaah Jati Padang menyampaikan laporan arus kas masuk dan keluar secara terbuka dan akurat sebagai bentuk pertanggungjawaban amanah umat:";
    
    const splitIntro1 = doc.splitTextToSize(introText1, 190);
    doc.text(splitIntro1, 10, 59);
    doc.text(introText2, 10, 68);
    
    // Financial Recap Boxes
    // Box 1: Total Penerimaan
    doc.setFillColor(245, 247, 245);
    doc.roundedRect(10, 73, 58, 15, 2, 2, 'F');
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(100, 100, 100);
    doc.text("TOTAL PENERIMAAN", 12, 77);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(16, 124, 65); // Green
    doc.text(formatIDR(reportTotals.income), 12, 83);
    
    // Box 2: Total Pengeluaran
    doc.setFillColor(245, 247, 245);
    doc.roundedRect(76, 73, 58, 15, 2, 2, 'F');
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(100, 100, 100);
    doc.text("TOTAL PENGELUARAN", 78, 77);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(220, 53, 69); // Red
    doc.text(formatIDR(reportTotals.expense), 78, 83);
    
    // Box 3: Surplus/Defisit
    doc.setFillColor(245, 247, 245);
    doc.roundedRect(142, 73, 58, 15, 2, 2, 'F');
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(100, 100, 100);
    doc.text("SURPLUS/DEFISIT KAS", 144, 77);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(50, 50, 50);
    doc.text(formatIDR(reportTotals.balance), 144, 83);
    
    // Table Header section
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(0, 43, 22);
    doc.text("BUKU MUTASI TRANSAKSI", 10, 94);
    
    // AutoTable
    const tableBody = reportTotals.items.map(it => [
      it.date,
      `${it.description}\nDari/Ke: ${it.sourceOrDestination}`,
      it.category,
      it.type === 'EXPENSE' ? formatIDR(it.amount) : '-',
      it.type === 'INCOME' ? formatIDR(it.amount) : '-',
      it.isReconciled ? 'Terverifikasi' : 'Belum Verif'
    ]);
    
    autoTable(doc, {
      startY: 96,
      head: [['Tanggal', 'Uraian / Deskripsi', 'Kategori', 'Debit (Keluar)', 'Kredit (Masuk)', 'Status']],
      body: tableBody,
      theme: 'grid',
      headStyles: {
        fillColor: [0, 43, 22],
        textColor: [255, 255, 255],
        fontSize: 8,
        fontStyle: 'bold',
        halign: 'left'
      },
      columnStyles: {
        0: { cellWidth: 20 },
        1: { cellWidth: 62 },
        2: { cellWidth: 28 },
        3: { halign: 'right', cellWidth: 28 },
        4: { halign: 'right', cellWidth: 28 },
        5: { halign: 'center', cellWidth: 24 }
      },
      styles: {
        fontSize: 7.5,
        cellPadding: 2,
        lineColor: [220, 220, 220]
      },
      alternateRowStyles: {
        fillColor: [250, 252, 250]
      },
      margin: { left: 10, right: 10 },
      didDrawPage: (data) => {
        // Footer on each page if multiple pages
        doc.setFont("helvetica", "italic");
        doc.setFontSize(7);
        doc.setTextColor(150, 150, 150);
        doc.text("SIMAS (Sistem Informasi Manajemen Masjid) - Dokumen Otomatis", 10, 287);
        doc.text(`Halaman ${data.pageNumber}`, 190, 287, { align: "right" });
      }
    });
    
    // Signature section below table
    let finalY = (doc as any).lastAutoTable.finalY + 10;
    
    // If not enough space, create a new page
    if (finalY > 230) {
      doc.addPage();
      finalY = 20;
    }
    
    doc.line(10, finalY, 200, finalY);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    
    // Left Sign
    doc.text("Disetujui oleh,", 40, finalY + 8, { align: "center" });
    doc.setFont("helvetica", "bold");
    doc.setTextColor(50, 50, 50);
    doc.text("Ketua DKM Masjid Daarul Falaah", 40, finalY + 12, { align: "center" });
    doc.text("H. Ahmad Fauzi", 40, finalY + 30, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(150, 150, 150);
    doc.text("NIP. DKM-770021", 40, finalY + 34, { align: "center" });
    
    // Right Sign
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text("Dilaporkan oleh,", 160, finalY + 8, { align: "center" });
    doc.setFont("helvetica", "bold");
    doc.setTextColor(50, 50, 50);
    doc.text("Bendahara Keuangan Masjid", 160, finalY + 12, { align: "center" });
    doc.text("H. Budi Setiawan", 160, finalY + 30, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(150, 150, 150);
    doc.text("NIP. DKM-770022", 160, finalY + 34, { align: "center" });
    
    // Closing Stamp
    doc.setFont("helvetica", "italic");
    doc.setFontSize(7.5);
    doc.setTextColor(120, 120, 120);
    doc.text("\"Jazakumullah khairaan katsiraan lii jami'il muhsinin wal donatur. Semoga menjadi amal jariyah penolong di akhirat kelak.\"", 105, finalY + 45, { align: "center" });
    
    // Save document
    const fileSuffix = isBulanan ? `Bulan_${reportMonth}` : 'Tahunan_2026';
    doc.save(`Laporan_Keuangan_Daarul_Falaah_${fileSuffix}.pdf`);
  };

  // Filter totals for official print
  const reportTotals = useMemo(() => {
    let income = 0;
    let expense = 0;
    const items = transactions.filter(t => {
      if (reportType === 'BULANAN') {
        return t.date.startsWith(`2026-${reportMonth}`);
      }
      return t.date.startsWith('2026'); // All 2026 for annual
    });

    items.forEach(t => {
      if (t.type === 'INCOME') income += t.amount;
      else expense += t.amount;
    });

    return {
      items,
      income,
      expense,
      balance: income - expense
    };
  }, [transactions, reportType, reportMonth]);

  return (
    <div className="space-y-6">
      {/* Tab Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Wallet className="text-[#002B16]" />
            <span>Manajemen Sistem Keuangan Masjid</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Transparansi buku kas utama, visualisasi distribusi anggaran, dan ekspor dokumen laporan resmi.
          </p>
        </div>

        {/* Top Control Buttons */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setIsReportModalOpen(true)}
            className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Printer size={14} />
            <span>Pratinjau Laporan</span>
          </button>

          <button
            onClick={handleDownloadPDF}
            className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 border border-amber-600 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
          >
            <Download size={14} />
            <span>Unduh Laporan PDF</span>
          </button>
          
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-[#002B16] hover:bg-emerald-950 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FileSpreadsheet size={14} />
            <span>Ekspor Excel/CSV</span>
          </button>

          {!isReadOnly && (
            <button
              onClick={() => {
                setFormType('INCOME');
                setIsModalOpen(true);
              }}
              className="px-3.5 py-2 bg-[#C48F0E] hover:bg-[#b0800c] text-[#002B16] rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md shadow-[#C48F0E]/10"
            >
              <Plus size={14} />
              <span>Catat Kas Baru</span>
            </button>
          )}
        </div>
      </div>

      {isLowBalance && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 md:p-5 flex flex-col sm:flex-row gap-3.5 items-start animate-in fade-in slide-in-from-top-4 duration-200 shadow-xs">
          <div className="p-2.5 bg-rose-100 rounded-xl text-rose-700 shrink-0 mt-0.5">
            <AlertTriangle size={20} className="stroke-[2.5]" />
          </div>
          <div className="space-y-1 text-left flex-1">
            <h3 className="font-bold text-rose-900 text-sm flex items-center gap-2">
              <span>Peringatan Saldo Kas Operasional Rendah (Low Operational Balance)</span>
              <span className="text-[9px] px-2 py-0.5 bg-rose-200 text-rose-800 rounded-md font-extrabold font-mono uppercase tracking-wide">
                WARNING
              </span>
            </h3>
            <p className="text-xs text-rose-700 leading-relaxed">
              Saldo kas operasional utama saat ini sebesar <strong className="font-mono font-bold text-rose-900">{formatIDR(overallTotalBalance)}</strong>, yang telah turun di bawah batas aman minimum yang ditetapkan oleh DKM, yaitu <strong className="font-mono font-semibold">{formatIDR(threshold)}</strong>.
            </p>
            <p className="text-[11px] text-rose-600 font-medium">
              Mohon evaluasi pengeluaran non-prioritas atau rencanakan ikhtiar penggalangan dana infak/sedekah tambahan untuk menjaga kelancaran kemakmuran masjid.
            </p>
          </div>
        </div>
      )}

      {/* Filter and Ledger Stats Card */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
        {/* Ledger quick stats under filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-gray-50 border border-gray-100">
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-400 font-mono uppercase tracking-wider">Pemasukan Terfilter</span>
            <span className="text-sm font-bold font-mono text-emerald-600 mt-0.5">{formatIDR(totals.income)}</span>
          </div>
          <div className="flex flex-col border-t sm:border-t-0 sm:border-l border-gray-200 pt-2 sm:pt-0 sm:pl-4">
            <span className="text-[10px] text-gray-400 font-mono uppercase tracking-wider">Pengeluaran Terfilter</span>
            <span className="text-sm font-bold font-mono text-rose-500 mt-0.5">{formatIDR(totals.expense)}</span>
          </div>
          <div className="flex flex-col border-t sm:border-t-0 sm:border-l border-gray-200 pt-2 sm:pt-0 sm:pl-4">
            <span className="text-[10px] text-gray-400 font-mono uppercase tracking-wider">Sisa Saldo Kas Terfilter</span>
            <span className={`text-sm font-bold font-mono mt-0.5 ${totals.balance >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
              {formatIDR(totals.balance)}
            </span>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Cari keterangan, PJ, donatur..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-50 hover:bg-gray-100 focus:bg-white text-xs rounded-xl pl-9 pr-4 py-2 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16] transition-all"
            />
          </div>

          {/* Type Filter */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-gray-50 hover:bg-gray-100 text-xs rounded-xl px-3 py-2 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16] font-medium"
          >
            <option value="ALL">Semua Aliran Kas</option>
            <option value="INCOME">🟢 Pemasukan (Kredit)</option>
            <option value="EXPENSE">🔴 Pengeluaran (Debit)</option>
          </select>

          {/* Category Filter */}
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="bg-gray-50 hover:bg-gray-100 text-xs rounded-xl px-3 py-2 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16] font-medium"
          >
            <option value="ALL">Semua Kategori</option>
            {categories.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* Month Filter */}
          <select
            value={filterMonth}
            onChange={(e) => {
              setFilterMonth(e.target.value);
              if (e.target.value !== 'ALL') {
                setFilterStartDate('');
                setFilterEndDate('');
              }
            }}
            className="bg-gray-50 hover:bg-gray-100 text-xs rounded-xl px-3 py-2 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16] font-medium"
          >
            <option value="ALL">Semua Bulan (2026)</option>
            <option value="01">Januari</option>
            <option value="02">Februari</option>
            <option value="03">Maret</option>
            <option value="04">April</option>
            <option value="05">Mei</option>
            <option value="06">Juni</option>
          </select>

          {/* Date-Range Picker Filter */}
          <div className="flex flex-wrap items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5 hover:border-gray-300 transition-colors">
            <div className="flex items-center gap-1.5 text-gray-500">
              <CalendarDays size={13} className="text-[#002B16]" />
              <span className="text-[10px] font-bold text-gray-400 font-mono uppercase tracking-wider">Rentang:</span>
            </div>
            <div className="flex items-center gap-1">
              <input
                type="date"
                value={filterStartDate}
                onChange={(e) => {
                  setFilterStartDate(e.target.value);
                  if (e.target.value) {
                    setFilterMonth('ALL');
                  }
                }}
                className="bg-transparent border-none text-[11px] font-semibold text-gray-700 focus:outline-none p-0 w-[105px] font-mono cursor-pointer"
                placeholder="Mulai"
              />
              <span className="text-[10px] font-bold text-gray-400 font-mono">s/d</span>
              <input
                type="date"
                value={filterEndDate}
                onChange={(e) => {
                  setFilterEndDate(e.target.value);
                  if (e.target.value) {
                    setFilterMonth('ALL');
                  }
                }}
                className="bg-transparent border-none text-[11px] font-semibold text-gray-700 focus:outline-none p-0 w-[105px] font-mono cursor-pointer"
                placeholder="Akhir"
              />
            </div>
            {(filterStartDate || filterEndDate) && (
              <button
                type="button"
                onClick={() => {
                  setFilterStartDate('');
                  setFilterEndDate('');
                }}
                className="text-gray-400 hover:text-rose-600 transition-colors p-0.5"
                title="Hapus filter tanggal"
              >
                <X size={12} className="stroke-[3]" />
              </button>
            )}
          </div>

          {/* Project Tag Filter */}
          <select
            value={filterTag}
            onChange={(e) => setFilterTag(e.target.value)}
            className="bg-gray-50 hover:bg-gray-100 text-xs rounded-xl px-3 py-2 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16] font-medium"
          >
            <option value="ALL">Semua Proyek/Tag</option>
            {allTags.map(tag => (
              <option key={tag} value={tag}>🏷️ {tag}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Analytics Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ledger Table (Span 2) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col justify-between">
          <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-gray-800 text-sm">Buku Jurnal Kas Masjid</h3>
              <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 rounded-full text-[10px] font-mono font-bold">
                {filteredTransactions.length} Mutasi
              </span>
            </div>
            
            <button
              onClick={handleExportCSV}
              className="px-3 py-1.5 bg-[#002B16]/5 hover:bg-[#002B16]/10 text-[#002B16] rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border border-[#002B16]/10"
              title="Ekspor Riwayat Transaksi Terfilter ke File CSV"
            >
              <FileSpreadsheet size={13} className="text-[#C48F0E]" />
              <span>Ekspor Riwayat CSV</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 font-mono uppercase text-[10px]">
                  <th className="p-3.5 font-semibold">Tanggal</th>
                  <th className="p-3.5 font-semibold">Uraian / Keterangan</th>
                  <th className="p-3.5 font-semibold">Kategori</th>
                  <th className="p-3.5 font-semibold">Metode</th>
                  <th className="p-3.5 font-semibold text-right">Nominal</th>
                  <th className="p-3.5 font-semibold text-center">Aksi QR & Quick Pay</th>
                  <th className="p-3.5 font-semibold text-center">Bukti</th>
                  <th className="p-3.5 font-semibold text-center">Rekonsiliasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-gray-400 font-medium">
                      Buku kas kosong atau tidak ada mutasi yang cocok dengan filter.
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-3.5 font-mono text-gray-500 whitespace-nowrap">{tx.date}</td>
                      <td className="p-3.5">
                        <div className="font-bold text-gray-800">{tx.description}</div>
                        <div className="text-[10px] text-gray-400 mt-0.5 flex gap-1 items-center flex-wrap">
                          <span className="font-semibold text-gray-500">{tx.sourceOrDestination}</span>
                          <span>•</span>
                          <span>PJ: {tx.pic}</span>
                          {tx.isRecurring && (
                            <>
                              <span>•</span>
                              <span className="px-1 py-0.2 bg-emerald-50 text-emerald-800 border border-emerald-200 text-[8px] font-extrabold uppercase rounded font-mono flex items-center gap-0.5">
                                🔁 {tx.recurrenceFrequency === 'weekly' ? 'Mingguan' : 'Bulanan'}
                              </span>
                            </>
                          )}
                        </div>
                        {tx.tags && tx.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {tx.tags.map(tag => (
                              <span 
                                key={tag} 
                                className="px-1.5 py-0.5 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-[9px] font-bold rounded-md transition-all flex items-center gap-0.5"
                              >
                                <Tag size={8} className="text-amber-600" />
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="p-3.5">
                        <span className="inline-block border px-1.5 py-0.5 rounded-full bg-gray-50 text-gray-600 font-mono text-[9px] font-semibold uppercase">
                          {tx.category}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <span className="text-gray-500 font-medium">{tx.paymentMethod}</span>
                      </td>
                      <td className={`p-3.5 text-right font-mono font-bold whitespace-nowrap ${
                        tx.type === 'INCOME' ? 'text-emerald-600' : 'text-rose-500'
                      }`}>
                        {tx.type === 'INCOME' ? '+' : '-'}{formatIDR(tx.amount)}
                      </td>
                      <td className="p-3.5 text-center">
                        <div className="flex items-center justify-center gap-1.5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedTransactionForQR(tx);
                              setCopied(false);
                            }}
                            title="Tampilkan QR Pelacakan Digital"
                            className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-lg border border-emerald-100 hover:border-emerald-200 flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
                          >
                            <QrCode size={11} />
                            <span>Lacak</span>
                          </button>
                          
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedTransactionForQuickPay(tx);
                              setQuickPayStep('SCAN');
                              setQuickPayName('Donatur Hamba Allah');
                              setQuickPayAmount(tx.amount);
                              setQuickPaySuccessTxId('');
                            }}
                            title="Simulasikan pembayaran cepat (Quick Pay) via QR"
                            className="px-2 py-1 bg-amber-50 hover:bg-amber-150 text-amber-900 text-[10px] font-bold rounded-lg border border-amber-200 hover:border-amber-300 flex items-center justify-center gap-1 transition-all cursor-pointer shadow-xs"
                          >
                            <Zap size={11} className="text-amber-600" />
                            <span>Quick Pay</span>
                          </button>
                        </div>
                      </td>
                      <td className="p-3.5 text-center">
                        {tx.receiptUrl ? (
                          <button
                            type="button"
                            onClick={() => setPreviewReceiptTx(tx)}
                            title="Lihat Bukti Foto/Scan Transaksi"
                            className="px-2 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 text-[10px] font-bold rounded-lg border border-amber-200 hover:border-amber-300 flex items-center justify-center gap-1 transition-all cursor-pointer mx-auto shadow-sm"
                          >
                            <FileImage size={11} className="text-amber-700 stroke-[2.5]" />
                            <span>Lihat</span>
                          </button>
                        ) : (
                          !isReadOnly ? (
                            <button
                              type="button"
                              onClick={() => {
                                const url = prompt(`Tautkan URL bukti untuk transaksi "${tx.description}":`, tx.receiptUrl || '');
                                if (url !== null && onUpdateTransaction) {
                                  onUpdateTransaction(tx.id, { receiptUrl: url || undefined });
                                }
                              }}
                              title="Tautkan Gambar Bukti"
                              className="px-1.5 py-1 text-[9px] font-semibold text-gray-400 hover:text-[#002B16] hover:bg-gray-100 rounded border border-gray-200 flex items-center justify-center gap-0.5 transition-all cursor-pointer mx-auto"
                            >
                              <Paperclip size={10} className="stroke-[2.5]" />
                              <span>Tautkan</span>
                            </button>
                          ) : (
                            <span className="text-gray-300 font-mono">-</span>
                          )
                        )}
                      </td>
                      <td className="p-3.5 text-center whitespace-nowrap">
                        {isReadOnly ? (
                          tx.isReconciled ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-100 text-[10px] font-bold">
                              <CheckCircle size={10} className="text-emerald-600 stroke-[3]" />
                              <span>Verified</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-gray-50 text-gray-400 border border-gray-100 text-[10px] font-medium font-mono">
                              -
                            </span>
                          )
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              if (onUpdateTransaction) {
                                onUpdateTransaction(tx.id, { isReconciled: !tx.isReconciled });
                              }
                            }}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[10px] font-bold border transition-all cursor-pointer shadow-xs ${
                              tx.isReconciled
                                ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                                : 'bg-white hover:bg-gray-50 text-gray-400 border-gray-200 hover:text-gray-600'
                            }`}
                            title={tx.isReconciled ? "Batalkan rekonsiliasi bank" : "Verifikasi dengan mutasi bank"}
                          >
                            <input
                              type="checkbox"
                              checked={tx.isReconciled || false}
                              onChange={() => {}} // Handled by button's onClick
                              className="h-3 w-3 rounded text-emerald-600 border-gray-300 focus:ring-emerald-500 cursor-pointer pointer-events-none"
                            />
                            <span>{tx.isReconciled ? 'Verified' : 'Verify'}</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Side Columns for Charts */}
        <div className="flex flex-col gap-6">
          {/* Visual Category Allocation Chart */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm flex flex-col justify-between min-h-[350px]">
            <div>
              <h3 className="font-bold text-gray-800 text-sm">Alokasi Anggaran & Kategori</h3>
              <p className="text-[11px] text-gray-400">Total donasi masuk & keluar berdasarkan pengelompokan syariat</p>
            </div>

            <div className="w-full h-64 mt-4 text-[10px] font-mono">
              {categoryChartData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-center p-4 text-gray-400">
                  Data visualisasi kategori kosong.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={categoryChartData}
                    layout="vertical"
                    margin={{ top: 5, right: 10, left: 15, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="2 2" horizontal={false} stroke="#f3f4f6" />
                    <XAxis type="number" stroke="#9ca3af" tickFormatter={(v) => `${v/1000000}jt`} />
                    <YAxis type="category" dataKey="name" stroke="#9ca3af" width={80} />
                    <Tooltip 
                      formatter={(value: any) => [formatIDR(value), '']}
                      contentStyle={{ fontSize: '10px', borderRadius: '8px' }}
                    />
                    <Bar dataKey="Pemasukan" fill="#10b981" radius={[0, 4, 4, 0]} />
                    <Bar dataKey="Pengeluaran" fill="#f43f5e" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Donation Sources Breakdown Pie Chart */}
          <div id="donation-sources-pie-chart" className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm flex flex-col justify-between min-h-[350px]">
            <div>
              <h3 className="font-bold text-gray-800 text-sm">Proporsi Aliran Donasi</h3>
              <p className="text-[11px] text-gray-400">Persentase sumber pemasukan dana umat berdasarkan jenis donasi</p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 mt-4">
              <div className="w-full sm:w-1/2 h-44 text-[10px] font-mono relative flex items-center justify-center">
                {donationPieData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-center p-4 text-gray-400">
                    Belum ada data pemasukan donasi.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={donationPieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={65}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {donationPieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value: any) => [formatIDR(value), '']}
                        contentStyle={{ fontSize: '10px', borderRadius: '8px' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
                {/* Center total cash value indicator inside the donut ring */}
                {donationPieData.length > 0 && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[8px] uppercase tracking-wider text-gray-400 font-bold">Total Donasi</span>
                    <span className="text-[10px] md:text-xs font-bold text-emerald-800 font-mono">
                      {formatIDR(totalDonationValue)}
                    </span>
                  </div>
                )}
              </div>

              {/* Legend with percentages */}
              <div className="w-full sm:w-1/2 flex flex-col gap-2 max-h-44 overflow-y-auto pr-1">
                {donationPieData.length === 0 ? (
                  <span className="text-xs text-gray-400 italic">Tidak ada kategori</span>
                ) : (
                  donationPieData.slice(0, 6).map((item, index) => {
                    const percentage = totalDonationValue > 0 
                      ? ((item.value / totalDonationValue) * 100).toFixed(1) 
                      : '0.0';
                    return (
                      <div key={item.name} className="flex items-start justify-between text-[10px] border-b border-gray-50 pb-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span 
                            className="w-2 h-2 rounded-full shrink-0" 
                            style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}
                          />
                          <span className="text-gray-600 truncate font-semibold">{item.name}</span>
                        </div>
                        <div className="text-right shrink-0 font-mono text-gray-500 flex flex-col">
                          <span className="font-bold text-gray-700">{percentage}%</span>
                          <span>{formatIDR(item.value)}</span>
                        </div>
                      </div>
                    );
                  })
                )}
                {donationPieData.length > 6 && (
                  <div className="text-[9px] text-gray-400 italic text-center mt-1">
                    + {donationPieData.length - 6} kategori lainnya
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Project Tag Financial Breakdown (Fiscal Quarter Chart) */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm flex flex-col justify-between min-h-[380px]">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Tag size={16} className="text-[#C48F0E]" />
                  <h3 className="font-bold text-gray-800 text-sm">Anggaran per Proyek</h3>
                </div>
                <span className="text-[9px] font-bold px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-100 rounded-full font-mono uppercase">
                  {filterStartDate || filterEndDate ? 'Rentang Kustom' : `Fiskal 2026`}
                </span>
              </div>
              <p className="text-[11px] text-gray-400 mt-0.5">
                {filterStartDate || filterEndDate 
                  ? `Mutasi dana kas berdasarkan tag alokasi proyek khusus dalam rentang filter`
                  : `Mutasi dana kas berdasarkan tag alokasi proyek khusus per kuartal`
                }
              </p>
            </div>

            {/* Quarter Selector Tab Bar / Date Range Notice */}
            <div className="mt-3.5 space-y-2">
              {filterStartDate || filterEndDate ? (
                <div className="flex items-center justify-between bg-emerald-50/50 border border-emerald-100 rounded-xl p-2.5">
                  <div className="flex flex-col">
                    <span className="text-[8px] font-extrabold text-emerald-800 font-mono uppercase tracking-wider">Rentang Tanggal Aktif:</span>
                    <span className="text-[10px] font-bold text-gray-700 font-mono mt-0.5">
                      {filterStartDate || 'Awal'} s/d {filterEndDate || 'Akhir'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFilterStartDate('');
                      setFilterEndDate('');
                    }}
                    className="text-[9px] font-bold text-rose-600 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 px-2.5 py-1 rounded-lg border border-rose-200 transition-colors"
                  >
                    Reset Filter
                  </button>
                </div>
              ) : (
                <div className="flex bg-gray-50 p-1 rounded-xl border border-gray-100">
                  {([1, 2, 3, 4] as const).map((q) => {
                    const range = {
                      1: 'Jan - Mar',
                      2: 'Apr - Jun',
                      3: 'Jul - Sep',
                      4: 'Okt - Des'
                    }[q];
                    return (
                      <button
                        key={q}
                        type="button"
                        onClick={() => setSelectedQuarter(q)}
                        className={`flex-1 text-center py-1.5 rounded-lg text-[10px] font-bold transition-all flex flex-col items-center justify-center ${
                          selectedQuarter === q
                            ? 'bg-[#002B16] text-white shadow-sm'
                            : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100/50'
                        }`}
                      >
                        <span>Q{q}</span>
                        <span className={`text-[8px] font-normal ${selectedQuarter === q ? 'text-emerald-200' : 'text-gray-400'}`}>
                          {range}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="w-full h-52 mt-4 text-[10px] font-mono">
              {tagChartData.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 bg-gray-50/50 rounded-xl border border-dashed border-gray-100 text-gray-400 gap-1.5">
                  <Tag size={20} className="text-gray-300" />
                  <span className="text-xs font-semibold text-gray-500">Tidak ada data proyek</span>
                  <span className="text-[10px] text-gray-400 max-w-[180px]">
                    {filterStartDate || filterEndDate 
                      ? `Belum ada mutasi ter-tag untuk rentang ${filterStartDate || 'Awal'} s/d ${filterEndDate || 'Akhir'}.`
                      : `Belum ada mutasi ter-tag untuk Kuartal ${selectedQuarter} (2026).`
                    }
                  </span>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={tagChartData}
                    margin={{ top: 10, right: 10, left: -10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="2 2" vertical={false} stroke="#f3f4f6" />
                    <XAxis dataKey="name" stroke="#9ca3af" tickLine={false} />
                    <YAxis stroke="#9ca3af" tickFormatter={(v) => `${v/1000}rb`} tickLine={false} />
                    <Tooltip 
                      formatter={(value: any) => [formatIDR(value), '']}
                      contentStyle={{ fontSize: '10px', borderRadius: '8px' }}
                    />
                    <Legend 
                      verticalAlign="top" 
                      height={32} 
                      iconSize={8}
                      wrapperStyle={{ fontSize: '9px', fontWeight: 'bold' }}
                    />
                    <Bar name="Pemasukan" dataKey="Pemasukan" fill="#10b981" radius={[3, 3, 0, 0]} />
                    <Bar name="Pengeluaran" dataKey="Pengeluaran" fill="#f43f5e" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* List breakdown of tags to show high reporting granularity */}
            {tagChartData.length > 0 && (
              <div className="mt-4 space-y-1.5 border-t border-gray-100 pt-3">
                <span className="text-[8px] font-extrabold font-mono text-gray-400 uppercase tracking-wider block">
                  {filterStartDate || filterEndDate 
                    ? 'Detail Proyek (Rentang Terpilih)'
                    : `Detail Proyek Kuartal ${selectedQuarter}`
                  }
                </span>
                <div className="max-h-[120px] overflow-y-auto space-y-1 pr-1">
                  {tagChartData.map(item => {
                    const balance = item.Pemasukan - item.Pengeluaran;
                    return (
                      <div key={item.name} className="flex justify-between items-center text-[10px] bg-gray-50/70 p-2 rounded-lg border border-gray-100/50">
                        <div className="flex items-center gap-1">
                          <span className="font-bold text-gray-700">{item.name}</span>
                        </div>
                        <div className="text-right flex flex-col font-mono text-[9px]">
                          <div className="flex gap-2 justify-end text-gray-500">
                            <span className="text-emerald-600 font-semibold">In: {formatIDR(item.Pemasukan)}</span>
                            <span className="text-rose-500 font-semibold">Out: {formatIDR(item.Pengeluaran)}</span>
                          </div>
                          <span className={`font-extrabold ${balance >= 0 ? 'text-[#002B16]' : 'text-rose-700'}`}>
                            Net: {balance >= 0 ? '+' : ''}{formatIDR(balance)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Budget Forecasting Card */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm flex flex-col gap-4">
            <div>
              <div className="flex items-center gap-1.5">
                <TrendingUp size={16} className="text-emerald-700" />
                <h3 className="font-bold text-gray-800 text-sm">Proyeksi Kas & Anggaran</h3>
              </div>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Simulasi estimasi saldo kas berdasarkan donasi & pengeluaran rutin terdaftar
              </p>
            </div>

            {/* Selector for Forecasting Horizon */}
            <div className="flex items-center justify-between bg-gray-50 p-2 rounded-xl border border-gray-100">
              <span className="text-[10px] font-bold text-gray-500 font-mono uppercase">Periode Proyeksi:</span>
              <select
                value={forecastMonths}
                onChange={(e) => setForecastMonths(Number(e.target.value))}
                className="bg-white text-xs font-semibold rounded-lg px-2 py-1 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16] text-gray-700"
              >
                <option value={1}>1 Bulan Depan</option>
                <option value={3}>3 Bulan Depan</option>
                <option value={6}>6 Bulan Depan</option>
                <option value={12}>1 Tahun Depan</option>
              </select>
            </div>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl border border-gray-100 bg-emerald-50/20">
                <span className="text-[8px] font-bold font-mono text-emerald-800 uppercase block tracking-wider">Pemasukan Rutin</span>
                <span className="text-xs font-bold font-mono text-emerald-700 block mt-1">
                  {formatIDR(forecastData.monthlyRecurringIncome)}
                </span>
                <span className="text-[8px] text-gray-400 font-mono block">/ bulan</span>
              </div>
              <div className="p-3 rounded-xl border border-gray-100 bg-rose-50/20">
                <span className="text-[8px] font-bold font-mono text-rose-800 uppercase block tracking-wider">Pengeluaran Rutin</span>
                <span className="text-xs font-bold font-mono text-rose-600 block mt-1">
                  {formatIDR(forecastData.monthlyRecurringExpense)}
                </span>
                <span className="text-[8px] text-gray-400 font-mono block">/ bulan</span>
              </div>
            </div>

            {/* Cumulative Forecast Result */}
            <div className={`p-3.5 rounded-xl border ${
              forecastData.netProjectedBalance >= 0 
                ? 'bg-[#002B16]/5 border-emerald-100 text-[#002B16]' 
                : 'bg-rose-50 border-rose-100 text-rose-950'
            }`}>
              <div className="flex justify-between items-center">
                <div>
                  <span className="text-[9px] uppercase font-bold text-gray-400 block tracking-wide">
                    Estimasi Arus Bersih ({forecastMonths} Bln)
                  </span>
                  <span className="text-sm font-black font-mono block mt-0.5">
                    {forecastData.netProjectedBalance >= 0 ? '+' : ''}
                    {formatIDR(forecastData.netProjectedBalance)}
                  </span>
                </div>
                <div className={`p-1.5 rounded-lg ${
                  forecastData.netProjectedBalance >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                }`}>
                  {forecastData.netProjectedBalance >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                </div>
              </div>
              <div className="text-[9px] text-gray-500 mt-2 leading-relaxed font-medium">
                {forecastData.netProjectedBalance >= 0 
                  ? `✓ Diproyeksikan surplus sebesar ${formatIDR(forecastData.netProjectedBalance)} dalam ${forecastMonths} bulan ke depan dari anggaran rutin.`
                  : `⚠️ Diproyeksikan defisit sebesar ${formatIDR(Math.abs(forecastData.netProjectedBalance))} dalam ${forecastMonths} bulan ke depan. Disarankan meningkatkan penggalangan dana.`
                }
              </div>
            </div>

            {/* List of active recurring transaction allocations */}
            <div className="space-y-2 mt-1">
              <span className="text-[9px] font-bold font-mono text-gray-400 uppercase tracking-wider block">
                Daftar Alokasi Kas Rutin ({forecastData.recurringTxs.length})
              </span>

              {forecastData.recurringTxs.length === 0 ? (
                <div className="text-center py-4 border border-dashed border-gray-200 rounded-xl text-xs text-gray-400">
                  Belum ada transaksi rutin tercatat.
                </div>
              ) : (
                <div className="max-h-[160px] overflow-y-auto pr-1 space-y-1.5">
                  {forecastData.recurringTxs.map(t => {
                    const monthMultiplier = t.recurrenceFrequency === 'weekly' ? 4 : 1;
                    return (
                      <div key={t.id} className="p-2 bg-gray-50 hover:bg-gray-100/80 border border-gray-100 rounded-lg flex justify-between items-center text-[10px] transition-colors">
                        <div className="min-w-0 flex-1 pr-2">
                          <div className="font-bold text-gray-700 truncate">{t.description}</div>
                          <div className="text-[8px] text-gray-400 flex items-center gap-1 mt-0.5 font-mono">
                            <span className="px-1 py-0.2 bg-gray-200 rounded text-gray-600 font-semibold uppercase">{t.recurrenceFrequency === 'weekly' ? 'Mingguan' : 'Bulanan'}</span>
                            <span>•</span>
                            <span className="truncate">{t.category}</span>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className={`font-bold font-mono ${t.type === 'INCOME' ? 'text-emerald-600' : 'text-rose-500'}`}>
                            {t.type === 'INCOME' ? '+' : '-'}{formatIDR(t.amount)}
                          </div>
                          <div className="text-[8px] text-gray-400 font-mono">
                            ~ {formatIDR(t.amount * monthMultiplier)}/bln
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Annual Transparency & Audit Section */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <div className="mb-4">
          <h3 className="font-bold text-gray-800 text-sm">Transparansi Laporan Tahunan (2026)</h3>
          <p className="text-xs text-gray-400">Rekapitulasi tertulis buku kas bulanan sepanjang tahun berjalan sebagai pertanggungjawaban kepada jamaah & donatur.</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-emerald-950 text-white font-mono uppercase text-[9px] tracking-wider">
                <th className="p-3 rounded-l-xl">Bulan (2026)</th>
                <th className="p-3 text-right">Total Penerimaan Infak/Donasi</th>
                <th className="p-3 text-right">Total Penyaluran/Pengeluaran</th>
                <th className="p-3 text-right">Surplus / Defisit Bulanan</th>
                <th className="p-3 text-right rounded-r-xl">Saldo Kumulatif Kas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {annualReportData.map((row) => (
                <tr key={row.num} className="hover:bg-gray-50 transition-colors">
                  <td className="p-3 font-semibold text-gray-700">{row.name}</td>
                  <td className="p-3 text-right font-mono text-emerald-600 font-semibold">
                    {row.income > 0 ? formatIDR(row.income) : '-'}
                  </td>
                  <td className="p-3 text-right font-mono text-rose-500">
                    {row.expense > 0 ? formatIDR(row.expense) : '-'}
                  </td>
                  <td className={`p-3 text-right font-mono font-bold ${
                    row.net >= 0 ? 'text-emerald-700' : 'text-rose-600'
                  }`}>
                    {row.net !== 0 ? (row.net > 0 ? '+' : '') + formatIDR(row.net) : '-'}
                  </td>
                  <td className="p-3 text-right font-mono font-bold text-gray-800 bg-gray-50/50">
                    {formatIDR(row.balance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Cash Flow Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-[#002B16] p-4 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Wallet className="text-[#C48F0E]" size={18} />
                <h3 className="font-bold text-sm">Catat Mutasi Kas Baru</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-white/80 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {/* Type Switcher */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1.5">Tipe Aliran Kas</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFormType('INCOME');
                      setFormCategory('Infak Umum');
                    }}
                    className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                      formType === 'INCOME' 
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300 shadow-sm' 
                        : 'bg-gray-50 text-gray-500 border-gray-100 hover:bg-gray-100'
                    }`}
                  >
                    🟢 Pemasukan (Kredit)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFormType('EXPENSE');
                      setFormCategory('Operasional');
                    }}
                    className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                      formType === 'EXPENSE' 
                        ? 'bg-rose-50 text-rose-800 border-rose-200 shadow-sm' 
                        : 'bg-gray-50 text-gray-500 border-gray-100 hover:bg-gray-100'
                    }`}
                  >
                    🔴 Pengeluaran (Debit)
                  </button>
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1.5">Kategori Syariat</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as CashCategory)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-2 text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16] font-medium"
                >
                  {categories
                    .filter(cat => {
                      if (formType === 'EXPENSE') {
                        return ['Operasional', 'Pembangunan', 'Sosial & Santunan', 'Lain-lain'].includes(cat);
                      }
                      return ['Infak Umum', 'Infak Jumat', 'Sedekah', 'Zakat Fitrah', 'Zakat Maal', 'Lain-lain'].includes(cat);
                    })
                    .map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                </select>
              </div>

              {/* Amount */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1.5">Nominal Transaksi (Rupiah)</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400 font-mono">Rp</span>
                  <input
                    type="number"
                    required
                    placeholder="Contoh: 1500000"
                    value={formAmount}
                    onChange={(e) => setFormAmount(e.target.value)}
                    className="w-full bg-gray-50 rounded-xl pl-10 pr-4 py-2 text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16] font-mono font-bold"
                  />
                </div>
              </div>

              {/* Source / Destination */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1.5">
                  {formType === 'INCOME' ? 'Nama Donatur / Muzakki' : 'Supplier / Pihak Ketiga'}
                </label>
                <input
                  type="text"
                  placeholder={formType === 'INCOME' ? 'Isi nama donatur (opsional)' : 'Contoh: Toko Bangunan Sentosa'}
                  value={formSource}
                  onChange={(e) => setFormSource(e.target.value)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-2 text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16]"
                />
              </div>

              {/* Description */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1.5">Uraian / Keterangan Penjelas</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Pembelian semen renovasi wudhu"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-2 text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16]"
                />
              </div>

              {/* Payment Method */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1.5">Metode Keuangan</label>
                <select
                  value={formMethod}
                  onChange={(e) => setFormMethod(e.target.value as any)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-2 text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16] font-medium"
                >
                  <option value="Tunai">Tunai / Cash</option>
                  <option value="Transfer Bank">Transfer Bank</option>
                  <option value="E-Wallet">E-Wallet</option>
                  <option value="QRIS">QRIS Scan</option>
                </select>
              </div>

              {/* Project Tags (Renovasi, Santunan Yatim, etc.) */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1.5">Tagging Proyek / Alokasi Khusus</label>
                
                {/* Selected tags */}
                {formTags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {formTags.map(tag => (
                      <span 
                        key={tag} 
                        className="px-2 py-0.5 bg-amber-50 border border-amber-300 text-amber-900 rounded-lg text-[10px] font-bold flex items-center gap-1"
                      >
                        <span>{tag}</span>
                        <button
                          type="button"
                          onClick={() => setFormTags(formTags.filter(t => t !== tag))}
                          className="hover:text-rose-600 focus:outline-none ml-0.5 text-amber-500 font-extrabold text-[11px]"
                        >
                          &times;
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {/* Predefined suggestion tags */}
                <div className="flex flex-wrap gap-1.5 mb-2 bg-gray-50/50 p-2.5 rounded-xl border border-gray-100">
                  <span className="text-[9px] text-gray-400 font-bold w-full mb-0.5 font-mono">PILIHAN CEPAT:</span>
                  {['Renovasi', 'Santunan Yatim', 'Pembangunan', 'Operasional', 'Sosial', 'Kajian'].map(tag => {
                    const isSelected = formTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            setFormTags(formTags.filter(t => t !== tag));
                          } else {
                            setFormTags([...formTags, tag]);
                          }
                        }}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold transition-all border ${
                          isSelected 
                            ? 'bg-amber-100 border-amber-400 text-amber-950 font-bold'
                            : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        {isSelected ? '✓ ' : ''}{tag}
                      </button>
                    );
                  })}
                </div>

                {/* Custom tag input */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Tambah tag kustom..."
                    value={customTagInput}
                    onChange={(e) => setCustomTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (customTagInput.trim() && !formTags.includes(customTagInput.trim())) {
                          setFormTags([...formTags, customTagInput.trim()]);
                          setCustomTagInput('');
                        }
                      }
                    }}
                    className="flex-1 bg-gray-50 rounded-xl px-3 py-2 text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (customTagInput.trim() && !formTags.includes(customTagInput.trim())) {
                        setFormTags([...formTags, customTagInput.trim()]);
                        setCustomTagInput('');
                      }
                    }}
                    className="px-3 bg-gray-100 hover:bg-gray-200 border border-gray-200 rounded-xl text-xs font-bold text-gray-700 transition-colors"
                  >
                    Tambah
                  </button>
                </div>
              </div>

              {/* Transaksi Rutin / Recurring Toggle */}
              <div className="bg-gray-50/50 p-3.5 rounded-2xl border border-gray-100 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-gray-700 font-mono block">Transaksi Rutin / Berulang</label>
                    <span className="text-[9px] text-gray-400 block">Jadwalkan donasi/pengeluaran secara berkala</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formIsRecurring}
                      onChange={(e) => setFormIsRecurring(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#002B16]"></div>
                  </label>
                </div>

                {formIsRecurring && (
                  <div className="pt-2.5 border-t border-gray-100 flex items-center justify-between gap-4">
                    <span className="text-[10px] text-gray-500 font-bold font-mono uppercase">Frekuensi Rutin:</span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setFormRecurrenceFrequency('weekly')}
                        className={`px-3 py-1 text-[10px] rounded-lg font-bold border transition-all ${
                          formRecurrenceFrequency === 'weekly'
                            ? 'bg-amber-100 border-amber-400 text-amber-950 shadow-sm'
                            : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-100'
                        }`}
                      >
                        Mingguan (Weekly)
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormRecurrenceFrequency('monthly')}
                        className={`px-3 py-1 text-[10px] rounded-lg font-bold border transition-all ${
                          formRecurrenceFrequency === 'monthly'
                            ? 'bg-amber-100 border-amber-400 text-amber-950 shadow-sm'
                            : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-100'
                        }`}
                      >
                        Bulanan (Monthly)
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* PIC */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1.5">Penanggung Jawab (Marbot/DKM)</label>
                <input
                  type="text"
                  value={formPic}
                  onChange={(e) => setFormPic(e.target.value)}
                  className="w-full bg-gray-100 rounded-xl px-3 py-2 text-xs border border-gray-200 text-gray-500 font-semibold"
                />
              </div>

              {/* Receipt URL */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1.5 flex items-center gap-1">
                  <span>URL Foto/Scan Bukti Transaksi</span>
                  <span className="text-[8px] px-1 py-0.2 bg-gray-100 text-gray-500 rounded font-normal font-sans">Opsional</span>
                </label>
                <input
                  type="url"
                  placeholder="Contoh: https://images.unsplash.com/photo-..."
                  value={formReceiptUrl}
                  onChange={(e) => setFormReceiptUrl(e.target.value)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-2 text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16] font-mono text-[11px]"
                />
                <p className="text-[9px] text-gray-400 mt-1">Masukkan URL gambar bukti kwitansi, nota, atau struk pengeluaran.</p>
              </div>

              {/* Direct Reconciliation Toggle */}
              <div className="bg-gray-50/50 p-3.5 rounded-2xl border border-gray-100 flex items-center justify-between">
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-700 font-mono block">Langsung Rekonsiliasi Bank</label>
                  <span className="text-[9px] text-gray-400 block">Tandai terverifikasi dengan mutasi rekening bank</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formIsReconciled}
                    onChange={(e) => setFormIsReconciled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2 rounded-xl text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-xl text-xs font-bold bg-[#002B16] hover:bg-emerald-950 text-white transition-colors"
                >
                  Simpan Transaksi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official printable report preview modal */}
      {isReportModalOpen && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl my-8 overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh]">
            {/* Modal Controls Banner (non-printable) */}
            <div className="bg-emerald-950 p-4 text-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <FileText className="text-[#C48F0E]" size={18} />
                <h3 className="font-bold text-xs sm:text-sm">Dokumen Administrasi Resmi (Preview)</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1 bg-emerald-850 hover:bg-emerald-900 text-white text-xs font-semibold rounded-lg flex items-center gap-1 transition-all cursor-pointer border border-emerald-700"
                >
                  <Printer size={12} />
                  <span>Cetak Browser</span>
                </button>
                <button
                  onClick={handleDownloadPDF}
                  className="px-3 py-1 bg-[#C48F0E] hover:bg-[#a1750a] text-[#002B16] text-xs font-bold rounded-lg flex items-center gap-1 transition-all cursor-pointer"
                >
                  <Download size={12} />
                  <span>Unduh Laporan PDF</span>
                </button>
                <button onClick={() => setIsReportModalOpen(false)} className="text-white/80 hover:text-white cursor-pointer ml-1">
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Document configuration panel (non-printable) */}
            <div className="bg-gray-50 border-b border-gray-100 p-3 flex flex-wrap items-center justify-between gap-3 shrink-0 text-xs text-gray-600">
              <div className="flex items-center gap-4">
                <span className="font-bold">Konfigurasi Laporan:</span>
                <label className="flex items-center gap-1 cursor-pointer">
                  <input 
                    type="radio" 
                    name="repType" 
                    checked={reportType === 'BULANAN'} 
                    onChange={() => setReportType('BULANAN')}
                  />
                  <span>Bulanan</span>
                </label>
                <label className="flex items-center gap-1 cursor-pointer">
                  <input 
                    type="radio" 
                    name="repType" 
                    checked={reportType === 'TAHUNAN'} 
                    onChange={() => setReportType('TAHUNAN')}
                  />
                  <span>Tahunan (Full 2026)</span>
                </label>
              </div>

              {reportType === 'BULANAN' && (
                <div className="flex items-center gap-1.5">
                  <span>Bulan:</span>
                  <select
                    value={reportMonth}
                    onChange={(e) => setReportMonth(e.target.value)}
                    className="bg-white border border-gray-200 rounded px-1.5 py-0.5 text-xs focus:outline-none"
                  >
                    <option value="01">Januari</option>
                    <option value="02">Februari</option>
                    <option value="03">Maret</option>
                    <option value="04">April</option>
                    <option value="05">Mei</option>
                    <option value="06">Juni</option>
                  </select>
                </div>
              )}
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
                  {reportType === 'BULANAN' 
                    ? `LAPORAN PERTANGGUNGJAWABAN KEUANGAN BULANAN - JUNI 2026` 
                    : `LAPORAN PERTANGGUNGJAWABAN KEUANGAN TAHUNAN - TAHUN 2026`}
                </h3>
                <span className="text-xs text-gray-500 block font-sans mt-1">
                  Nomor Dokumen: {reportType === 'BULANAN' ? 'DKM/LPJ-KEU/2026/06' : 'DKM/LPJ-KEU/2026/YTD'}
                </span>
              </div>

              {/* Intro text */}
              <p className="text-xs text-gray-700 mb-4 font-serif">
                Bismillahirrohmanirrohim. Segala puji bagi Allah SWT Tuhan semesta alam, yang telah melimpahkan rahmat, taufik, serta hidayah-Nya kepada kita semua. Sholawat serta salam semoga senantiasa tercurahkan kepada junjungan nabi besar Muhammad SAW beserta keluarga, sahabat, dan para pengikutnya hingga akhir zaman.
              </p>
              <p className="text-xs text-gray-700 mb-4 font-serif">
                Bersama dokumen administrasi resmi ini, Dewan Kemakmuran Masjid (DKM) Daarul Falaah Jati Padang menyampaikan laporan arus kas masuk dan keluar secara terbuka dan akurat sebagai bagian dari amanah umat dan bentuk transparansi demi menjaga kepercayaan donatur:
              </p>

              {/* Financial Recap Mini table */}
              <div className="grid grid-cols-3 gap-2.5 p-3.5 bg-gray-50 rounded-xl border border-gray-200 mb-6 font-sans">
                <div>
                  <span className="text-[10px] text-gray-400 uppercase tracking-wider block">Total Penerimaan</span>
                  <span className="text-sm font-bold font-mono text-emerald-700">{formatIDR(reportTotals.income)}</span>
                </div>
                <div className="border-l border-gray-200 pl-4">
                  <span className="text-[10px] text-gray-400 uppercase tracking-wider block">Total Pengeluaran</span>
                  <span className="text-sm font-bold font-mono text-rose-600">{formatIDR(reportTotals.expense)}</span>
                </div>
                <div className="border-l border-gray-200 pl-4">
                  <span className="text-[10px] text-gray-400 uppercase tracking-wider block">Surplus/Defisit Kas</span>
                  <span className="text-sm font-bold font-mono text-gray-800">{formatIDR(reportTotals.balance)}</span>
                </div>
              </div>

              {/* Detail Items Table */}
              <div className="mb-6">
                <span className="text-xs font-bold uppercase block mb-2 font-sans text-[#002B16]">Buku Mutasi Transaksi</span>
                <table className="w-full text-left text-[11px] border-collapse border border-gray-300">
                  <thead>
                    <tr className="bg-gray-100 border-b border-gray-300 text-gray-800 font-sans uppercase text-[9px] font-bold">
                      <th className="p-2 border border-gray-300">Tanggal</th>
                      <th className="p-2 border border-gray-300">Uraian / Deskripsi</th>
                      <th className="p-2 border border-gray-300">Kategori</th>
                      <th className="p-2 border border-gray-300 text-right">Debit (Keluar)</th>
                      <th className="p-2 border border-gray-300 text-right">Kredit (Masuk)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportTotals.items.map((it) => (
                      <tr key={it.id} className="border-b border-gray-300">
                        <td className="p-2 border border-gray-300 font-mono text-gray-500">{it.date}</td>
                        <td className="p-2 border border-gray-300">
                          <span className="font-bold">{it.description}</span>
                          <span className="text-[9px] text-gray-500 block">Dari/Ke: {it.sourceOrDestination}</span>
                        </td>
                        <td className="p-2 border border-gray-300 font-mono text-[9px]">{it.category}</td>
                        <td className="p-2 border border-gray-300 text-right font-mono text-rose-600">
                          {it.type === 'EXPENSE' ? formatIDR(it.amount) : '-'}
                        </td>
                        <td className="p-2 border border-gray-300 text-right font-mono text-emerald-600">
                          {it.type === 'INCOME' ? formatIDR(it.amount) : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Signature section */}
              <div className="grid grid-cols-2 gap-4 mt-8 pt-8 border-t border-gray-200 font-sans text-xs">
                <div className="text-center flex flex-col items-center">
                  <span className="text-gray-500 block mb-12">Disetujui oleh,<br/><b>Ketua DKM Masjid Daarul Falaah</b></span>
                  <span className="font-bold underline text-gray-900">H. Ahmad Fauzi</span>
                  <span className="text-[10px] text-gray-400">NIP. DKM-770021</span>
                </div>
                <div className="text-center flex flex-col items-center">
                  <span className="text-gray-500 block mb-12">Dilaporkan oleh,<br/><b>Bendahara Keuangan Masjid</b></span>
                  <span className="font-bold underline text-gray-900">H. Budi Setiawan</span>
                  <span className="text-[10px] text-gray-400">NIP. DKM-770022</span>
                </div>
              </div>

              {/* Islamic closing stamp */}
              <div className="text-center mt-8 text-[10px] text-gray-400 font-serif italic">
                "Jazakumullah khairaan katsiraan lii jami'il muhsinin wal donatur. Semoga menjadi amal jariyah penolong di akhirat kelak."
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic QR Code Modal for digital donation tracking */}
      {selectedTransactionForQR && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="bg-[#002B16] text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <QrCode size={18} className="text-amber-400" />
                <h3 className="font-bold text-sm md:text-base">QR Pelacakan Digital</h3>
              </div>
              <button
                onClick={() => setSelectedTransactionForQR(null)}
                className="text-white/80 hover:text-white hover:bg-white/10 p-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 flex flex-col items-center">
              {/* Verification Status Banner */}
              <div className="w-full bg-emerald-50 border border-emerald-100 rounded-2xl p-3 mb-6 flex items-center gap-2.5">
                <CheckCircle size={18} className="text-emerald-600 shrink-0" />
                <div className="text-left">
                  <div className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">Transaksi Terverifikasi</div>
                  <div className="text-[11px] text-emerald-700/95 font-medium">Sistem Informasi Masjid (SIMAS)</div>
                </div>
              </div>

              {/* QR Code Frame */}
              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200/60 shadow-inner flex flex-col items-center mb-6">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&color=002b16&data=${encodeURIComponent(
                    `https://simas.daarulfalaah.or.id/lacak-donasi/${selectedTransactionForQR.id}?nominal=${selectedTransactionForQR.amount}&date=${selectedTransactionForQR.date}`
                  )}`}
                  alt="QR Code Pelacakan"
                  className="w-44 h-44 border border-gray-100 rounded-lg bg-white p-2"
                  referrerPolicy="no-referrer"
                />
                <span className="text-[9px] font-mono font-bold text-gray-400 mt-2.5 uppercase tracking-wider">
                  ID: {selectedTransactionForQR.id.substring(0, 16)}...
                </span>
              </div>

              {/* Detail Grid */}
              <div className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-xs space-y-2.5 mb-6 text-left">
                <div className="flex justify-between border-b border-gray-200/60 pb-1.5">
                  <span className="text-gray-400">Keterangan</span>
                  <span className="font-bold text-gray-800 text-right max-w-[200px] truncate">
                    {selectedTransactionForQR.description}
                  </span>
                </div>
                <div className="flex justify-between border-b border-gray-200/60 pb-1.5">
                  <span className="text-gray-400">Tanggal & Kategori</span>
                  <span className="font-medium text-gray-700">
                    {selectedTransactionForQR.date} • {selectedTransactionForQR.category}
                  </span>
                </div>
                <div className="flex justify-between border-b border-gray-200/60 pb-1.5">
                  <span className="text-gray-400">Dari / Kepada</span>
                  <span className="font-semibold text-gray-700">
                    {selectedTransactionForQR.sourceOrDestination || '-'}
                  </span>
                </div>
                <div className="flex justify-between border-b border-gray-200/60 pb-1.5">
                  <span className="text-gray-400">Metode & PJ</span>
                  <span className="font-medium text-gray-600">
                    {selectedTransactionForQR.paymentMethod} • {selectedTransactionForQR.pic}
                  </span>
                </div>
                <div className="flex justify-between pt-0.5">
                  <span className="text-gray-500 font-semibold">Nominal Mutasi</span>
                  <span className={`font-mono font-extrabold ${
                    selectedTransactionForQR.type === 'INCOME' ? 'text-emerald-600' : 'text-rose-500'
                  }`}>
                    {selectedTransactionForQR.type === 'INCOME' ? '+' : '-'}{formatIDR(selectedTransactionForQR.amount)}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="w-full grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const url = `https://simas.daarulfalaah.or.id/lacak-donasi/${selectedTransactionForQR.id}`;
                    navigator.clipboard.writeText(url);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-4 border border-gray-200 hover:border-emerald-200 hover:bg-emerald-50 text-gray-700 hover:text-emerald-800 font-bold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <CheckCircle size={14} className="text-emerald-600 animate-bounce" />
                      <span className="text-emerald-700">Tersalin!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} />
                      <span>Salin Link</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&color=002b16&data=${encodeURIComponent(
                        `https://simas.daarulfalaah.or.id/lacak-donasi/${selectedTransactionForQR.id}`
                      )}`;
                      const response = await fetch(qrUrl);
                      const blob = await response.blob();
                      const url = window.URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `QR_Transaksi_${selectedTransactionForQR.id.substring(0, 8)}.png`;
                      document.body.appendChild(a);
                      a.click();
                      document.body.removeChild(a);
                      window.URL.revokeObjectURL(url);
                    } catch (err) {
                      window.open(`https://api.qrserver.com/v1/create-qr-code/?size=400x400&color=002b16&data=${encodeURIComponent(
                        `https://simas.daarulfalaah.or.id/lacak-donasi/${selectedTransactionForQR.id}`
                      )}`, '_blank');
                    }
                  }}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-4 bg-[#002B16] hover:bg-emerald-950 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer shadow-sm"
                >
                  <Download size={14} />
                  <span>Unduh QR</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic QR Code Quick Pay Simulation Modal */}
      {selectedTransactionForQuickPay && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="bg-[#002B16] text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap size={18} className="text-amber-400 animate-bounce" />
                <h3 className="font-bold text-sm md:text-base">Quick Pay QRIS Simulator</h3>
              </div>
              <button
                onClick={() => setSelectedTransactionForQuickPay(null)}
                className="text-white/80 hover:text-white hover:bg-white/10 p-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Content Body */}
            {quickPayStep === 'SCAN' && (
              <div className="p-6 flex flex-col md:flex-row gap-6 items-center md:items-start text-left">
                {/* QR Section */}
                <div className="flex-1 flex flex-col items-center">
                  <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200/60 shadow-inner flex flex-col items-center mb-3">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&color=002b16&data=${encodeURIComponent(
                        `https://simas.daarulfalaah.or.id/quickpay/${selectedTransactionForQuickPay.id}?category=${encodeURIComponent(selectedTransactionForQuickPay.category)}&amount=${quickPayAmount}&name=${encodeURIComponent(quickPayName)}`
                      )}`}
                      alt="QRIS Quick Pay"
                      className="w-40 h-40 border border-gray-100 rounded-lg bg-white p-2"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex items-center gap-1.5 mt-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
                      <span className="text-[9px] font-bold text-gray-500 tracking-wider font-mono">QRIS DKM AKTIF</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-gray-400 text-center leading-relaxed">
                    Pindai dengan aplikasi perbankan atau e-wallet (GoPay, OVO, Dana) untuk infak instan.
                  </p>
                </div>

                {/* Form Section */}
                <div className="flex-1 space-y-4 w-full">
                  <div>
                    <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block mb-1 font-mono">Kategori Dana</span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-100 font-bold rounded-xl text-[11px]">
                      <Tag size={10} className="text-emerald-600" />
                      <span>{selectedTransactionForQuickPay.category}</span>
                    </span>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1 font-mono">Nama Muzakki (Donatur)</label>
                    <input
                      type="text"
                      value={quickPayName}
                      onChange={(e) => setQuickPayName(e.target.value)}
                      placeholder="Contoh: Hamba Allah"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#002B16] font-medium"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1 font-mono">Nominal Donasi (Rp)</label>
                    <input
                      type="number"
                      min="5000"
                      step="5000"
                      value={quickPayAmount}
                      onChange={(e) => setQuickPayAmount(Number(e.target.value))}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#002B16] font-mono font-bold"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setQuickPayStep('PAYING')}
                    className="w-full flex items-center justify-center gap-1.5 py-2.5 px-4 bg-amber-500 hover:bg-amber-600 text-[#002B16] font-extrabold rounded-xl text-xs transition-colors cursor-pointer shadow-sm"
                  >
                    <Zap size={14} />
                    <span>Simulasikan Scan & Bayar</span>
                  </button>
                </div>
              </div>
            )}

            {quickPayStep === 'PAYING' && (
              <div className="p-10 flex flex-col items-center justify-center space-y-4">
                <div className="relative flex items-center justify-center">
                  <div className="w-14 h-14 rounded-full border-4 border-amber-100 border-t-amber-500 animate-spin"></div>
                  <Zap size={22} className="text-amber-500 absolute animate-pulse" />
                </div>
                <div className="text-center space-y-1">
                  <h4 className="font-bold text-gray-800 text-sm">Menghubungkan ke Saluran QRIS...</h4>
                  <p className="text-xs text-gray-400">Mensimulasikan otentikasi pembayaran dompet digital yang aman.</p>
                </div>
              </div>
            )}

            {quickPayStep === 'SUCCESS' && (
              <div className="p-6 flex flex-col items-center text-center">
                {/* Success Icon */}
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
                  <CheckCircle size={28} className="stroke-[2.5]" />
                </div>
                <h4 className="text-base font-bold text-gray-900 mb-1">Alhamdulillah, Pembayaran Berhasil!</h4>
                <p className="text-xs text-gray-400 mb-5 leading-relaxed">
                  Infak digital instan telah tersalurkan secara aman dan sukses dibukukan.
                </p>

                {/* Simulated Digital Receipt */}
                <div className="w-full bg-gray-50/70 border border-dashed border-gray-200 rounded-2xl p-4 text-xs text-left space-y-2 mb-6">
                  <div className="text-center border-b border-dashed border-gray-200 pb-2 mb-2">
                    <span className="font-mono text-[9px] font-extrabold text-gray-400 tracking-wider uppercase block">BUKTI SETORAN MASJID DIGITAL</span>
                    <span className="font-mono text-[10px] text-[#002B16] font-bold block mt-0.5">{quickPaySuccessTxId}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-400">Kategori</span>
                    <span className="font-bold text-gray-800">{selectedTransactionForQuickPay.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Muzakki (Donatur)</span>
                    <span className="font-semibold text-gray-700">{quickPayName || 'Hamba Allah'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Metode</span>
                    <span className="font-medium text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100 text-[10px]">QRIS Quick Pay (Verified)</span>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-gray-200 pt-2 mt-2">
                    <span className="text-gray-500 font-bold">Total Donasi</span>
                    <span className="font-mono font-extrabold text-emerald-600 text-sm">{formatIDR(quickPayAmount)}</span>
                  </div>
                </div>

                <div className="flex gap-2 w-full">
                  <button
                    type="button"
                    onClick={() => setQuickPayStep('SCAN')}
                    className="flex-1 py-2.5 px-4 border border-gray-200 hover:bg-gray-50 text-gray-600 font-bold rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Donasi Lagi
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedTransactionForQuickPay(null)}
                    className="flex-1 py-2.5 px-4 bg-[#002B16] hover:bg-emerald-950 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Selesai & Tutup
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Interactive Image Preview Modal for Receipts/Documents */}
      {previewReceiptTx && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl border border-gray-200 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh] md:max-h-[80vh]">
            
            {/* Modal Header */}
            <div className="bg-[#002B16] text-white px-6 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <FileImage size={18} className="text-amber-400" />
                <h3 className="font-bold text-sm md:text-base">Bukti & Kwitansi Transaksi</h3>
              </div>
              <button
                onClick={() => setPreviewReceiptTx(null)}
                className="text-white/80 hover:text-white hover:bg-white/10 p-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body Container */}
            <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
              {/* Left Side: Image display */}
              <div className="flex-1 bg-slate-900 flex flex-col items-center justify-center p-6 relative overflow-hidden group min-h-[250px]">
                <img
                  src={previewReceiptTx.receiptUrl}
                  alt={`Bukti - ${previewReceiptTx.description}`}
                  className="max-w-full max-h-[35vh] md:max-h-[50vh] object-contain rounded-xl shadow-2xl border border-white/10 transition-transform duration-300 group-hover:scale-[1.02]"
                  referrerPolicy="no-referrer"
                />
                
                {/* Image Toolbar */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-full flex gap-3 text-white text-xs border border-white/10 opacity-90 hover:opacity-100 transition-opacity">
                  <a
                    href={previewReceiptTx.receiptUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-amber-300 flex items-center gap-1 font-bold font-mono text-[10px]"
                  >
                    <Download size={12} />
                    <span>Lihat Ukuran Penuh</span>
                  </a>
                </div>
              </div>

              {/* Right Side: Details and Admin controls */}
              <div className="w-full md:w-[320px] bg-slate-50 border-t md:border-t-0 md:border-l border-slate-100 p-5 flex flex-col justify-between overflow-y-auto shrink-0 text-left">
                <div className="space-y-4">
                  {/* ID & Date Badge */}
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold text-gray-400 uppercase">
                      ID: {previewReceiptTx.id}
                    </span>
                    <span className="text-[10px] font-bold font-mono bg-slate-200 text-slate-800 px-2 py-0.5 rounded-md">
                      {previewReceiptTx.date}
                    </span>
                  </div>

                  {/* Transaction Title */}
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm md:text-base leading-tight">
                      {previewReceiptTx.description}
                    </h4>
                    <span className={`inline-block text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full mt-1.5 ${
                      previewReceiptTx.type === 'INCOME' 
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                        : 'bg-rose-100 text-rose-800 border border-rose-200'
                    }`}>
                      {previewReceiptTx.type === 'INCOME' ? 'Pemasukan (Kredit)' : 'Pengeluaran (Debit)'}
                    </span>
                  </div>

                  {/* Detail list */}
                  <div className="space-y-3 pt-2 text-xs border-t border-slate-200/60">
                    <div>
                      <span className="text-slate-400 font-medium block text-[10px] uppercase font-mono tracking-wider">Kategori Syariat</span>
                      <span className="font-semibold text-slate-800 text-xs">{previewReceiptTx.category}</span>
                    </div>

                    <div>
                      <span className="text-slate-400 font-medium block text-[10px] uppercase font-mono tracking-wider">Nominal Aliran Kas</span>
                      <span className={`font-mono font-extrabold text-sm text-slate-800`}>
                        {formatIDR(previewReceiptTx.amount)}
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400 font-medium block text-[10px] uppercase font-mono tracking-wider">
                        {previewReceiptTx.type === 'INCOME' ? 'Pemberi Dana / Muzakki' : 'Penerima Dana / Pihak Ketiga'}
                      </span>
                      <span className="font-semibold text-slate-700">{previewReceiptTx.sourceOrDestination || '-'}</span>
                    </div>

                    <div>
                      <span className="text-slate-400 font-medium block text-[10px] uppercase font-mono tracking-wider">Metode & Penanggung Jawab</span>
                      <span className="font-semibold text-slate-700">
                        {previewReceiptTx.paymentMethod} • {previewReceiptTx.pic}
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400 font-medium block text-[10px] uppercase font-mono tracking-wider">Status Rekonsiliasi Bank</span>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold mt-1 ${
                        previewReceiptTx.isReconciled
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-100'
                          : 'bg-amber-50 text-amber-800 border border-amber-100'
                      }`}>
                        <CheckCircle size={9} className={previewReceiptTx.isReconciled ? 'text-emerald-600' : 'text-amber-600'} />
                        <span>{previewReceiptTx.isReconciled ? 'Terverifikasi (Verified)' : 'Belum Rekonsiliasi'}</span>
                      </span>
                    </div>

                    {previewReceiptTx.tags && previewReceiptTx.tags.length > 0 && (
                      <div>
                        <span className="text-slate-400 font-medium block text-[10px] uppercase font-mono tracking-wider mb-1">Tag Proyek Khusus</span>
                        <div className="flex flex-wrap gap-1">
                          {previewReceiptTx.tags.map(tag => (
                            <span key={tag} className="px-1.5 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 text-[9px] font-bold rounded">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Admin/Editor Controls */}
                <div className="mt-6 pt-4 border-t border-slate-200/60 space-y-2 shrink-0">
                  {!isReadOnly && onUpdateTransaction ? (
                    <>
                      <div className="text-[10px] font-extrabold font-mono text-slate-400 uppercase tracking-wider mb-2">
                        Kelola Bukti (Admin Only)
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const newUrl = prompt("Masukkan URL Gambar Bukti Transaksi Baru:", previewReceiptTx.receiptUrl || '');
                            if (newUrl !== null) {
                              onUpdateTransaction(previewReceiptTx.id, { receiptUrl: newUrl || undefined });
                              setPreviewReceiptTx(prev => prev ? { ...prev, receiptUrl: newUrl || undefined } : null);
                            }
                          }}
                          className="py-2 px-3 bg-white hover:bg-slate-100 border border-slate-200 hover:border-slate-300 text-[10px] font-bold text-slate-700 rounded-xl transition-colors cursor-pointer text-center flex items-center justify-center gap-1"
                        >
                          <Paperclip size={11} className="text-slate-500" />
                          Ganti Link
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm("Apakah Anda yakin ingin menghapus tautan bukti transaksi ini?")) {
                              onUpdateTransaction(previewReceiptTx.id, { receiptUrl: undefined });
                              setPreviewReceiptTx(null);
                            }
                          }}
                          className="py-2 px-3 bg-rose-50 hover:bg-rose-100 border border-rose-100 hover:border-rose-200 text-[10px] font-bold text-rose-700 rounded-xl transition-colors cursor-pointer text-center flex items-center justify-center gap-1"
                        >
                          <X size={11} className="text-rose-500 stroke-[3]" />
                          Hapus Bukti
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="text-[10px] font-medium text-slate-400 italic text-center">
                      Mode peninjauan bukti kas publik.
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setPreviewReceiptTx(null)}
                    className="w-full py-2.5 bg-[#002B16] hover:bg-emerald-950 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-sm mt-3"
                  >
                    Tutup Pratinjau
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
