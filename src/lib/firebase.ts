import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';
import { 
  UserAccount, 
  Jamaah, 
  CashTransaction, 
  InventoryItem, 
  MosqueActivity, 
  Announcement, 
  WhatsAppLog, 
  MosqueSettings 
} from '../types';

const firebaseConfig = {
  projectId: "gen-lang-client-0376275056",
  appId: "1:660483210958:web:d5e3c0d07ea6364dcd9a9f",
  apiKey: "AIzaSyDiKM7d5xd3LXAO6PXwQS_lmU7ztpiH1m0",
  authDomain: "gen-lang-client-0376275056.firebaseapp.com",
  storageBucket: "gen-lang-client-0376275056.firebasestorage.app",
  messagingSenderId: "660483210958"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// Initialize Firestore with specific database ID
export const db = getFirestore(app, "ai-studio-integratedmosque-d6f8dd5c-6b44-4c6c-8bbd-f6af539ffa76");

// --- API Helpers for Real Serverless Firestore Sync ---

export interface MosqueListItem {
  id: string;
  name: string;
  city: string;
}

// Global Mosque List
export async function getMosquesList(): Promise<MosqueListItem[]> {
  try {
    const dRef = doc(db, "metadata", "mosques_list");
    const snap = await getDoc(dRef);
    if (snap.exists()) {
      return snap.data().items || [];
    }
  } catch (err) {
    console.error("Error reading mosques list:", err);
  }
  return [
    { id: 'daarul-falaah', name: 'Masjid Daarul Falaah', city: 'Jakarta Selatan' }
  ];
}

export async function saveMosquesList(list: MosqueListItem[]): Promise<void> {
  try {
    const dRef = doc(db, "metadata", "mosques_list");
    await setDoc(dRef, { items: list }, { merge: true });
  } catch (err) {
    console.error("Error saving mosques list:", err);
  }
}

// 1. Settings
export async function fetchSettings(mosqueId: string): Promise<MosqueSettings | null> {
  try {
    const dRef = doc(db, "settings", mosqueId);
    const snap = await getDoc(dRef);
    return snap.exists() ? (snap.data() as MosqueSettings) : null;
  } catch (err) {
    console.error("Error fetching settings:", err);
    return null;
  }
}

export async function updateSettings(mosqueId: string, settings: MosqueSettings): Promise<void> {
  try {
    const dRef = doc(db, "settings", mosqueId);
    await setDoc(dRef, settings, { merge: true });
  } catch (err) {
    console.error("Error updating settings:", err);
  }
}

// 2. Users
export async function fetchUsers(mosqueId: string): Promise<UserAccount[] | null> {
  try {
    const dRef = doc(db, "users", mosqueId);
    const snap = await getDoc(dRef);
    return snap.exists() ? (snap.data().list as UserAccount[]) : null;
  } catch (err) {
    console.error("Error fetching users:", err);
    return null;
  }
}

export async function updateUsers(mosqueId: string, users: UserAccount[]): Promise<void> {
  try {
    const dRef = doc(db, "users", mosqueId);
    await setDoc(dRef, { list: users });
  } catch (err) {
    console.error("Error updating users:", err);
  }
}

// 3. Jamaah
export async function fetchJamaah(mosqueId: string): Promise<Jamaah[] | null> {
  try {
    const dRef = doc(db, "jamaah", mosqueId);
    const snap = await getDoc(dRef);
    return snap.exists() ? (snap.data().list as Jamaah[]) : null;
  } catch (err) {
    console.error("Error fetching jamaah:", err);
    return null;
  }
}

export async function updateJamaah(mosqueId: string, jamaah: Jamaah[]): Promise<void> {
  try {
    const dRef = doc(db, "jamaah", mosqueId);
    await setDoc(dRef, { list: jamaah });
  } catch (err) {
    console.error("Error updating jamaah:", err);
  }
}

// 4. Transactions
export async function fetchTransactions(mosqueId: string): Promise<CashTransaction[] | null> {
  try {
    const dRef = doc(db, "transactions", mosqueId);
    const snap = await getDoc(dRef);
    return snap.exists() ? (snap.data().list as CashTransaction[]) : null;
  } catch (err) {
    console.error("Error fetching transactions:", err);
    return null;
  }
}

export async function updateTransactions(mosqueId: string, transactions: CashTransaction[]): Promise<void> {
  try {
    const dRef = doc(db, "transactions", mosqueId);
    await setDoc(dRef, { list: transactions });
  } catch (err) {
    console.error("Error updating transactions:", err);
  }
}

// 5. Inventory
export async function fetchInventory(mosqueId: string): Promise<InventoryItem[] | null> {
  try {
    const dRef = doc(db, "inventory", mosqueId);
    const snap = await getDoc(dRef);
    return snap.exists() ? (snap.data().list as InventoryItem[]) : null;
  } catch (err) {
    console.error("Error fetching inventory:", err);
    return null;
  }
}

export async function updateInventory(mosqueId: string, inventory: InventoryItem[]): Promise<void> {
  try {
    const dRef = doc(db, "inventory", mosqueId);
    await setDoc(dRef, { list: inventory });
  } catch (err) {
    console.error("Error updating inventory:", err);
  }
}

// 6. Activities
export async function fetchActivities(mosqueId: string): Promise<MosqueActivity[] | null> {
  try {
    const dRef = doc(db, "activities", mosqueId);
    const snap = await getDoc(dRef);
    return snap.exists() ? (snap.data().list as MosqueActivity[]) : null;
  } catch (err) {
    console.error("Error fetching activities:", err);
    return null;
  }
}

export async function updateActivities(mosqueId: string, activities: MosqueActivity[]): Promise<void> {
  try {
    const dRef = doc(db, "activities", mosqueId);
    await setDoc(dRef, { list: activities });
  } catch (err) {
    console.error("Error updating activities:", err);
  }
}

// 7. Announcements
export async function fetchAnnouncements(mosqueId: string): Promise<Announcement[] | null> {
  try {
    const dRef = doc(db, "announcements", mosqueId);
    const snap = await getDoc(dRef);
    return snap.exists() ? (snap.data().list as Announcement[]) : null;
  } catch (err) {
    console.error("Error fetching announcements:", err);
    return null;
  }
}

export async function updateAnnouncements(mosqueId: string, announcements: Announcement[]): Promise<void> {
  try {
    const dRef = doc(db, "announcements", mosqueId);
    await setDoc(dRef, { list: announcements });
  } catch (err) {
    console.error("Error updating announcements:", err);
  }
}

// 8. WhatsApp Logs
export async function fetchWaLogs(mosqueId: string): Promise<WhatsAppLog[] | null> {
  try {
    const dRef = doc(db, "wa_logs", mosqueId);
    const snap = await getDoc(dRef);
    return snap.exists() ? (snap.data().list as WhatsAppLog[]) : null;
  } catch (err) {
    console.error("Error fetching wa logs:", err);
    return null;
  }
}

export async function updateWaLogs(mosqueId: string, logs: WhatsAppLog[]): Promise<void> {
  try {
    const dRef = doc(db, "wa_logs", mosqueId);
    await setDoc(dRef, { list: logs });
  } catch (err) {
    console.error("Error updating wa logs:", err);
  }
}
