import React, { useState, useRef } from 'react';
import { QrCode, Printer, X, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';

interface CetakBarcodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  mosqueName: string;
  address: string;
  city: string;
}

export default function CetakBarcodeModal({
  isOpen,
  onClose,
  mosqueName,
  address,
  city
}: CetakBarcodeModalProps) {
  const [amountType, setAmountType] = useState<'bebas' | 'nominal'>('bebas');
  const [nominalAmount, setNominalAmount] = useState<number>(50000);
  const [category, setCategory] = useState<string>('Infak Umum / Operasional');
  const [customText, setCustomText] = useState<string>('Semoga berkah dan menjadi amal jariyah yang terus mengalir.');
  const [isGenerating, setIsGenerating] = useState(false);

  if (!isOpen) return null;

  // Format IDR Helper
  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(num);
  };

  // Generate QRIS string simulation (Indonesian QR Standard)
  const qrisPayload = () => {
    const cleanMosque = mosqueName.substring(0, 15).toUpperCase().replace(/[^A-Z0-9]/g, '');
    const cleanCity = city.substring(0, 10).toUpperCase().replace(/[^A-Z0-9]/g, '');
    const amountStr = amountType === 'nominal' ? `5406${nominalAmount}` : '5400';
    return `00020101021226300016ID.CO.QRIS.WWW0118936005220000000000203003001520400005303360${amountStr}5802ID59${cleanMosque.length.toString().padStart(2, '0')}${cleanMosque}60${cleanCity.length.toString().padStart(2, '0')}${cleanCity}6304F2F1`;
  };

  // 100% Free Public QR Code Generator API with no-auth required
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=350x350&data=${encodeURIComponent(qrisPayload())}&color=002B16&bgcolor=FFFFFF`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4 overflow-y-auto print:p-0 print:bg-white print:backdrop-blur-none">
      
      {/* Container Box */}
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 overflow-hidden print:shadow-none print:rounded-none print:max-w-full print:block">
        
        {/* Left Side: Customization Form (Hidden during printing) */}
        <div className="md:col-span-5 p-6 border-r border-gray-100 flex flex-col justify-between print:hidden">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-[#002B16] flex items-center justify-center">
                  <QrCode size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-xs text-gray-800 uppercase tracking-wider">Generator Barcode</h3>
                  <p className="text-[10px] text-gray-400 font-mono">Infak QRIS Otomatis</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="w-6 h-6 rounded-full bg-gray-50 hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={14} />
              </button>
            </div>

            <p className="text-[11px] text-gray-500 mb-4">
              Buat poster barcode infak khusus untuk ditempel di mading masjid, kotak amal, atau dibagikan ke grup jamaah.
            </p>

            <div className="space-y-3">
              {/* Category */}
              <div>
                <label className="text-[9px] font-bold uppercase text-gray-400 font-mono block mb-1">Kategori Peruntukan Infak</label>
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-700 font-medium focus:outline-none focus:ring-1 focus:ring-[#002B16]"
                >
                  <option value="Infak Umum & Operasional">🕌 Infak Umum & Operasional</option>
                  <option value="Pembangunan & Renovasi Masjid">🏗️ Pembangunan & Renovasi</option>
                  <option value="Sedekah Anak Yatim & Dhuafa">👶 Anak Yatim & Dhuafa</option>
                  <option value="Dana Kegiatan Syiar & Dakwah">📢 Syiar & Dakwah Kajian</option>
                  <option value="Kas Zakat Fitrah / Maal">🌾 Zakat Fitrah / Maal</option>
                </select>
              </div>

              {/* Amount Type */}
              <div>
                <label className="text-[9px] font-bold uppercase text-gray-400 font-mono block mb-1">Jenis Nominal Infak</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAmountType('bebas')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all ${
                      amountType === 'bebas'
                        ? 'bg-[#002B16] text-white border-[#002B16]'
                        : 'bg-gray-50 text-gray-500 border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    Nominal Bebas
                  </button>
                  <button
                    type="button"
                    onClick={() => setAmountType('nominal')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all ${
                      amountType === 'nominal'
                        ? 'bg-[#002B16] text-white border-[#002B16]'
                        : 'bg-gray-50 text-gray-500 border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    Nominal Tetap (QRIS)
                  </button>
                </div>
              </div>

              {/* Fixed nominal input */}
              {amountType === 'nominal' && (
                <div>
                  <label className="text-[9px] font-bold uppercase text-gray-400 font-mono block mb-1">Nominal Tetap (Rp)</label>
                  <div className="grid grid-cols-4 gap-1.5 mb-1.5">
                    {[10000, 20000, 50000, 100000].map(val => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setNominalAmount(val)}
                        className={`py-1 text-[10px] font-bold rounded-lg border transition-all ${
                          nominalAmount === val
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-400'
                            : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        {val / 1000}k
                      </button>
                    ))}
                  </div>
                  <input
                    type="number"
                    value={nominalAmount}
                    onChange={(e) => setNominalAmount(Math.max(1000, Number(e.target.value)))}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs text-gray-700 font-mono focus:outline-none"
                    placeholder="Masukkan nominal rupiah"
                  />
                </div>
              )}

              {/* Subtext / Note */}
              <div>
                <label className="text-[9px] font-bold uppercase text-gray-400 font-mono block mb-1">Pesan / Doa di Poster</label>
                <textarea
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs text-gray-700 font-medium focus:outline-none h-16 resize-none"
                  placeholder="Doa untuk donatur..."
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 mt-4 space-y-2">
            <button
              onClick={handlePrint}
              className="w-full bg-[#002B16] hover:bg-emerald-950 active:scale-95 text-white py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-950/20 cursor-pointer"
            >
              <Printer size={15} />
              <span>Cetak / Simpan PDF</span>
            </button>
            <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
              <AlertCircle size={12} className="text-[#C48F0E] shrink-0" />
              <span>Gunakan browser print (Ctrl+P / Cmd+P) untuk menyimpan sebagai PDF.</span>
            </div>
          </div>
        </div>

        {/* Right Side: Print Canvas / Live Poster Preview */}
        <div className="md:col-span-7 bg-gray-100 p-6 flex items-center justify-center print:bg-white print:p-0 print:block">
          
          {/* Printable Poster Area */}
          <div 
            id="print-poster"
            className="bg-white w-full max-w-[420px] aspect-[1/1.4] rounded-2xl shadow-lg border border-gray-200 p-6 flex flex-col justify-between items-center text-center relative overflow-hidden print:shadow-none print:border-none print:rounded-none print:max-w-full print:w-full print:h-screen print:p-8"
          >
            {/* Top decorative banner */}
            <div className="absolute top-0 inset-x-0 h-4 bg-gradient-to-r from-[#002B16] via-[#C48F0E] to-[#002B16]"></div>
            
            {/* Header */}
            <div className="mt-2">
              <div className="flex justify-center items-center gap-2 mb-1.5">
                <span className="w-6 h-6 rounded bg-[#002B16] flex items-center justify-center text-white">
                  <svg className="w-4 h-4 text-[#C48F0E]" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2L13.5 5.5L17 7L13.5 8.5L12 12L10.5 8.5L7 7L10.5 5.5L12 2Z" fill="currentColor"/>
                    <path d="M4 22V13C4 10.5 6.5 8 12 8C17.5 8 20 10.5 20 13V22H4Z" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </span>
                <span className="text-[10px] font-bold tracking-widest text-[#002B16] font-mono">GERBANG INFAK DIGITAL</span>
              </div>
              
              <h2 className="text-base font-bold text-[#002B16] uppercase leading-tight tracking-tight px-2">{mosqueName}</h2>
              <p className="text-[10px] text-[#C48F0E] font-bold uppercase tracking-wider">{category}</p>
              <p className="text-[9px] text-gray-400 font-medium italic mt-0.5">{address}, {city}</p>
            </div>

            {/* QR IS Frame */}
            <div className="my-3 border-2 border-[#002B16] p-3 rounded-2xl bg-white flex flex-col items-center shadow-inner relative max-w-[240px]">
              {/* QR Logo badges inside */}
              <div className="absolute top-[-8px] bg-white px-2.5 text-[9px] font-bold text-[#002B16] border border-[#002B16] rounded-full font-mono flex items-center gap-1">
                <span>QRIS LPT</span>
              </div>

              {/* QR Image */}
              <img 
                src={qrCodeUrl} 
                alt="Infak QRIS Barcode" 
                referrerPolicy="no-referrer"
                className="w-44 h-44 aspect-square transition-opacity duration-300"
              />

              {/* QR Footer inside */}
              <div className="mt-1 text-[8px] font-bold font-mono text-emerald-950 uppercase tracking-widest flex items-center gap-1">
                <span>NMID : ID102026031234</span>
              </div>
            </div>

            {/* Nominal Display */}
            <div>
              <div className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Nominal Saluran Amal</div>
              <div className="text-lg font-extrabold text-[#002B16] tracking-tight bg-emerald-50 border border-emerald-100 px-4 py-1.5 rounded-full inline-block mt-0.5">
                {amountType === 'bebas' ? 'Nominal Bebas (Sukarela)' : formatIDR(nominalAmount)}
              </div>
            </div>

            {/* Footer info & verses */}
            <div className="space-y-1 bg-gray-50 rounded-xl p-3 border border-gray-100 max-w-[340px]">
              <p className="text-[8px] text-emerald-900 font-semibold italic">
                "Sesungguhnya orang-orang yang bersedekah baik laki-laki maupun perempuan dan meminjamkan kepada Allah pinjaman yang baik, niscaya akan dilipatgandakan (pembayarannya) kepada mereka; dan bagi mereka pahala yang banyak." (QS. Al-Hadid: 18)
              </p>
              <div className="h-px bg-gray-200 my-1"></div>
              <p className="text-[9px] font-semibold text-gray-700 leading-tight">
                {customText || 'Semoga berkah dan menjadi amal jariyah yang terus mengalir.'}
              </p>
            </div>

            {/* System authenticity footer */}
            <div className="flex items-center justify-between w-full border-t border-dashed border-gray-200 pt-2 text-[8px] font-mono text-gray-400">
              <span>Platform KDS-SIMAS</span>
              <span>Lembaga Akreditasi Kas Masjid Mandiri</span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
