import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parser middleware
  app.use(express.json());

  // Initialize Gemini client utility safely
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    return new GoogleGenAI({
      apiKey: apiKey || "",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  };

  // API Route: AI Smart Summary
  app.post("/api/smart-summary", async (req, res) => {
    try {
      const { transactions, jamaahCount, activitiesCount, mosqueName } = req.body;

      if (!transactions || !Array.isArray(transactions) || transactions.length === 0) {
        return res.json({
          summary: "Belum ada data transaksi yang cukup untuk dianalisis oleh AI. Silakan tambahkan beberapa transaksi pemasukan/pengeluaran terlebih dahulu."
        });
      }

      // Check if API key exists
      if (!process.env.GEMINI_API_KEY) {
        // Safe fallback logic if key is not configured yet
        return res.json({
          summary: "Analisis Arus Kas Juni 2026: Donasi bulan Juni terpantau stabil dengan pemasukan yang sehat. Sebagai tindak lanjut, tingkatkan syiar digital untuk mempererat hubungan dengan jamaah aktif.",
          isSimulation: true
        });
      }

      const aiClient = getGeminiClient();

      // Aggregate statistics for the prompt
      let totalIncome = 0;
      let totalExpense = 0;
      let juneIncome = 0;
      let juneExpense = 0;
      
      const monthlyStats: Record<string, { income: number, expense: number }> = {};
      
      transactions.forEach((t: any) => {
        if (!t.date || !t.amount) return;
        const yearMonth = t.date.substring(0, 7); // e.g. "2026-06"
        if (!monthlyStats[yearMonth]) {
          monthlyStats[yearMonth] = { income: 0, expense: 0 };
        }
        
        const amt = Number(t.amount) || 0;
        if (t.type === 'INCOME') {
          totalIncome += amt;
          monthlyStats[yearMonth].income += amt;
          if (t.date.startsWith('2026-06')) {
            juneIncome += amt;
          }
        } else if (t.type === 'EXPENSE') {
          totalExpense += amt;
          monthlyStats[yearMonth].expense += amt;
          if (t.date.startsWith('2026-06')) {
            juneExpense += amt;
          }
        }
      });

      const monthlyTrendsStr = Object.entries(monthlyStats)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([month, data]) => `${month}: Pemasukan Rp ${data.income.toLocaleString('id-ID')}, Pengeluaran Rp ${data.expense.toLocaleString('id-ID')}`)
        .join("\n");

      const prompt = `Anda adalah asisten AI cerdas untuk Masjid "${mosqueName || 'Daarul Falaah'}".
Berikut adalah rangkuman data keuangan dan operasional masjid terkini (Juni 2026):
- Total Kas Saat Ini (Pemasukan - Pengeluaran): Rp ${(totalIncome - totalExpense).toLocaleString('id-ID')}
- Pemasukan Bulan Juni 2026: Rp ${juneIncome.toLocaleString('id-ID')}
- Pengeluaran Bulan Juni 2026: Rp ${juneExpense.toLocaleString('id-ID')}
- Total Jamaah Aktif DKM: ${jamaahCount} jiwa
- Total Agenda Kegiatan Bulan Ini: ${activitiesCount} agenda

Tren Bulanan Keuangan 2026:
${monthlyTrendsStr}

Tugas Anda:
Berikan analisis singkat dan taktis (maksimal 2-3 kalimat pendek yang sangat padat) mengenai tren donasi/pemasukan bulan ini (Juni) dibandingkan dengan tren rata-rata bulan-bulan sebelumnya, perkembangan saldo kas, serta saran sangat singkat untuk DKM. Gunakan bahasa Indonesia yang santun, profesional, dan penuh semangat kekeluargaan DKM.

Contoh format hasil:
"Donasi bulan ini (Juni) terpantau sangat sehat, mencapai Rp 18,2 Juta (naik sekitar 12% dibandingkan rata-rata 3 bulan terakhir). Dengan saldo kas aktif Rp 42,3 Juta dan 120 jamaah aktif, disarankan mengalokasikan 10% kas untuk memperkuat program sosial dan santunan anak yatim pada kegiatan terdekat."

Tolong keluarkan analisis murni sebagai teks langsung tanpa markdown pembungkus codeblock, jangan pakai kutipan tanda petik pembuka di awal atau akhir, langsung teks analisis saja.`;

      const aiResponse = await aiClient.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      const summaryText = aiResponse.text?.trim() || "Gagal menghasilkan analisis cerdas.";
      res.json({ summary: summaryText });
    } catch (error: any) {
      console.warn("Gemini API was unavailable or rate-limited. Falling back to rule-based financial analysis:", error);
      
      // Calculate statistics robustly for the fallback summary
      let totalIncome = 0;
      let totalExpense = 0;
      let juneIncome = 0;
      let juneExpense = 0;
      
      try {
        if (req.body.transactions && Array.isArray(req.body.transactions)) {
          req.body.transactions.forEach((t: any) => {
            if (!t.date || !t.amount) return;
            const amt = Number(t.amount) || 0;
            if (t.type === 'INCOME') {
              totalIncome += amt;
              if (t.date.startsWith('2026-06')) {
                juneIncome += amt;
              }
            } else if (t.type === 'EXPENSE') {
              totalExpense += amt;
              if (t.date.startsWith('2026-06')) {
                juneExpense += amt;
              }
            }
          });
        }
      } catch (e) {
        console.error("Error in fallback statistics calculation:", e);
      }

      const netCash = totalIncome - totalExpense;
      const trendText = juneIncome >= juneExpense 
        ? `surplus sebesar Rp ${(juneIncome - juneExpense).toLocaleString('id-ID')}`
        : `defisit sebesar Rp ${(juneExpense - juneIncome).toLocaleString('id-ID')}`;

      const fallbackText = `Analisis Arus Kas Juni 2026 (Prakiraan Lokal): Keuangan Masjid "${req.body.mosqueName || 'Daarul Falaah'}" terpantau sangat dinamis dengan saldo kas bersih saat ini mencapai Rp ${netCash.toLocaleString('id-ID')}. Selama bulan Juni 2026, arus keuangan mencatatkan ${trendText} (total pemasukan Rp ${juneIncome.toLocaleString('id-ID')} berbanding pengeluaran Rp ${juneExpense.toLocaleString('id-ID')}). Dengan dukungan ${req.body.jamaahCount || 0} jamaah aktif dan penyelenggaraan ${req.body.activitiesCount || 0} agenda kemasjidan, DKM direkomendasikan mengoptimalkan penggalangan dana digital (QRIS) guna menjaga stabilitas program dakwah dan pemeliharaan jangka panjang.`;

      res.json({ summary: fallbackText, isFallback: true });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
