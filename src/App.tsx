import { useState, useEffect, useRef } from 'react';
import { 
  Menu, 
  MessageSquare, 
  Bell, 
  Clock, 
  ChevronRight, 
  ShieldCheck, 
  LogOut, 
  User,
  Heart,
  HelpCircle,
  TrendingUp
} from 'lucide-react';

import Sidebar from './components/Sidebar';
import WhatsAppLogPanel from './components/WhatsAppLogPanel';
import LoginScreen from './components/LoginScreen';
import DashboardTab from './components/DashboardTab';
import KeuanganTab from './components/KeuanganTab';
import ZakatTab from './components/ZakatTab';
import JamaahTab from './components/JamaahTab';
import FasilitasTab from './components/FasilitasTab';
import PengumumanTab from './components/PengumumanTab';
import PenggunaTab from './components/PenggunaTab';
import PengaturanTab from './components/PengaturanTab';
import CetakBarcodeModal from './components/CetakBarcodeModal';

import { 
  getMosquesList,
  saveMosquesList,
  fetchSettings,
  updateSettings,
  fetchUsers,
  updateUsers,
  fetchJamaah,
  updateJamaah,
  fetchTransactions,
  updateTransactions,
  fetchInventory,
  updateInventory,
  fetchActivities,
  updateActivities,
  fetchAnnouncements,
  updateAnnouncements,
  fetchWaLogs,
  updateWaLogs
} from './lib/firebase';

import { 
  UserAccount, 
  UserRole, 
  Jamaah, 
  CashTransaction, 
  InventoryItem, 
  MosqueActivity, 
  Announcement, 
  WhatsAppLog, 
  MosqueSettings 
} from './types';

import { 
  initialSettings, 
  initialUsers, 
  initialJamaah, 
  initialTransactions, 
  initialInventory, 
  initialActivities, 
  initialAnnouncements, 
  initialWhatsAppLogs 
} from './initialData';

export default function App() {
  // --- MULTI-TENANT WORKSPACE STATES ---
  const [mosquesList, setMosquesList] = useState<{ id: string; name: string; city: string }[]>(() => {
    const cached = localStorage.getItem('simas_mosque_list');
    return cached ? JSON.parse(cached) : [
      { id: 'daarul-falaah', name: 'Masjid Daarul Falaah', city: 'Jakarta Selatan' }
    ];
  });

  const [currentMosqueId, setCurrentMosqueId] = useState<string>(() => {
    return localStorage.getItem('simas_active_mosque_id') || 'daarul-falaah';
  });

  const [loggedInUser, setLoggedInUser] = useState<UserAccount | null>(() => {
    const cached = localStorage.getItem('simas_logged_in_user');
    return cached ? JSON.parse(cached) : null;
  });

  // Active workspace-specific datasets
  const [settings, setSettings] = useState<MosqueSettings>(initialSettings);
  const [users, setUsers] = useState<UserAccount[]>(initialUsers);
  const [jamaahList, setJamaahList] = useState<Jamaah[]>(initialJamaah);
  const [transactions, setTransactions] = useState<CashTransaction[]>(initialTransactions);
  const [inventory, setInventory] = useState<InventoryItem[]>(initialInventory);
  const [activities, setActivities] = useState<MosqueActivity[]>(initialActivities);
  const [announcements, setAnnouncements] = useState<Announcement[]>(initialAnnouncements);
  const [whatsAppLogs, setWhatsAppLogs] = useState<WhatsAppLog[]>(initialWhatsAppLogs);

  // Navigation and UI control
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [currentUserRole, setCurrentUserRole] = useState<UserRole>('ADMIN');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isWhatsAppLogOpen, setIsWhatsAppLogOpen] = useState(false);
  const [isBarcodeModalOpen, setIsBarcodeModalOpen] = useState(false);

  // Simulated live clock matching June 2026
  const [simulatedTime, setSimulatedTime] = useState('');

  // Safeguard ref to prevent old data overwrites during workspace transition
  const loadedMosqueIdRef = useRef<string>('');

  // Save list and workspace active markers
  useEffect(() => {
    localStorage.setItem('simas_mosque_list', JSON.stringify(mosquesList));
    saveMosquesList(mosquesList);
  }, [mosquesList]);

  useEffect(() => {
    localStorage.setItem('simas_active_mosque_id', currentMosqueId);
  }, [currentMosqueId]);

  useEffect(() => {
    if (loggedInUser) {
      localStorage.setItem('simas_logged_in_user', JSON.stringify(loggedInUser));
      setCurrentUserRole(loggedInUser.role);
    } else {
      localStorage.removeItem('simas_logged_in_user');
    }
  }, [loggedInUser]);

  // Initial load of mosquesList from Firebase Firestore on startup
  useEffect(() => {
    getMosquesList().then(list => {
      if (list && list.length > 0) {
        setMosquesList(list);
      }
    });
  }, []);

  // Dynamic loader effect triggered when selected workspace changes
  useEffect(() => {
    if (!currentMosqueId) return;

    let active = true;

    // Fast-loading from offline cache (local storage)
    const cachedSettings = localStorage.getItem(`simas_settings_${currentMosqueId}`);
    if (cachedSettings) setSettings(JSON.parse(cachedSettings));
    else if (currentMosqueId === 'daarul-falaah') setSettings(initialSettings);

    const cachedUsers = localStorage.getItem(`simas_users_${currentMosqueId}`);
    if (cachedUsers) setUsers(JSON.parse(cachedUsers));
    else if (currentMosqueId === 'daarul-falaah') setUsers(initialUsers);

    const cachedJamaah = localStorage.getItem(`simas_jamaah_${currentMosqueId}`);
    if (cachedJamaah) setJamaahList(JSON.parse(cachedJamaah));
    else if (currentMosqueId === 'daarul-falaah') setJamaahList(initialJamaah);

    const cachedTx = localStorage.getItem(`simas_transactions_${currentMosqueId}`);
    if (cachedTx) setTransactions(JSON.parse(cachedTx));
    else if (currentMosqueId === 'daarul-falaah') setTransactions(initialTransactions);

    const cachedInv = localStorage.getItem(`simas_inventory_${currentMosqueId}`);
    if (cachedInv) setInventory(JSON.parse(cachedInv));
    else if (currentMosqueId === 'daarul-falaah') setInventory(initialInventory);

    const cachedAct = localStorage.getItem(`simas_activities_${currentMosqueId}`);
    if (cachedAct) setActivities(JSON.parse(cachedAct));
    else if (currentMosqueId === 'daarul-falaah') setActivities(initialActivities);

    const cachedAnn = localStorage.getItem(`simas_announcements_${currentMosqueId}`);
    if (cachedAnn) setAnnouncements(JSON.parse(cachedAnn));
    else if (currentMosqueId === 'daarul-falaah') setAnnouncements(initialAnnouncements);

    const cachedWa = localStorage.getItem(`simas_wa_logs_${currentMosqueId}`);
    if (cachedWa) setWhatsAppLogs(JSON.parse(cachedWa));
    else if (currentMosqueId === 'daarul-falaah') setWhatsAppLogs(initialWhatsAppLogs);

    // Fetch fresh values from Firebase Firestore in background
    const loadFirebaseData = async () => {
      try {
        const [fS, fU, fJ, fT, fI, fA, fAn, fW] = await Promise.all([
          fetchSettings(currentMosqueId),
          fetchUsers(currentMosqueId),
          fetchJamaah(currentMosqueId),
          fetchTransactions(currentMosqueId),
          fetchInventory(currentMosqueId),
          fetchActivities(currentMosqueId),
          fetchAnnouncements(currentMosqueId),
          fetchWaLogs(currentMosqueId)
        ]);

        if (!active) return;

        if (fS) {
          setSettings(fS);
          localStorage.setItem(`simas_settings_${currentMosqueId}`, JSON.stringify(fS));
        } else {
          const found = mosquesList.find(m => m.id === currentMosqueId);
          const defaultSettings = currentMosqueId === 'daarul-falaah' ? initialSettings : {
            mosqueName: found?.name || "Masjid Baru",
            address: "Alamat belum diatur",
            city: found?.city || "Kota Baru",
            waGatewayKey: 'SIMAS-WA-' + Math.floor(100000 + Math.random() * 900000),
            autoThankYouTemplate: `Terima kasih kepada [NAMA_DONATUR] atas donasi/infak sebesar Rp [NOMINAL] untuk [KATEGORI] di ${found?.name || "Masjid Baru"}. Jazakumullah khairan katsiran. Semoga Allah SWT membalas dengan kebaikan berlipat ganda. Amin.`,
            autoLectureReminderTemplate: "📢 UNDANGAN KAJIAN/PENGAJIAN BULANAN\nYth. Jamaah,\nHadirlah kajian *[JUDUL_KAJIAN]* bersama *[PEMBICARA]* pada:\n📅 Tanggal: [TANGGAL]\n⏰ Waktu: [WAKTU]\n📍 Lokasi: [LOKASI]\nMari ajak keluarga dan kerabat untuk mempererat tali silaturahmi. Wassalamu'alaikum Wr. Wb."
          };
          setSettings(defaultSettings);
          await updateSettings(currentMosqueId, defaultSettings);
        }

        if (fU) {
          setUsers(fU);
          localStorage.setItem(`simas_users_${currentMosqueId}`, JSON.stringify(fU));
        } else {
          const defaultUsers = currentMosqueId === 'daarul-falaah' ? initialUsers : [];
          setUsers(defaultUsers);
          await updateUsers(currentMosqueId, defaultUsers);
        }

        if (fJ) {
          setJamaahList(fJ);
          localStorage.setItem(`simas_jamaah_${currentMosqueId}`, JSON.stringify(fJ));
        } else {
          const defaultJamaah = currentMosqueId === 'daarul-falaah' ? initialJamaah : [];
          setJamaahList(defaultJamaah);
          await updateJamaah(currentMosqueId, defaultJamaah);
        }

        if (fT) {
          setTransactions(fT);
          localStorage.setItem(`simas_transactions_${currentMosqueId}`, JSON.stringify(fT));
        } else {
          const defaultTx = currentMosqueId === 'daarul-falaah' ? initialTransactions : [];
          setTransactions(defaultTx);
          await updateTransactions(currentMosqueId, defaultTx);
        }

        if (fI) {
          setInventory(fI);
          localStorage.setItem(`simas_inventory_${currentMosqueId}`, JSON.stringify(fI));
        } else {
          const defaultInv = currentMosqueId === 'daarul-falaah' ? initialInventory : [];
          setInventory(defaultInv);
          await updateInventory(currentMosqueId, defaultInv);
        }

        if (fA) {
          setActivities(fA);
          localStorage.setItem(`simas_activities_${currentMosqueId}`, JSON.stringify(fA));
        } else {
          const defaultActivities = currentMosqueId === 'daarul-falaah' ? initialActivities : [];
          setActivities(defaultActivities);
          await updateActivities(currentMosqueId, defaultActivities);
        }

        if (fAn) {
          setAnnouncements(fAn);
          localStorage.setItem(`simas_announcements_${currentMosqueId}`, JSON.stringify(fAn));
        } else {
          const defaultAnn = currentMosqueId === 'daarul-falaah' ? initialAnnouncements : [];
          setAnnouncements(defaultAnn);
          await updateAnnouncements(currentMosqueId, defaultAnn);
        }

        if (fW) {
          setWhatsAppLogs(fW);
          localStorage.setItem(`simas_wa_logs_${currentMosqueId}`, JSON.stringify(fW));
        } else {
          const defaultWa = currentMosqueId === 'daarul-falaah' ? initialWhatsAppLogs : [];
          setWhatsAppLogs(defaultWa);
          await updateWaLogs(currentMosqueId, defaultWa);
        }

        loadedMosqueIdRef.current = currentMosqueId;
      } catch (err) {
        console.error("Firebase load failed, continuing with offline cache:", err);
      }
    };

    loadFirebaseData();
    loadedMosqueIdRef.current = currentMosqueId;

    return () => {
      active = false;
    };
  }, [currentMosqueId]);

  // Dynamic savers to update local cache and real serverless database (Firebase)
  useEffect(() => {
    if (currentMosqueId && loadedMosqueIdRef.current === currentMosqueId) {
      localStorage.setItem(`simas_settings_${currentMosqueId}`, JSON.stringify(settings));
      updateSettings(currentMosqueId, settings);
    }
  }, [settings, currentMosqueId]);

  useEffect(() => {
    if (currentMosqueId && loadedMosqueIdRef.current === currentMosqueId) {
      localStorage.setItem(`simas_users_${currentMosqueId}`, JSON.stringify(users));
      updateUsers(currentMosqueId, users);
    }
  }, [users, currentMosqueId]);

  useEffect(() => {
    if (currentMosqueId && loadedMosqueIdRef.current === currentMosqueId) {
      localStorage.setItem(`simas_jamaah_${currentMosqueId}`, JSON.stringify(jamaahList));
      updateJamaah(currentMosqueId, jamaahList);
    }
  }, [jamaahList, currentMosqueId]);

  useEffect(() => {
    if (currentMosqueId && loadedMosqueIdRef.current === currentMosqueId) {
      localStorage.setItem(`simas_transactions_${currentMosqueId}`, JSON.stringify(transactions));
      updateTransactions(currentMosqueId, transactions);
    }
  }, [transactions, currentMosqueId]);

  useEffect(() => {
    if (currentMosqueId && loadedMosqueIdRef.current === currentMosqueId) {
      localStorage.setItem(`simas_inventory_${currentMosqueId}`, JSON.stringify(inventory));
      updateInventory(currentMosqueId, inventory);
    }
  }, [inventory, currentMosqueId]);

  useEffect(() => {
    if (currentMosqueId && loadedMosqueIdRef.current === currentMosqueId) {
      localStorage.setItem(`simas_activities_${currentMosqueId}`, JSON.stringify(activities));
      updateActivities(currentMosqueId, activities);
    }
  }, [activities, currentMosqueId]);

  useEffect(() => {
    if (currentMosqueId && loadedMosqueIdRef.current === currentMosqueId) {
      localStorage.setItem(`simas_announcements_${currentMosqueId}`, JSON.stringify(announcements));
      updateAnnouncements(currentMosqueId, announcements);
    }
  }, [announcements, currentMosqueId]);

  useEffect(() => {
    if (currentMosqueId && loadedMosqueIdRef.current === currentMosqueId) {
      localStorage.setItem(`simas_wa_logs_${currentMosqueId}`, JSON.stringify(whatsAppLogs));
      updateWaLogs(currentMosqueId, whatsAppLogs);
    }
  }, [whatsAppLogs, currentMosqueId]);

  // Update real-time clock simulator
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      // Keep year fixed at 2026 to fit seed data context nicely
      now.setFullYear(2026);
      now.setMonth(5); // June (0-indexed 5)
      
      const options: Intl.DateTimeFormatOptions = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit',
        hour12: false
      };
      setSimulatedTime(now.toLocaleDateString('id-ID', options) + ' WIB');
    };
    
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // --- CONTROLLER HANDLERS (CRUD & EVENTS) ---

  const handleAddTransaction = (newTx: Omit<CashTransaction, 'id'>) => {
    const tx: CashTransaction = {
      ...newTx,
      id: 'TX-' + Math.floor(100000 + Math.random() * 900000)
    };
    setTransactions(prev => [tx, ...prev]);
  };

  const handleUpdateTransaction = (id: string, updated: Partial<CashTransaction>) => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...updated } : t));
  };

  const handleAddJamaah = (newJamaah: Omit<Jamaah, 'id'>) => {
    const jamaah: Jamaah = {
      ...newJamaah,
      id: 'JM-' + Math.floor(1000 + Math.random() * 9000)
    };
    setJamaahList(prev => [...prev, jamaah]);
  };

  const handleEditJamaah = (id: string, updated: Partial<Jamaah>) => {
    setJamaahList(prev => prev.map(j => j.id === id ? { ...j, ...updated } : j));
  };

  const handleDeleteJamaah = (id: string) => {
    setJamaahList(prev => prev.filter(j => j.id !== id));
  };

  const handleAddInventory = (newItem: Omit<InventoryItem, 'id'>) => {
    const item: InventoryItem = {
      ...newItem,
      id: 'INV-' + Math.floor(1000 + Math.random() * 9000)
    };
    setInventory(prev => [...prev, item]);
  };

  const handleEditInventory = (id: string, updated: Partial<InventoryItem>) => {
    setInventory(prev => prev.map(item => item.id === id ? { ...item, ...updated } : item));
  };

  const handleDeleteInventory = (id: string) => {
    setInventory(prev => prev.filter(item => item.id !== id));
  };

  const handleAddActivity = (newAct: Omit<MosqueActivity, 'id'>) => {
    const act: MosqueActivity = {
      ...newAct,
      id: 'ACT-' + Math.floor(1000 + Math.random() * 9000)
    };
    setActivities(prev => [...prev, act]);
  };

  const handleEditActivity = (id: string, updated: Partial<MosqueActivity>) => {
    setActivities(prev => prev.map(act => act.id === id ? { ...act, ...updated } : act));
  };

  const handleDeleteActivity = (id: string) => {
    setActivities(prev => prev.filter(act => act.id !== id));
  };

  const handleAddAnnouncement = (newAnn: Omit<Announcement, 'id'>) => {
    const ann: Announcement = {
      ...newAnn,
      id: 'ANN-' + Math.floor(1000 + Math.random() * 9000)
    };
    setAnnouncements(prev => [ann, ...prev]);

    // Push automated push notification alert inside the dashboard or WA logs!
    const adminUser = users.find(u => u.role === 'ADMIN')?.name || 'DKM';
    const msg = `📢 NOTIFIKASI PENGUMUMAN BARU\nJudul: *${newAnn.title}*\nSkala Prioritas: ${newAnn.priority}.\nMaklumat diterbitkan resmi untuk segenap jamaah.`;
    handleTriggerWhatsAppLog('Database Jamaah Broadcast', 'Broadcast', msg, 'Umum');
  };

  const handleDeleteAnnouncement = (id: string) => {
    setAnnouncements(prev => prev.filter(ann => ann.id !== id));
  };

  const handleAddUser = (newUser: Omit<UserAccount, 'id'>) => {
    const user: UserAccount = {
      ...newUser,
      id: 'USR-' + Math.floor(1000 + Math.random() * 9000)
    };
    setUsers(prev => [...prev, user]);
  };

  const handleEditUser = (id: string, updated: Partial<UserAccount>) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updated } : u));
  };

  const handleDeleteUser = (id: string) => {
    if (id === loggedInUser?.id) {
      alert('Maaf, Anda tidak dapat menghapus akun Anda sendiri yang sedang aktif digunakan untuk login.');
      return;
    }
    setUsers(prev => prev.filter(u => u.id !== id));
  };

  const handleSaveSettings = (updated: MosqueSettings) => {
    setSettings(updated);
  };

  // Log simulated WhatsApp message
  const handleTriggerWhatsAppLog = (
    recipient: string, 
    phone: string, 
    msg: string, 
    type: 'Donasi Baru' | 'Jadwal Kajian' | 'Pengingat Kas' | 'Umum'
  ) => {
    const log: WhatsAppLog = {
      id: 'WA-' + Math.floor(100000 + Math.random() * 900000),
      timestamp: new Date().toISOString(),
      recipient,
      recipientPhone: phone,
      message: msg,
      status: 'SENT',
      type
    };
    setWhatsAppLogs(prev => [log, ...prev]);
    // Slide open the WA side drawer automatically so the user gets instant visual confirmation!
    setIsWhatsAppLogOpen(true);
  };

  const handleClearWhatsAppLogs = () => {
    setWhatsAppLogs([]);
  };

  // Quick Action redirection triggers
  const handleOpenQuickDonation = () => {
    setCurrentTab('zakat');
  };

  const handleOpenQuickActivity = () => {
    setCurrentTab('fasilitas');
  };

  const handleQuickActivityBroadcast = (activityId: string) => {
    const act = activities.find(a => a.id === activityId);
    if (!act) return;

    const totalRecipients = jamaahList.length;
    const msg = `📢 UNDANGAN KAJIAN/PENGAJIAN BULANAN\nYth. Jamaah Masjid Daarul Falaah,\nHadirlah kajian *${act.title}* bersama *${act.speaker}* pada:\n📅 Tanggal: ${act.date}\n⏰ Waktu: ${act.time}\n📍 Lokasi: ${act.location}\nMari ajak keluarga dan kerabat untuk mempererat tali silaturahmi. Wassalamu'alaikum Wr. Wb.`;

    handleTriggerWhatsAppLog(`Database Jamaah (${totalRecipients})`, 'Broadcast', msg, 'Jadwal Kajian');
    handleEditActivity(activityId, { whatsappNotificationSent: true });
    alert(`Undangan pengajian ${act.title} disebarkan simulasinya ke ${totalRecipients} jamaah!`);
  };

  // Render current active tab view
  const renderTabView = () => {
    switch (currentTab) {
      case 'dashboard':
        return (
          <DashboardTab
            transactions={transactions}
            jamaahList={jamaahList}
            activities={activities}
            announcements={announcements}
            onOpenQuickDonation={handleOpenQuickDonation}
            onOpenQuickActivity={handleOpenQuickActivity}
            onTriggerBroadcast={handleQuickActivityBroadcast}
            currentUserRole={currentUserRole}
            setCurrentTab={setCurrentTab}
          />
        );
      case 'keuangan':
        return (
          <KeuanganTab
            transactions={transactions}
            onAddTransaction={handleAddTransaction}
            onUpdateTransaction={handleUpdateTransaction}
            currentUserRole={currentUserRole}
            lowBalanceThreshold={settings.lowBalanceThreshold}
          />
        );
      case 'zakat':
        return (
          <ZakatTab
            transactions={transactions}
            onAddTransaction={handleAddTransaction}
            onTriggerWhatsAppLog={handleTriggerWhatsAppLog}
            currentUserRole={currentUserRole}
          />
        );
      case 'jamaah':
        return (
          <JamaahTab
            jamaahList={jamaahList}
            activities={activities}
            onAddJamaah={handleAddJamaah}
            onEditJamaah={handleEditJamaah}
            onDeleteJamaah={handleDeleteJamaah}
            onEditActivity={handleEditActivity}
            onTriggerWhatsAppLog={handleTriggerWhatsAppLog}
            currentUserRole={currentUserRole}
          />
        );
      case 'fasilitas':
        return (
          <FasilitasTab
            inventory={inventory}
            activities={activities}
            jamaahList={jamaahList}
            onAddInventory={handleAddInventory}
            onEditInventory={handleEditInventory}
            onDeleteInventory={handleDeleteInventory}
            onAddActivity={handleAddActivity}
            onEditActivity={handleEditActivity}
            onDeleteActivity={handleDeleteActivity}
            onTriggerWhatsAppLog={handleTriggerWhatsAppLog}
            currentUserRole={currentUserRole}
          />
        );
      case 'pengumuman':
        return (
          <PengumumanTab
            announcements={announcements}
            onAddAnnouncement={handleAddAnnouncement}
            onDeleteAnnouncement={handleDeleteAnnouncement}
            currentUserRole={currentUserRole}
          />
        );
      case 'pengguna':
        return (
          <PenggunaTab
            users={users}
            onAddUser={handleAddUser}
            onEditUser={handleEditUser}
            onDeleteUser={handleDeleteUser}
          />
        );
      case 'pengaturan':
        return (
          <PengaturanTab
            settings={settings}
            onSaveSettings={handleSaveSettings}
          />
        );
      default:
        return <div className="text-center py-10 text-gray-400">Halaman tidak ditemukan.</div>;
    }
  };

  const handleLogout = () => {
    setLoggedInUser(null);
    setCurrentTab('dashboard');
  };

  const usersForMosque = (mosqueId: string) => {
    const cached = localStorage.getItem(`simas_users_${mosqueId}`);
    if (cached) {
      return JSON.parse(cached) as UserAccount[];
    }
    if (mosqueId === 'daarul-falaah') {
      return initialUsers;
    }
    return [];
  };

  const handleRegisterMosque = (
    newSettings: MosqueSettings, 
    newAdmin: Omit<UserAccount, 'id'>,
    seedDemoData: boolean
  ) => {
    const newId = 'mq-' + Math.floor(1000 + Math.random() * 9000);
    
    const newMosqueItem = {
      id: newId,
      name: newSettings.mosqueName,
      city: newSettings.city
    };
    
    const updatedList = [...mosquesList, newMosqueItem];
    setMosquesList(updatedList);

    // Save settings
    localStorage.setItem(`simas_settings_${newId}`, JSON.stringify(newSettings));

    const adminUser: UserAccount = {
      ...newAdmin,
      id: 'USR-ADMIN-' + Math.floor(1000 + Math.random() * 9000)
    };

    if (seedDemoData) {
      // Seed initial sample users
      const seedUsers = [
        adminUser,
        {
          id: "USR-SEED-2",
          username: "budi.bendahara",
          name: "Budi Setiawan (Bendahara)",
          email: "budi@gmail.com",
          phone: "081398765432",
          role: "BENDAHARA" as UserRole,
          status: "ACTIVE" as const,
          password: "bendahara123"
        },
        {
          id: "USR-SEED-3",
          username: "sholeh.pengurus",
          name: "Ustadz Sholehuddin (Syi'ar)",
          email: "sholeh@gmail.com",
          phone: "085711223344",
          role: "PENGURUS" as UserRole,
          status: "ACTIVE" as const,
          password: "pengurus123"
        },
        {
          id: "USR-SEED-4",
          username: "jamaah.bambang",
          name: "Bambang Pamungkas (Jamaah)",
          email: "bambang@gmail.com",
          phone: "089876543210",
          role: "JAMAAH" as UserRole,
          status: "ACTIVE" as const,
          password: "jamaah123"
        }
      ];

      localStorage.setItem(`simas_users_${newId}`, JSON.stringify(seedUsers));
      localStorage.setItem(`simas_jamaah_${newId}`, JSON.stringify(initialJamaah));
      localStorage.setItem(`simas_transactions_${newId}`, JSON.stringify(initialTransactions));
      localStorage.setItem(`simas_inventory_${newId}`, JSON.stringify(initialInventory));
      localStorage.setItem(`simas_activities_${newId}`, JSON.stringify(initialActivities));
      localStorage.setItem(`simas_announcements_${newId}`, JSON.stringify(initialAnnouncements));
      localStorage.setItem(`simas_wa_logs_${newId}`, JSON.stringify(initialWhatsAppLogs));
    } else {
      localStorage.setItem(`simas_users_${newId}`, JSON.stringify([adminUser]));
      localStorage.setItem(`simas_jamaah_${newId}`, JSON.stringify([]));
      localStorage.setItem(`simas_transactions_${newId}`, JSON.stringify([]));
      localStorage.setItem(`simas_inventory_${newId}`, JSON.stringify([]));
      localStorage.setItem(`simas_activities_${newId}`, JSON.stringify([]));
      localStorage.setItem(`simas_announcements_${newId}`, JSON.stringify([]));
      localStorage.setItem(`simas_wa_logs_${newId}`, JSON.stringify([]));
    }
  };

  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case 'ADMIN': return '👑 Ketua DKM (Admin)';
      case 'BENDAHARA': return '💼 Bendahara Masjid';
      case 'PENGURUS': return '🕌 Pengurus Syiar';
      default: return '👥 Jamaah / Donatur';
    }
  };

  // If user is not logged in, render the login & onboarding screen
  if (!loggedInUser) {
    return (
      <LoginScreen
        mosquesList={mosquesList}
        onLogin={(mosqueId, user) => {
          setCurrentMosqueId(mosqueId);
          setLoggedInUser(user);
        }}
        onRegisterMosque={handleRegisterMosque}
        usersForMosque={usersForMosque}
      />
    );
  }

  return (
    <div className={`min-h-screen flex font-sans ${settings.theme === 'dark' ? 'dark bg-[#0b110e] text-gray-100' : 'bg-[#F4F6F4] text-gray-800'}`}>
      
      {/* 1. SIDEBAR NAVIGATION */}
      <Sidebar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        currentUserRole={currentUserRole}
        setCurrentUserRole={setCurrentUserRole}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        mosqueName={settings.mosqueName}
        address={settings.address}
        city={settings.city}
        loggedInUserName={loggedInUser ? loggedInUser.name : 'Pengurus'}
        onLogout={handleLogout}
        onOpenBarcodeModal={() => setIsBarcodeModalOpen(true)}
      />

      {/* 2. MAIN APPLICATION CONTENT VIEWPORT */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-72">
        
        {/* TOP COMPONENT: APP BAR HEADER */}
        <header className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4 flex items-center justify-between sticky top-0 z-30 shadow-sm print:hidden">
          <div className="flex items-center gap-3">
            {/* Mobile Sidebar Toggle */}
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-xl transition-colors text-[#002B16]"
            >
              <Menu size={20} />
            </button>
            <div className="hidden sm:flex flex-col">
              <h2 className="font-bold text-gray-800 text-sm leading-tight">{settings.mosqueName}</h2>
              <span className="text-[10px] text-gray-400 font-medium">{settings.address}, {settings.city}</span>
            </div>
          </div>

          {/* Center/Right Info Bar */}
          <div className="flex items-center gap-4">
            
            {/* Simulated Clock Widget */}
            <div className="hidden md:flex items-center gap-1.5 text-gray-500 font-mono text-[11px] bg-gray-50 border border-gray-100 px-3 py-1 rounded-xl">
              <Clock size={13} className="text-[#C48F0E]" />
              <span>{simulatedTime || 'Memuat waktu...'}</span>
            </div>

            {/* active role indicator pill */}
            <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-100 text-[11px] font-bold">
              <ShieldCheck size={13} className="text-[#C48F0E]" />
              <span>{getRoleLabel(currentUserRole)}</span>
            </div>

            {/* Trigger simulated WhatsApp Log slide panel */}
            <button 
              onClick={() => setIsWhatsAppLogOpen(prev => !prev)}
              className="p-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 hover:text-emerald-800 rounded-xl transition-colors relative"
              title="Log WhatsApp DKM"
            >
              <MessageSquare size={18} />
              {whatsAppLogs.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 text-white font-bold font-mono text-[9px] rounded-full flex items-center justify-center border-2 border-white animate-pulse">
                  {whatsAppLogs.length}
                </span>
              )}
            </button>

          </div>
        </header>

        {/* ACTIVE MODULE VIEW CONTAINER */}
        <main className="flex-grow p-4 sm:p-6 max-w-7xl w-full mx-auto pb-16">
          {renderTabView()}
        </main>

        {/* Outer Visual Grid Border line */}
        <footer className="bg-white border-t border-gray-200 py-4 text-center text-xs text-gray-400 font-mono print:hidden">
          SIMAS {settings.mosqueName} • Terintegrasi WhatsApp Gateway & Gerbang Infak Digital • v2.4.0
        </footer>
      </div>

      {/* 3. WHATSAPP GATEWAY NOTIFICATION TRAY SLIDE OVERLAY */}
      <WhatsAppLogPanel 
        logs={whatsAppLogs} 
        onClearLogs={handleClearWhatsAppLogs}
        isOpen={isWhatsAppLogOpen}
        onClose={() => setIsWhatsAppLogOpen(false)}
      />

      {/* 4. CETAK BARCODE INFAK MODAL OVERLAY */}
      <CetakBarcodeModal
        isOpen={isBarcodeModalOpen}
        onClose={() => setIsBarcodeModalOpen(false)}
        mosqueName={settings.mosqueName}
        address={settings.address}
        city={settings.city}
      />

    </div>
  );
}
