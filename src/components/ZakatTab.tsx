import React, { useState, useMemo } from 'react';
import { 
  Coins, 
  Calculator, 
  QrCode, 
  CreditCard, 
  Smartphone, 
  CheckCircle, 
  ArrowRight, 
  HelpCircle,
  TrendingUp,
  Receipt,
  MessageSquare,
  Lock,
  Hourglass,
  DollarSign
} from 'lucide-react';
import { CashCategory, CashTransaction, UserRole } from '../types';

interface ZakatTabProps {
  transactions: CashTransaction[];
  onAddTransaction: (tx: Omit<CashTransaction, 'id'>) => void;
  onTriggerWhatsAppLog: (recipient: string, phone: string, msg: string, type: 'Donasi Baru' | 'Jadwal Kajian' | 'Pengingat Kas') => void;
  currentUserRole: UserRole;
}

export default function ZakatTab({
  transactions,
  onAddTransaction,
  onTriggerWhatsAppLog,
  currentUserRole
}: ZakatTabProps) {

  // Calculator states
  const [zakatType, setZakatType] = useState<'FITRAH' | 'PENDAPATAN' | 'TABUNGAN'>('FITRAH');
  
  // Fitrah calc
  const [numSouls, setNumSouls] = useState(1);
  const [pricePerSoul, setPricePerSoul] = useState(45000); // Rp 45.000 / soul equivalent
  
  // Pendapatan (Income) calc
  const [monthlySalary, setMonthlySalary] = useState('');
  const [otherMonthlyIncome, setOtherMonthlyIncome] = useState('');
  
  // Tabungan (Savings) calc
  const [savingsBalance, setSavingsBalance] = useState('');
  const [savingsInvestment, setSavingsInvestment] = useState('');

  const goldPricePerGram = 1350000; // Rp 1.350.000/gr gold
  const nisabGoldGrams = 85;
  const nisabValue = nisabGoldGrams * goldPricePerGram; // Rp 114.750.000
  const monthlyNisabValue = Math.round(nisabValue / 12); // Rp 9.562.500

  // Digital Donation form states
  const [donorName, setDonorName] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [donationCategory, setDonationCategory] = useState<CashCategory>('Sedekah');
  const [donationAmount, setDonationAmount] = useState('');
  const [paymentChannel, setPaymentChannel] = useState<'QRIS' | 'BCA_VA' | 'BNI_VA' | 'GOPAY' | 'DANA'>('QRIS');
  const [donationMemo, setDonationMemo] = useState('');

  // Checkout overlay state
  const [checkoutStep, setCheckoutStep] = useState<'FORM' | 'PENDING' | 'SUCCESS'>('FORM');
  const [generatedTxId, setGeneratedTxId] = useState('');
  const [virtualAccountNum, setVirtualAccountNum] = useState('');

  // Format IDR helper
  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(num);
  };

  // Zakat Fitrah Total
  const fitrahTotal = useMemo(() => {
    return numSouls * pricePerSoul;
  }, [numSouls, pricePerSoul]);

  // Zakat Pendapatan (Income) calculations
  const incomeCalculations = useMemo(() => {
    const sal = Number(monthlySalary) || 0;
    const oth = Number(otherMonthlyIncome) || 0;
    const total = sal + oth;
    const passesNisab = total >= monthlyNisabValue;
    const zakatDue = passesNisab ? Math.round(total * 0.025) : 0;
    return {
      total,
      passesNisab,
      zakatDue,
      nisabNeeded: monthlyNisabValue
    };
  }, [monthlySalary, otherMonthlyIncome, monthlyNisabValue]);

  // Zakat Tabungan (Savings) calculations
  const savingsCalculations = useMemo(() => {
    const bal = Number(savingsBalance) || 0;
    const inv = Number(savingsInvestment) || 0;
    const total = bal + inv;
    const passesNisab = total >= nisabValue;
    const zakatDue = passesNisab ? Math.round(total * 0.025) : 0;
    return {
      total,
      passesNisab,
      zakatDue,
      nisabNeeded: nisabValue
    };
  }, [savingsBalance, savingsInvestment, nisabValue]);

  // Aggregate stats of zakat collections in Jan-Jun 2026
  const zakatCollections = useMemo(() => {
    let fitrahSum = 0;
    let maalSum = 0;
    let digitalSum = 0;

    transactions.forEach(t => {
      if (t.type === 'INCOME') {
        if (t.category === 'Zakat Fitrah') fitrahSum += t.amount;
        else if (t.category === 'Zakat Maal') maalSum += t.amount;
        
        if (t.paymentMethod === 'QRIS' || t.paymentMethod === 'Transfer Bank' || t.paymentMethod === 'E-Wallet') {
          if (t.category !== 'Zakat Fitrah' && t.category !== 'Zakat Maal' && t.description.toLowerCase().includes('digital')) {
            digitalSum += t.amount;
          }
        }
      }
    });

    return {
      fitrahSum,
      maalSum,
      digitalSum
    };
  }, [transactions]);

  // Start digital donation from calculator
  const handleApplyCalculatorResult = (amount: number, type: CashCategory, calcDetails: string) => {
    setDonationAmount(amount.toString());
    setDonationCategory(type);
    setDonationMemo(`Bayar Zakat ${type === 'Zakat Fitrah' ? 'Fitrah' : 'Maal'} (${calcDetails})`);
    setCheckoutStep('FORM');
    // Scroll smoothly to donation form
    document.getElementById('digital-donation-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  // Launch simulated payment flow
  const handleInitiateDonation = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(donationAmount);
    if (!amt || amt <= 0) {
      alert('Masukkan nominal donasi yang valid.');
      return;
    }
    if (!donorName.trim()) {
      alert('Mohon isi nama donatur untuk pencatatan jemaah.');
      return;
    }

    // Generate random simulation values
    const generatedId = 'TXD-' + Math.floor(100000 + Math.random() * 900000);
    const generatedVA = '8821908' + Math.floor(10000000 + Math.random() * 90000000);
    setGeneratedTxId(generatedId);
    setVirtualAccountNum(generatedVA);
    setCheckoutStep('PENDING');
  };

  // Complete Simulated Payment Success
  const handleSimulatePaymentSuccess = () => {
    const amt = Number(donationAmount);
    const category = donationCategory;
    const name = donorName.trim() || 'Hamba Allah';
    const phone = donorPhone.trim() || '081299998888';
    
    // 1. Record real transaction on general ledger
    onAddTransaction({
      date: new Date().toISOString().split('T')[0],
      type: 'INCOME',
      category: category,
      amount: amt,
      description: `Donasi Digital - ${category} [${generatedTxId}] - ${donationMemo || 'Sedekah Terintegrasi'}`,
      pic: 'Sistem SIMAS (Digital)',
      sourceOrDestination: name,
      paymentMethod: paymentChannel === 'QRIS' ? 'QRIS' : (paymentChannel === 'GOPAY' || paymentChannel === 'DANA' ? 'E-Wallet' : 'Transfer Bank')
    });

    // 2. Trigger automated WhatsApp gratitude notification to donor
    const gratitudeMsg = `Terima kasih kepada bapak/ibu *${name}* atas donasi/infak sebesar *${formatIDR(amt)}* untuk *${category}* di Masjid Daarul Falaah - Jati Padang. Kode transaksi: [${generatedTxId}]. Jazakumullah khairan katsiran. Semoga Allah SWT membalas dengan kebaikan berlipat ganda. Amin.`;
    onTriggerWhatsAppLog(name, phone, gratitudeMsg, 'Donasi Baru');

    // 3. Trigger automated WhatsApp notification to admin DKM
    const adminMsg = `📢 NOTIFIKASI DONASI DIGITAL BARU\nBendahara menginfokan masuk donasi digital baru dari *${name}* sebesar *${formatIDR(amt)}* untuk *${category}* via ${paymentChannel}. Status: BERHASIL DIVALIDASI. Jazakumullah khair.`;
    onTriggerWhatsAppLog('Admin DKM (Ahmad)', '081234567890', adminMsg, 'Donasi Baru');

    setCheckoutStep('SUCCESS');
  };

  return (
    <div className="space-y-6">
      {/* Tab Header */}
      <div>
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <Coins className="text-[#002B16]" />
          <span>Kalkulator Zakat & Integrasi Donasi Digital</span>
        </h2>
        <p className="text-xs text-gray-400 mt-1">
          Kalkulasi zakat syariah terintegrasi dan gerbang simulasi pembayaran infak/sedekah e-wallet & transfer bank terpadu.
        </p>
      </div>

      {/* Aggregate Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-[#002B16] to-[#043d20] text-white p-4 rounded-2xl shadow-sm relative overflow-hidden">
          <span className="text-[10px] text-emerald-300 font-mono font-bold uppercase block">Penerimaan Zakat Fitrah</span>
          <h4 className="text-xl font-bold font-mono mt-1">{formatIDR(zakatCollections.fitrahSum)}</h4>
          <span className="text-[10px] text-emerald-400 mt-2 block">Disalurkan penuh kepada mustahik</span>
          <Coins size={40} className="absolute right-2.5 bottom-1 text-emerald-900/40 pointer-events-none" />
        </div>
        
        <div className="bg-gradient-to-br from-[#002B16] to-[#053d20] text-white p-4 rounded-2xl shadow-sm relative overflow-hidden">
          <span className="text-[10px] text-emerald-300 font-mono font-bold uppercase block">Penerimaan Zakat Maal</span>
          <h4 className="text-xl font-bold font-mono mt-1">{formatIDR(zakatCollections.maalSum)}</h4>
          <span className="text-[10px] text-emerald-400 mt-2 block">Berdasarkan hisab kekayaan</span>
          <Coins size={40} className="absolute right-2.5 bottom-1 text-[#C48F0E]/15 pointer-events-none" />
        </div>

        <div className="bg-gradient-to-br from-[#C48F0E] to-[#996e05] text-white p-4 rounded-2xl shadow-sm relative overflow-hidden">
          <span className="text-[10px] text-amber-100 font-mono font-bold uppercase block">Total Infak QRIS & E-Wallet</span>
          <h4 className="text-xl font-bold font-mono mt-1">{formatIDR(zakatCollections.digitalSum)}</h4>
          <span className="text-[10px] text-amber-200 mt-2 block">Donasi tanpa kas/non-tunai</span>
          <QrCode size={40} className="absolute right-2.5 bottom-1 text-amber-900/15 pointer-events-none" />
        </div>
      </div>

      {/* Main Core Section Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Zakat Interactive Calculator */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="font-bold text-gray-800 text-sm flex items-center gap-1.5">
                  <Calculator size={16} className="text-[#002B16]" />
                  <span>Kalkulator Zakat Syariah Terpadu</span>
                </h3>
                <p className="text-[11px] text-gray-400">Mudahkan menghitung kewajiban zakat sesuai fatwa MUI</p>
              </div>

              {/* Calculator Toggle Switch */}
              <div className="bg-gray-100 p-1 rounded-xl flex gap-1 flex-wrap">
                <button
                  type="button"
                  onClick={() => setZakatType('FITRAH')}
                  className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-colors cursor-pointer ${
                    zakatType === 'FITRAH' ? 'bg-[#002B16] text-white' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Fitrah (Jiwa)
                </button>
                <button
                  type="button"
                  onClick={() => setZakatType('PENDAPATAN')}
                  className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-colors cursor-pointer ${
                    zakatType === 'PENDAPATAN' ? 'bg-[#002B16] text-white' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Pendapatan
                </button>
                <button
                  type="button"
                  onClick={() => setZakatType('TABUNGAN')}
                  className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-colors cursor-pointer ${
                    zakatType === 'TABUNGAN' ? 'bg-[#002B16] text-white' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Tabungan/Maal
                </button>
              </div>
            </div>

            {/* Zakat Fitrah Fields */}
            {zakatType === 'FITRAH' && (
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1.5">Jumlah Jiwa (Anggota Keluarga)</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={1}
                      max={12}
                      value={numSouls}
                      onChange={(e) => setNumSouls(Number(e.target.value))}
                      className="flex-1 accent-[#002B16] cursor-pointer"
                    />
                    <span className="w-12 text-center bg-gray-50 border border-gray-200 rounded-lg py-1 text-xs font-bold font-mono">
                      {numSouls} Orang
                    </span>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1.5">Nilai Setara Uang per Jiwa</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[40000, 45000, 50000].map((price) => (
                      <button
                        key={price}
                        type="button"
                        onClick={() => setPricePerSoul(price)}
                        className={`py-2 border rounded-xl text-xs font-bold font-mono transition-colors cursor-pointer ${
                          pricePerSoul === price
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                            : 'bg-white hover:bg-gray-50 text-gray-500 border-gray-200'
                        }`}
                      >
                        {formatIDR(price)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-100 flex items-center justify-between mt-4">
                  <div>
                    <span className="text-[10px] text-emerald-800 uppercase font-mono font-semibold">Total Zakat Fitrah</span>
                    <h4 className="text-lg font-bold font-mono text-[#002B16]">{formatIDR(fitrahTotal)}</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleApplyCalculatorResult(fitrahTotal, 'Zakat Fitrah', `${numSouls} Jiwa @ ${formatIDR(pricePerSoul)}`)}
                    className="px-4 py-2 bg-[#002B16] hover:bg-emerald-950 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Salurkan Sekarang</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            )}

            {/* Zakat Pendapatan Fields */}
            {zakatType === 'PENDAPATAN' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Gaji & Pendapatan Bulanan</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400 font-mono">Rp</span>
                      <input
                        type="number"
                        placeholder="Contoh: 10000000"
                        value={monthlySalary}
                        onChange={(e) => setMonthlySalary(e.target.value)}
                        className="w-full bg-gray-50 rounded-xl pl-9 pr-4 py-2 text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16] font-mono font-bold"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Pendapatan Lain / Bonus (Bulanan)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400 font-mono">Rp</span>
                      <input
                        type="number"
                        placeholder="Contoh: 1500000"
                        value={otherMonthlyIncome}
                        onChange={(e) => setOtherMonthlyIncome(e.target.value)}
                        className="w-full bg-gray-50 rounded-xl pl-9 pr-4 py-2 text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16] font-mono font-bold"
                      />
                    </div>
                  </div>
                </div>

                {/* Nisab Status box */}
                <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl space-y-1.5 text-[11px] text-gray-600">
                  <div className="flex justify-between">
                    <span>Nisab Pendapatan Bulanan (Setara 85g Emas / 12):</span>
                    <span className="font-bold font-mono text-gray-800">{formatIDR(monthlyNisabValue)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Pendapatan Terhitung:</span>
                    <span className="font-bold font-mono text-gray-800">{formatIDR(incomeCalculations.total)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-1 border-t border-gray-200/60">
                    <span>Status Kewajiban:</span>
                    <span className={`px-2 py-0.5 rounded font-bold uppercase tracking-wider text-[9px] ${
                      incomeCalculations.passesNisab 
                        ? 'bg-emerald-100 text-emerald-800' 
                        : 'bg-rose-100 text-rose-800'
                    }`}>
                      {incomeCalculations.passesNisab ? 'Wajib Zakat' : 'Belum Wajib Zakat'}
                    </span>
                  </div>
                </div>

                <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-100 flex items-center justify-between mt-4">
                  <div>
                    <span className="text-[10px] text-emerald-800 uppercase font-mono font-semibold">Zakat Pendapatan (2.5%)</span>
                    <h4 className="text-lg font-bold font-mono text-[#002B16]">{formatIDR(incomeCalculations.zakatDue)}</h4>
                  </div>
                  <button
                    type="button"
                    disabled={incomeCalculations.zakatDue <= 0}
                    onClick={() => handleApplyCalculatorResult(incomeCalculations.zakatDue, 'Zakat Maal', `Zakat Pendapatan dari total ${formatIDR(incomeCalculations.total)}`)}
                    className="px-4 py-2 bg-[#002B16] hover:bg-emerald-950 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <span>Salurkan Sekarang</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            )}

            {/* Zakat Tabungan Fields */}
            {zakatType === 'TABUNGAN' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Saldo Tabungan Mengendap (&gt;= 1 Tahun)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400 font-mono">Rp</span>
                      <input
                        type="number"
                        placeholder="Contoh: 120000000"
                        value={savingsBalance}
                        onChange={(e) => setSavingsBalance(e.target.value)}
                        className="w-full bg-gray-50 rounded-xl pl-9 pr-4 py-2 text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16] font-mono font-bold"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Emas, Surat Berharga & Saham</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400 font-mono">Rp</span>
                      <input
                        type="number"
                        placeholder="Contoh: 15000000"
                        value={savingsInvestment}
                        onChange={(e) => setSavingsInvestment(e.target.value)}
                        className="w-full bg-gray-50 rounded-xl pl-9 pr-4 py-2 text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16] font-mono font-bold"
                      />
                    </div>
                  </div>
                </div>

                {/* Nisab Status box */}
                <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl space-y-1.5 text-[11px] text-gray-600">
                  <div className="flex justify-between">
                    <span>Nisab Tabungan & Maal (85g Emas):</span>
                    <span className="font-bold font-mono text-gray-800">{formatIDR(nisabValue)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Simpanan & Harta:</span>
                    <span className="font-bold font-mono text-gray-800">{formatIDR(savingsCalculations.totalWealth)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-1 border-t border-gray-200/60">
                    <span>Status Kewajiban:</span>
                    <span className={`px-2 py-0.5 rounded font-bold uppercase tracking-wider text-[9px] ${
                      savingsCalculations.passesNisab 
                        ? 'bg-emerald-100 text-emerald-800' 
                        : 'bg-rose-100 text-rose-800'
                    }`}>
                      {savingsCalculations.passesNisab ? 'Wajib Zakat' : 'Belum Wajib Zakat'}
                    </span>
                  </div>
                </div>

                <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-100 flex items-center justify-between mt-4">
                  <div>
                    <span className="text-[10px] text-emerald-800 uppercase font-mono font-semibold">Zakat Tabungan & Maal (2.5%)</span>
                    <h4 className="text-lg font-bold font-mono text-[#002B16]">{formatIDR(savingsCalculations.zakatDue)}</h4>
                  </div>
                  <button
                    type="button"
                    disabled={savingsCalculations.zakatDue <= 0}
                    onClick={() => handleApplyCalculatorResult(savingsCalculations.zakatDue, 'Zakat Maal', `Zakat Tabungan dari total ${formatIDR(savingsCalculations.totalWealth)}`)}
                    className="px-4 py-2 bg-[#002B16] hover:bg-emerald-950 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <span>Salurkan Sekarang</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center gap-1.5 text-[10px] text-gray-400 font-mono">
            <Lock size={12} className="text-emerald-600" />
            <span>Kalkulator Syariah didasarkan pada fatwa DSN-MUI terbaru</span>
          </div>
        </div>

        {/* Digital Donation Form & Dynamic Simulator */}
        <div id="digital-donation-form" className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          {checkoutStep === 'FORM' && (
            <form onSubmit={handleInitiateDonation} className="space-y-3.5">
              <div>
                <h3 className="font-bold text-gray-800 text-sm flex items-center gap-1.5">
                  <QrCode size={16} className="text-[#C48F0E]" />
                  <span>Donasi Digital & Infak Online</span>
                </h3>
                <p className="text-[11px] text-gray-400">Bebas transfer sedekah/zakat tanpa uang tunai secara aman</p>
              </div>

              {/* Donor info */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Nama Donatur (Muzakki)</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Hamba Allah"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    className="w-full bg-gray-50 rounded-xl px-3 py-1.5 text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16]"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Nomor WhatsApp Donatur</label>
                  <input
                    type="text"
                    placeholder="Contoh: 081299887766"
                    value={donorPhone}
                    onChange={(e) => setDonorPhone(e.target.value)}
                    className="w-full bg-gray-50 rounded-xl px-3 py-1.5 text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16]"
                  />
                </div>
              </div>

              {/* Category & Amount */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Kategori Donasi</label>
                  <select
                    value={donationCategory}
                    onChange={(e) => setDonationCategory(e.target.value as CashCategory)}
                    className="w-full bg-gray-50 rounded-xl px-3 py-1.5 text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16] font-medium"
                  >
                    <option value="Sedekah">Sedekah</option>
                    <option value="Infak Umum">Infak Umum</option>
                    <option value="Zakat Fitrah">Zakat Fitrah</option>
                    <option value="Zakat Maal">Zakat Maal</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Nominal Donasi (Rp)</label>
                  <input
                    type="number"
                    required
                    placeholder="Masukkan jumlah..."
                    value={donationAmount}
                    onChange={(e) => setDonationAmount(e.target.value)}
                    className="w-full bg-gray-50 rounded-xl px-3 py-1.5 text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16] font-mono font-bold"
                  />
                </div>
              </div>

              {/* Payment channel selector */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Pilih Gerbang Pembayaran Digital</label>
                <div className="grid grid-cols-5 gap-2">
                  {[
                    { id: 'QRIS', label: 'QRIS Scan', icon: QrCode },
                    { id: 'BCA_VA', label: 'BCA VA', icon: CreditCard },
                    { id: 'BNI_VA', label: 'BNI VA', icon: CreditCard },
                    { id: 'GOPAY', label: 'GoPay', icon: Smartphone },
                    { id: 'DANA', label: 'DANA', icon: Smartphone }
                  ].map((chan) => {
                    const IconComp = chan.icon;
                    return (
                      <button
                        key={chan.id}
                        type="button"
                        onClick={() => setPaymentChannel(chan.id as any)}
                        className={`p-2 border rounded-xl flex flex-col items-center justify-center gap-1 transition-all ${
                          paymentChannel === chan.id
                            ? 'bg-[#002B16] text-[#C48F0E] border-transparent shadow-md'
                            : 'bg-white hover:bg-gray-50 text-gray-500 border-gray-100'
                        }`}
                      >
                        <IconComp size={16} />
                        <span className="text-[8px] font-bold whitespace-nowrap">{chan.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Memo */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 font-mono block mb-1">Pesan / Doa Terbaik Donatur (Opsional)</label>
                <input
                  type="text"
                  placeholder="Contoh: Semoga dilancarkan rezekinya dan menjadi berkah"
                  value={donationMemo}
                  onChange={(e) => setDonationMemo(e.target.value)}
                  className="w-full bg-gray-50 rounded-xl px-3 py-1.5 text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#002B16]"
                />
              </div>

              {/* Submit trigger checkout */}
              <button
                type="submit"
                className="w-full py-2 bg-[#C48F0E] hover:bg-[#a6790c] active:scale-[0.98] transition-all text-[#002B16] font-bold text-xs rounded-xl shadow-md"
              >
                Lanjutkan ke Pembayaran
              </button>
            </form>
          )}

          {/* Pending Payment simulator panel */}
          {checkoutStep === 'PENDING' && (
            <div className="flex flex-col items-center justify-center text-center p-6 space-y-4">
              <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center animate-bounce">
                <Hourglass size={24} />
              </div>
              
              <div>
                <span className="text-[10px] text-gray-400 uppercase tracking-widest block font-mono">Kode Tagihan Donasi</span>
                <span className="text-xs font-bold text-gray-500">{generatedTxId}</span>
                <h4 className="text-xl font-bold font-mono text-[#002B16] mt-1">
                  {formatIDR(Number(donationAmount))}
                </h4>
              </div>

              {/* Custom payment instructions based on channel */}
              {paymentChannel === 'QRIS' ? (
                <div className="flex flex-col items-center bg-gray-50 p-4 border border-gray-200 rounded-2xl max-w-[200px] shadow-sm">
                  <span className="text-[10px] font-mono font-bold text-gray-800 tracking-wider mb-2">QRIS DIGITAL MASJID</span>
                  {/* Visual QR Code Mock */}
                  <div className="w-36 h-36 border border-gray-300 p-2 bg-white rounded-lg relative flex items-center justify-center">
                    <div className="absolute inset-0 border-4 border-[#002B16] m-1 rounded"></div>
                    {/* Simulated visual QR blocks */}
                    <div className="grid grid-cols-4 gap-1.5 w-full h-full opacity-80">
                      {[...Array(16)].map((_, i) => (
                        <div key={i} className={`rounded-sm ${
                          i % 3 === 0 || i === 0 || i === 15 || i === 5 ? 'bg-gray-800' : 'bg-[#C48F0E]'
                        }`}></div>
                      ))}
                    </div>
                    {/* QR center logo */}
                    <div className="absolute w-8 h-8 rounded bg-white flex items-center justify-center border border-gray-200 shadow">
                      <svg className="w-5 h-5 text-[#002B16]" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
                      </svg>
                    </div>
                  </div>
                  <span className="text-[9px] text-gray-400 mt-2 block font-mono text-center">Scan QR dengan GoPay, OVO, ShopeePay, LinkAja, atau Mobile Banking</span>
                </div>
              ) : (
                <div className="bg-gray-50 p-4 border border-gray-200 rounded-2xl w-full text-left space-y-2">
                  <span className="text-[10px] uppercase font-mono font-bold text-gray-400 tracking-wider">Transfer Virtual Account</span>
                  <div className="flex justify-between items-center bg-white p-2.5 rounded-xl border border-gray-100">
                    <div>
                      <span className="text-[9px] text-gray-400 font-mono block">BANK TUJUAN</span>
                      <span className="text-xs font-bold text-gray-800">{paymentChannel === 'BCA_VA' ? 'BCA Virtual Account' : 'BNI Virtual Account'}</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-mono font-bold">PROSES</span>
                  </div>
                  <div className="flex justify-between items-center bg-white p-2.5 rounded-xl border border-gray-100">
                    <div>
                      <span className="text-[9px] text-gray-400 font-mono block">NOMOR REKENING VA</span>
                      <span className="text-sm font-bold font-mono tracking-wider text-gray-900">{virtualAccountNum}</span>
                    </div>
                    <button 
                      type="button"
                      onClick={() => alert('Nomor VA disalin ke clipboard (Simulasi)')}
                      className="text-[10px] text-[#C48F0E] font-bold hover:underline"
                    >
                      Salin
                    </button>
                  </div>
                </div>
              )}

              {/* Trigger simulation success button */}
              <div className="w-full space-y-2 pt-2">
                <button
                  type="button"
                  onClick={handleSimulatePaymentSuccess}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] transition-all text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/10"
                >
                  🟢 Simulasikan Pembayaran Sukses
                </button>
                <button
                  type="button"
                  onClick={() => setCheckoutStep('FORM')}
                  className="w-full py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-500 font-bold text-[10px] rounded-lg transition-colors"
                >
                  Batalkan Transaksi
                </button>
              </div>
            </div>
          )}

          {/* Checkout Success receipt overlay */}
          {checkoutStep === 'SUCCESS' && (
            <div className="flex flex-col items-center justify-center text-center p-6 space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle size={36} className="animate-pulse" />
              </div>

              <div>
                <h4 className="text-base font-bold text-gray-800 font-sans">Jazakumullah Khairan Katsiran</h4>
                <p className="text-xs text-gray-500 mt-1 max-w-[280px]">
                  Donasi digital Anda berhasil divalidasi dan dicatat otomatis dalam sistem transparansi SIMAS.
                </p>
              </div>

              <div className="w-full bg-gray-50 rounded-2xl border border-gray-100 p-4 text-left space-y-2.5 text-xs">
                <div className="flex justify-between items-center border-b border-gray-200/60 pb-1.5 font-sans">
                  <span className="font-bold text-gray-800">Kuitansi Infak Digital</span>
                  <span className="text-[10px] text-gray-400 font-mono font-bold">{generatedTxId}</span>
                </div>
                
                <div className="space-y-1.5 font-mono text-[11px] text-gray-600">
                  <div className="flex justify-between">
                    <span>Muzakki/Donatur:</span>
                    <span className="font-bold text-gray-800">{donorName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Kategori Alokasi:</span>
                    <span className="font-bold text-gray-800">{donationCategory}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Metode Bayar:</span>
                    <span className="font-bold text-gray-800">{paymentChannel}</span>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-gray-300 pt-1.5 text-xs">
                    <span className="font-sans font-bold text-gray-800">Total Terbayar:</span>
                    <span className="font-bold text-emerald-600">{formatIDR(Number(donationAmount))}</span>
                  </div>
                </div>
              </div>

              {/* Dynamic notification success indicator */}
              <div className="p-3 bg-sky-50 border border-sky-100 rounded-xl flex items-start gap-2 text-left text-[11px] text-sky-800 w-full">
                <MessageSquare size={16} className="text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">Notifikasi WhatsApp Otomatis:</span>
                  Pesan tanda terima & doa terkirim ke HP donatur, alert otomatis terkirim ke Ketua DKM (Lihat di Log Tray kanan).
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setDonorName('');
                  setDonorPhone('');
                  setDonationAmount('');
                  setDonationMemo('');
                  setCheckoutStep('FORM');
                }}
                className="w-full py-2 bg-[#002B16] hover:bg-emerald-950 text-white font-bold text-xs rounded-xl transition-colors"
              >
                Selesai / Lakukan Donasi Lain
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
