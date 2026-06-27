import { 
  CashTransaction, 
  Jamaah, 
  InventoryItem, 
  MosqueActivity, 
  Announcement, 
  UserAccount, 
  MosqueSettings,
  WhatsAppLog
} from './types';

export const initialSettings: MosqueSettings = {
  mosqueName: "Masjid Daarul Falaah",
  address: "Jl. Jati Padang Raya No. 42, Pasar Minggu",
  city: "Jakarta Selatan",
  waGatewayKey: "SIMAS-WA-KEY-88219X",
  autoThankYouTemplate: "Terima kasih kepada [NAMA_DONATUR] atas donasi/infak sebesar Rp [NOMINAL] untuk [KATEGORI] di Masjid Daarul Falaah - Jati Padang. Jazakumullah khairan katsiran. Semoga Allah SWT membalas dengan kebaikan berlipat ganda. Amin.",
  autoLectureReminderTemplate: "📢 UNDANGAN KAJIAN/PENGAJIAN BULANAN\nYth. Jamaah Masjid Daarul Falaah,\nHadirlah kajian *[JUDUL_KAJIAN]* bersama *[PEMBICARA]* pada:\n📅 Tanggal: [TANGGAL]\n⏰ Waktu: [WAKTU]\n📍 Lokasi: [LOKASI]\nMari ajak keluarga dan kerabat untuk mempererat tali silaturahmi. Wassalamu'alaikum Wr. Wb.",
  lowBalanceThreshold: 5000000
};

export const initialUsers: UserAccount[] = [
  {
    id: "user-1",
    username: "ahmad.dkm",
    name: "H. Ahmad Fauzi",
    email: "ahmad.fauzi@daarulfalaah.or.id",
    phone: "081234567890",
    role: "ADMIN",
    status: "ACTIVE",
    password: "admin123"
  },
  {
    id: "user-2",
    username: "budi.bendahara",
    name: "H. Budi Setiawan",
    email: "budi.setiawan@daarulfalaah.or.id",
    phone: "081398765432",
    role: "BENDAHARA",
    status: "ACTIVE",
    password: "bendahara123"
  },
  {
    id: "user-3",
    username: "sholeh.pengurus",
    name: "Ustadz Sholehuddin",
    email: "sholeh@daarulfalaah.or.id",
    phone: "085711223344",
    role: "PENGURUS",
    status: "ACTIVE",
    password: "pengurus123"
  },
  {
    id: "user-4",
    username: "jamaah.bambang",
    name: "Bambang Pamungkas",
    email: "bambang.p@gmail.com",
    phone: "089876543210",
    role: "JAMAAH",
    status: "ACTIVE",
    password: "jamaah123"
  }
];

export const initialJamaah: Jamaah[] = [
  {
    id: "j-1",
    name: "Bambang Pamungkas",
    phone: "089876543210",
    address: "Kav. Jati Padang No. 12",
    gender: "Laki-laki",
    age: 42,
    status: "Aktif",
    lastContributionDate: "2026-06-25"
  },
  {
    id: "j-2",
    name: "Hj. Siti Aminah",
    phone: "081299887766",
    address: "Gg. Musholla No. 5",
    gender: "Perempuan",
    age: 58,
    status: "Aktif",
    lastContributionDate: "2026-06-22"
  },
  {
    id: "j-3",
    name: "Agus Purwanto",
    phone: "087755443322",
    address: "Jl. Jati Padang Barat No. 15",
    gender: "Laki-laki",
    age: 35,
    status: "Aktif",
    lastContributionDate: "2026-06-20"
  },
  {
    id: "j-4",
    name: "Dewi Lestari",
    phone: "081511223344",
    address: "Komp. Kejaksaan Jati Padang C/10",
    gender: "Perempuan",
    age: 29,
    status: "Pasif",
    lastContributionDate: "2026-05-14"
  },
  {
    id: "j-5",
    name: "H. Ridwan Kamil",
    phone: "081200001111",
    address: "Jl. Jati Padang Baru No. 90",
    gender: "Laki-laki",
    age: 51,
    status: "Aktif",
    lastContributionDate: "2026-06-24"
  },
  {
    id: "j-6",
    name: "Rizky Ramadhan",
    phone: "085699881122",
    address: "Gg. Swadaya 3 No. 14",
    gender: "Laki-laki",
    age: 23,
    status: "Aktif",
    lastContributionDate: "2026-06-18"
  }
];

export const initialTransactions: CashTransaction[] = [
  // January 2026
  {
    id: "t-1",
    date: "2026-01-02",
    type: "INCOME",
    category: "Infak Umum",
    amount: 15000000,
    description: "Saldo Awal Kas Masjid 2026",
    pic: "H. Budi Setiawan",
    sourceOrDestination: "Kas Utama",
    paymentMethod: "Tunai",
    isReconciled: true
  },
  {
    id: "t-2",
    date: "2026-01-09",
    type: "INCOME",
    category: "Infak Jumat",
    amount: 4500000,
    description: "Kotak Infak Shalat Jumat Mingguan",
    pic: "Rizky Ramadhan",
    sourceOrDestination: "Kotak Infak Masjid",
    paymentMethod: "Tunai"
  },
  {
    id: "t-3",
    date: "2026-01-15",
    type: "EXPENSE",
    category: "Operasional",
    amount: 2500000,
    description: "Tagihan Listrik, Air & Wi-Fi Masjid",
    pic: "H. Budi Setiawan",
    sourceOrDestination: "PLN & PAM Jaya",
    paymentMethod: "Transfer Bank",
    receiptUrl: "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=800&auto=format&fit=crop"
  },
  {
    id: "t-4",
    date: "2026-01-16",
    type: "INCOME",
    category: "Infak Jumat",
    amount: 4800000,
    description: "Kotak Infak Shalat Jumat Mingguan",
    pic: "Rizky Ramadhan",
    sourceOrDestination: "Kotak Infak Masjid",
    paymentMethod: "Tunai"
  },
  {
    id: "t-5",
    date: "2026-01-20",
    type: "EXPENSE",
    category: "Operasional",
    amount: 1200000,
    description: "Insentif Marbot Masjid Bulan Januari",
    pic: "H. Ahmad Fauzi",
    sourceOrDestination: "Marbot Samsul",
    paymentMethod: "Tunai"
  },
  
  // February 2026
  {
    id: "t-6",
    date: "2026-02-06",
    type: "INCOME",
    category: "Infak Jumat",
    amount: 5100000,
    description: "Kotak Infak Shalat Jumat Mingguan",
    pic: "Rizky Ramadhan",
    sourceOrDestination: "Kotak Infak Masjid",
    paymentMethod: "Tunai"
  },
  {
    id: "t-7",
    date: "2026-02-12",
    type: "INCOME",
    category: "Sedekah",
    amount: 10000000,
    description: "Hamba Allah - Donasi Pembangunan Tempat Wudhu Baru",
    pic: "H. Ahmad Fauzi",
    sourceOrDestination: "Bapak H. Ridwan",
    paymentMethod: "Transfer Bank",
    tags: ["Renovasi", "Pembangunan"]
  },
  {
    id: "t-8",
    date: "2026-02-15",
    type: "EXPENSE",
    category: "Operasional",
    amount: 2700000,
    description: "Tagihan Listrik & PAM",
    pic: "H. Budi Setiawan",
    sourceOrDestination: "PLN & PAM",
    paymentMethod: "Transfer Bank"
  },
  {
    id: "t-9",
    date: "2026-02-25",
    type: "EXPENSE",
    category: "Pembangunan",
    amount: 8500000,
    description: "Pembelian Bahan Bangunan Wudhu Baru (Semen, Pasir, Keramik)",
    pic: "Ustadz Sholehuddin",
    sourceOrDestination: "TB Jaya Makmur",
    paymentMethod: "Transfer Bank",
    tags: ["Renovasi", "Pembangunan"],
    receiptUrl: "https://images.unsplash.com/photo-1543269865-cbf427effbad?w=800&auto=format&fit=crop"
  },

  // March 2026
  {
    id: "t-10",
    date: "2026-03-05",
    type: "INCOME",
    category: "Infak Umum",
    amount: 3500000,
    description: "Transfer Donatur Bulanan Masjid",
    pic: "H. Budi Setiawan",
    sourceOrDestination: "Donatur Tetap",
    paymentMethod: "Transfer Bank"
  },
  {
    id: "t-11",
    date: "2026-03-13",
    type: "INCOME",
    category: "Infak Jumat",
    amount: 5200000,
    description: "Kotak Infak Shalat Jumat",
    pic: "Rizky Ramadhan",
    sourceOrDestination: "Kotak Infak Masjid",
    paymentMethod: "Tunai"
  },
  {
    id: "t-12",
    date: "2026-03-15",
    type: "EXPENSE",
    category: "Operasional",
    amount: 2600000,
    description: "Tagihan Listrik & PAM",
    pic: "H. Budi Setiawan",
    sourceOrDestination: "PLN & PAM",
    paymentMethod: "Transfer Bank"
  },
  {
    id: "t-13",
    date: "2026-03-20",
    type: "EXPENSE",
    category: "Sosial & Santunan",
    amount: 3000000,
    description: "Santunan Anak Yatim RW 05 Jati Padang",
    pic: "Ustadz Sholehuddin",
    sourceOrDestination: "Anak Yatim RW 05",
    paymentMethod: "Tunai",
    tags: ["Santunan Yatim", "Sosial"],
    receiptUrl: "https://images.unsplash.com/photo-1450133064473-71024230f91b?w=800&auto=format&fit=crop"
  },

  // April 2026 (Ramadhan)
  {
    id: "t-14",
    date: "2026-04-03",
    type: "INCOME",
    category: "Sedekah",
    amount: 15000000,
    description: "Sponsor Kegiatan Buka Puasa Bersama Ramadhan",
    pic: "H. Ahmad Fauzi",
    sourceOrDestination: "CSR PT Berkah Mandiri",
    paymentMethod: "Transfer Bank",
    tags: ["Operasional", "Ramadhan"]
  },
  {
    id: "t-15",
    date: "2026-04-10",
    type: "INCOME",
    category: "Infak Umum",
    amount: 8750000,
    description: "Kotak Infak Tarawih Harian (Minggu 1)",
    pic: "Rizky Ramadhan",
    sourceOrDestination: "Jamaah Tarawih",
    paymentMethod: "Tunai"
  },
  {
    id: "t-16",
    date: "2026-04-15",
    type: "EXPENSE",
    category: "Sosial & Santunan",
    amount: 12000000,
    description: "Pengeluaran Buka Puasa Bersama (300 porsi/hari x 10 hari)",
    pic: "Ustadz Sholehuddin",
    sourceOrDestination: "Katering Barokah",
    paymentMethod: "Transfer Bank",
    tags: ["Operasional", "Ramadhan"]
  },
  {
    id: "t-17",
    date: "2026-04-25",
    type: "INCOME",
    category: "Zakat Fitrah",
    amount: 24500000,
    description: "Penerimaan Zakat Fitrah Jamaah",
    pic: "H. Budi Setiawan",
    sourceOrDestination: "Muzakki Masjid",
    paymentMethod: "Tunai"
  },
  {
    id: "t-18",
    date: "2026-04-28",
    type: "EXPENSE",
    category: "Sosial & Santunan",
    amount: 24500000,
    description: "Penyaluran Zakat Fitrah kepada Mustahik & Asnaf RW 05",
    pic: "H. Ahmad Fauzi",
    sourceOrDestination: "Mustahik RW 05",
    paymentMethod: "Tunai"
  },

  // May 2026
  {
    id: "t-19",
    date: "2026-05-08",
    type: "INCOME",
    category: "Infak Jumat",
    amount: 4900000,
    description: "Kotak Infak Shalat Jumat",
    pic: "Rizky Ramadhan",
    sourceOrDestination: "Kotak Infak Masjid",
    paymentMethod: "Tunai"
  },
  {
    id: "t-20",
    date: "2026-05-15",
    type: "EXPENSE",
    category: "Operasional",
    amount: 2400000,
    description: "Tagihan Listrik & Internet",
    pic: "H. Budi Setiawan",
    sourceOrDestination: "PLN & Telkom",
    paymentMethod: "Transfer Bank"
  },
  {
    id: "t-21",
    date: "2026-05-22",
    type: "EXPENSE",
    category: "Pembangunan",
    amount: 15000000,
    description: "DP Renovasi Sound System Ruang Utama",
    pic: "H. Ahmad Fauzi",
    sourceOrDestination: "Sinar Audio Jakarta",
    paymentMethod: "Transfer Bank"
  },
  {
    id: "t-22",
    date: "2026-05-28",
    type: "INCOME",
    category: "Zakat Maal",
    amount: 18000000,
    description: "Penerimaan Zakat Maal H. Agus Purwanto",
    pic: "H. Budi Setiawan",
    sourceOrDestination: "H. Agus Purwanto",
    paymentMethod: "Transfer Bank"
  },

  // June 2026 (Current Month)
  {
    id: "t-23",
    date: "2026-06-05",
    type: "INCOME",
    category: "Infak Umum",
    amount: 3200000,
    description: "Donasi Melalui QRIS Digital Jamaah Subuh",
    pic: "H. Budi Setiawan",
    sourceOrDestination: "Jamaah Subuh QRIS",
    paymentMethod: "QRIS"
  },
  {
    id: "t-24",
    date: "2026-06-12",
    type: "INCOME",
    category: "Infak Jumat",
    amount: 5400000,
    description: "Kotak Infak Shalat Jumat Mingguan",
    pic: "Rizky Ramadhan",
    sourceOrDestination: "Kotak Infak Masjid",
    paymentMethod: "Tunai"
  },
  {
    id: "t-25",
    date: "2026-06-15",
    type: "EXPENSE",
    category: "Operasional",
    amount: 2650000,
    description: "Tagihan Listrik & PAM Juni 2026",
    pic: "H. Budi Setiawan",
    sourceOrDestination: "PLN & PAM",
    paymentMethod: "Transfer Bank",
    isRecurring: true,
    recurrenceFrequency: "monthly"
  },
  {
    id: "t-26",
    date: "2026-06-19",
    type: "INCOME",
    category: "Infak Jumat",
    amount: 5120000,
    description: "Kotak Infak Shalat Jumat Mingguan",
    pic: "Rizky Ramadhan",
    sourceOrDestination: "Kotak Infak Masjid",
    paymentMethod: "Tunai",
    isRecurring: true,
    recurrenceFrequency: "weekly"
  },
  {
    id: "t-27",
    date: "2026-06-20",
    type: "INCOME",
    category: "Sedekah",
    amount: 1500000,
    description: "Sedekah Melalui Transfer Digital",
    pic: "H. Budi Setiawan",
    sourceOrDestination: "Hj. Siti Aminah",
    paymentMethod: "E-Wallet"
  },
  {
    id: "t-28",
    date: "2026-06-22",
    type: "EXPENSE",
    category: "Sosial & Santunan",
    amount: 1500000,
    description: "Bantuan Pengobatan Sakit Marbot Samsul",
    pic: "H. Ahmad Fauzi",
    sourceOrDestination: "Marbot Samsul",
    paymentMethod: "Tunai"
  },
  {
    id: "t-29",
    date: "2026-06-25",
    type: "INCOME",
    category: "Sedekah",
    amount: 2500000,
    description: "Sumbangan Al-Quran Baru untuk TPA",
    pic: "Ustadz Sholehuddin",
    sourceOrDestination: "Bambang Pamungkas",
    paymentMethod: "Transfer Bank"
  }
];

export const initialInventory: InventoryItem[] = [
  {
    id: "inv-1",
    name: "Wireless Microphone Shure SVX24",
    code: "INV-MC-001",
    quantity: 2,
    unit: "Unit",
    condition: "Baik",
    location: "Mimbar Utama",
    purchaseDate: "2025-08-10"
  },
  {
    id: "inv-2",
    name: "Air Conditioner Daikin 2 PK",
    code: "INV-AC-002",
    quantity: 6,
    unit: "Unit",
    condition: "Baik",
    location: "Ruang Utama Shalat",
    purchaseDate: "2024-03-22"
  },
  {
    id: "inv-3",
    name: "Vacuum Cleaner Karcher MV3",
    code: "INV-VC-003",
    quantity: 2,
    unit: "Unit",
    condition: "Baik",
    location: "Gudang Peralatan",
    purchaseDate: "2025-01-15"
  },
  {
    id: "inv-4",
    name: "Genset Honda 5000 Watt",
    code: "INV-GS-004",
    quantity: 1,
    unit: "Unit",
    condition: "Rusak Ringan",
    location: "Halaman Samping",
    purchaseDate: "2023-06-11"
  },
  {
    id: "inv-5",
    name: "Karpet Sajadah Turkiye Premium",
    code: "INV-KP-005",
    quantity: 15,
    unit: "Roll",
    condition: "Baik",
    location: "Ruang Utama Shalat",
    purchaseDate: "2025-05-02"
  },
  {
    id: "inv-6",
    name: "Papan Tulis Whiteboard TPA",
    code: "INV-WB-006",
    quantity: 3,
    unit: "Unit",
    condition: "Baik",
    location: "Ruang Belajar TPA",
    purchaseDate: "2024-10-05"
  }
];

export const initialActivities: MosqueActivity[] = [
  {
    id: "act-1",
    title: "Kajian Rutin Tafsir Al-Qur'an",
    speaker: "Ustadz Dr. KH. Ahzami Samiun Jazuli",
    date: "2026-06-28",
    time: "18:30 - 19:45 (Ba'da Maghrib)",
    location: "Ruang Utama Shalat",
    type: "Kajian Rutin",
    whatsappNotificationSent: true
  },
  {
    id: "act-2",
    title: "Pengajian Bulanan Jamaah & Santunan Yatim",
    speaker: "Ustadz Prof. Dr. Abdul Somad, Lc., MA.",
    date: "2026-07-05",
    time: "09:00 - 11:30 WIB",
    location: "Halaman Masjid Daarul Falaah",
    type: "Pengajian Bulanan",
    whatsappNotificationSent: false
  },
  {
    id: "act-3",
    title: "Khutbah & Shalat Jumat berjamaah",
    speaker: "Ustadz Prof. Dr. KH. Didin Hafidhuddin",
    date: "2026-07-03",
    time: "11:50 - 12:45 WIB",
    location: "Ruang Utama Shalat",
    type: "Shalat Jumat",
    whatsappNotificationSent: true
  },
  {
    id: "act-4",
    title: "Kelas Mengaji & Tahfidz Anak TPA",
    speaker: "Ustadz Sholehuddin & Tim Asatidz",
    date: "2026-06-29",
    time: "16:00 - 17:15 (Ba'da Ashar)",
    location: "Teras Samping & Ruang TPA",
    type: "TPA/TPQ",
    whatsappNotificationSent: false
  },
  {
    id: "act-5",
    title: "Kajian Subuh Fiqih Kontemporer",
    speaker: "Ustadz Wijayanto",
    date: "2026-07-12",
    time: "05:00 - 06:15 WIB",
    location: "Ruang Utama Shalat",
    type: "Kajian Rutin",
    whatsappNotificationSent: false
  }
];

export const initialAnnouncements: Announcement[] = [
  {
    id: "ann-1",
    title: "Laporan Zakat Fitrah 1447 H / 2026 M",
    content: "Alhamdulillah, panitia zakat fitrah Masjid Daarul Falaah telah mendistribusikan total Rp 24.500.000 zakat fitrah kepada 185 mustahik yang berada di lingkungan RW 05 Jati Padang. Kami ucapkan Jazakumullah kepada seluruh muzakki.",
    date: "2026-05-02",
    priority: "Penting",
    publisher: "H. Ahmad Fauzi"
  },
  {
    id: "ann-2",
    title: "Renovasi Sound System Utama Masjid",
    content: "Diinfokan kepada segenap jamaah bahwa mulai senin depan akan dilakukan renovasi serta kalibrasi sound system ruang utama masjid demi kenyamanan mendengar khutbah dan pengajian. Mohon permaklumannya atas ketidaknyamanan selama proses pengerjaan.",
    date: "2026-06-24",
    priority: "Biasa",
    publisher: "Ustadz Sholehuddin"
  },
  {
    id: "ann-3",
    title: "Penerimaan Donasi Hewan Kurban 1447 H",
    content: "Panitia Qurban Masjid Daarul Falaah Jati Padang membuka pendaftaran donasi & titipan hewan kurban Idul Adha 1447H. Tersedia paket Sapi Kolektif (7 orang) seharga Rp 4.200.000/orang atau Kambing Mandiri mulai Rp 3.500.000. Hubungi Sekretariat DKM.",
    date: "2026-06-25",
    priority: "Mendesak",
    publisher: "H. Ahmad Fauzi"
  }
];

export const initialWhatsAppLogs: WhatsAppLog[] = [
  {
    id: "wa-1",
    timestamp: "2026-06-25T14:32:00",
    recipient: "Bambang Pamungkas",
    recipientPhone: "089876543210",
    message: "Terima kasih kepada Bambang Pamungkas atas donasi/infak sebesar Rp 2.500.000 untuk Sedekah (Al-Quran Baru) di Masjid Daarul Falaah - Jati Padang. Jazakumullah khairan katsiran. Semoga Allah SWT membalas dengan kebaikan berlipat ganda. Amin.",
    status: "SENT",
    type: "Donasi Baru"
  },
  {
    id: "wa-2",
    timestamp: "2026-06-24T09:15:00",
    recipient: "Grup WA Pengurus DKM",
    recipientPhone: "081234567890",
    message: "📢 NOTIFIKASI DONASI BARU\nBendahara menginfokan masuk donasi transfer dari Hj. Siti Aminah sebesar Rp 1.500.000 untuk Sedekah. Kas saat ini: Rp 46.870.000. Mohon divalidasi.",
    status: "SENT",
    type: "Donasi Baru"
  },
  {
    id: "wa-3",
    timestamp: "2026-06-25T18:00:00",
    recipient: "Database Jamaah (6)",
    recipientPhone: "Broadcast",
    message: "📢 UNDANGAN KAJIAN/PENGAJIAN BULANAN\nYth. Jamaah Masjid Daarul Falaah,\nHadirlah kajian *Kajian Rutin Tafsir Al-Qur'an* bersama *Ustadz Dr. KH. Ahzami Samiun Jazuli* pada:\n📅 Tanggal: 2026-06-28\n⏰ Waktu: 18:30 - 19:45 (Ba'da Maghrib)\n📍 Lokasi: Ruang Utama Shalat\nMari ajak keluarga dan kerabat untuk mempererat tali silaturahmi. Wassalamu'alaikum Wr. Wb.",
    status: "SENT",
    type: "Jadwal Kajian"
  }
];
