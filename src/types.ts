export type UserRole = 'ADMIN' | 'BENDAHARA' | 'PENGURUS' | 'JAMAAH';

export interface UserAccount {
  id: string;
  username: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: 'ACTIVE' | 'INACTIVE';
  password?: string;
}

export interface Jamaah {
  id: string;
  name: string;
  phone: string;
  address: string;
  gender: 'Laki-laki' | 'Perempuan';
  age: number;
  status: 'Aktif' | 'Pasif';
  lastContributionDate?: string;
}

export type CashFlowType = 'INCOME' | 'EXPENSE';
export type CashCategory = 'Infak Umum' | 'Infak Jumat' | 'Sedekah' | 'Zakat Fitrah' | 'Zakat Maal' | 'Operasional' | 'Pembangunan' | 'Sosial & Santunan' | 'Lain-lain';

export interface CashTransaction {
  id: string;
  date: string;
  type: CashFlowType;
  category: CashCategory;
  amount: number;
  description: string;
  pic: string; // Person In Charge
  sourceOrDestination: string; // Donator name or Supplier name
  paymentMethod: 'Tunai' | 'Transfer Bank' | 'E-Wallet' | 'QRIS';
  tags?: string[];
  isRecurring?: boolean;
  recurrenceFrequency?: 'weekly' | 'monthly';
  receiptUrl?: string;
  isReconciled?: boolean;
}

export interface ZakatPayment {
  id: string;
  date: string;
  type: 'Fitrah' | 'Maal' | 'Fidyah';
  name: string;
  phone: string;
  amount: number;
  calculationDetails: string; // e.g., "4 orang @ Rp 45.000" or "2.5% x Rp 100jt"
  status: 'SUCCESS' | 'PENDING';
}

export interface InventoryItem {
  id: string;
  name: string;
  code: string;
  quantity: number;
  unit: string;
  condition: 'Baik' | 'Rusak Ringan' | 'Rusak Berat';
  location: string;
  purchaseDate: string;
}

export interface MosqueActivity {
  id: string;
  title: string;
  speaker: string;
  date: string;
  time: string;
  location: string;
  type: 'Kajian Rutin' | 'Pengajian Bulanan' | 'Shalat Jumat' | 'TPA/TPQ' | 'Sosial';
  whatsappNotificationSent: boolean;
  attendedJamaahIds?: string[];
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  priority: 'Biasa' | 'Penting' | 'Mendesak';
  publisher: string;
}

export interface WhatsAppLog {
  id: string;
  timestamp: string;
  recipient: string;
  recipientPhone: string;
  message: string;
  status: 'SENT' | 'FAILED' | 'QUEUED';
  type: 'Donasi Baru' | 'Jadwal Kajian' | 'Pengingat Kas' | 'Umum';
}

export interface MosqueSettings {
  mosqueName: string;
  address: string;
  city: string;
  waGatewayKey: string;
  autoThankYouTemplate: string;
  autoLectureReminderTemplate: string;
  theme?: 'light' | 'dark';
  lowBalanceThreshold?: number;
}
