function getAgeGuidance(age) {
  const a = Number(age) || 4;
  if (a <= 2) {
    return "Usia 1-2 tahun (Batita): sangat sederhana, hewan/buah/warna dasar, maks 2 pilihan, kata 2-3 huruf, hitung 1-3. Waktu main ideal 10 menit/hari (2 tahap), target total 15-20 level.";
  }
  if (a <= 5) {
    return "Usia 3-5 tahun (Cambridge Early Years): kata 3-4 huruf, 2-3 pilihan, hitung 2-6, pola ABAB, emosi & habitat dasar. Waktu main ideal 15 menit/hari (3 tahap), target total 25-40 level.";
  }
  if (a <= 7) {
    return "Usia 6-7 tahun (Transisi TK-SD): kata 4-6 huruf, 3-4 pilihan, hitung 4-10, pola ABC, logika sebab-akibat. Waktu main ideal 20 menit/hari (3-4 tahap), target total 45-70 level.";
  }
  return "Usia 8-10 tahun (Cambridge Primary): kata 5-8 huruf, 4 pilihan, hitung 6-12, pola bertingkat, sains & empati sosial. Waktu main ideal 25-30 menit/hari (4 tahap), target total 60-100 level.";
}

async function callGeminiWithFallback(apiKey, parts) {
  const models = [
    {
      name: "gemini-2.5-flash",
      generationConfig: {
        temperature: 0.7,
        responseMimeType: "application/json",
        thinkingConfig: { thinkingBudget: 0 }
      }
    },
    {
      name: "gemini-2.5-flash-lite",
      generationConfig: {
        temperature: 0.7,
        responseMimeType: "application/json"
      }
    },
    {
      name: "gemini-2.0-flash",
      generationConfig: {
        temperature: 0.7,
        responseMimeType: "application/json"
      }
    },
    {
      name: "gemini-2.0-flash-lite",
      generationConfig: {
        temperature: 0.7,
        responseMimeType: "application/json"
      }
    }
  ];

  let lastError = "Semua model Gemini gagal merespons";
  for (const m of models) {
    try {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${m.name}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: m.generationConfig
          })
        }
      );
      const data = await resp.json().catch(() => ({}));
      if (resp.ok) {
        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
        const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
        const parsed = JSON.parse(cleaned);
        parsed._modelUsed = m.name;
        return parsed;
      }
      lastError = `${m.name} (${resp.status}): ${data.error?.message || "gagal"}`;
    } catch (err) {
      lastError = `${m.name}: ${err.message}`;
    }
  }
  throw new Error(lastError);
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();

  const apiKey = process.env.GEMINI_API_KEY;
  if (req.method === "GET") {
    return res.status(200).json({ ok: true, hasGeminiKey: !!apiKey });
  }
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!apiKey) return res.status(500).json({ error: "GEMINI_API_KEY belum terbaca di Vercel" });

  const teacherVoiceRule =
    "Gaya bahasa voiceText WAJIB seperti guru yang sabar dan pelan: kalimat pendek maksimal 12 kata, Bahasa Indonesia baku sederhana, tanpa singkatan, gunakan koma agar dibaca perlahan.";

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const { action, payload } = body;
    const parts = [];

    if (action === "evaluate_assessment") {
      const { childName, childAge, answers, drawingBase64 } = payload;
      parts.push({
        text: `Kamu adalah guru anak berbasis kurikulum Cambridge (usia 1-10 tahun).
Anak bernama "${childName}", usia ${childAge} tahun.
Panduan usia: ${getAgeGuidance(childAge)}
Jawaban asesmen bermain: ${JSON.stringify(answers)}
${drawingBase64 ? "Terlampir gambar coretan tangan anak." : "Anak belum menggambar."}
${teacherVoiceRule}

Mode game yang tersedia:
["sambung-huruf", "coding-mobil", "tebak-gambar", "hitung-benda", "lanjutkan-pola", "memory-match", "cocokkan-habitat", "tebak-emosi"]

Tugasmu: Kembalikan JSON VALID saja dengan jadwal harian sehat dan target total level sesuai kebutuhan (antara 15 sampai maksimal 100, kelipatan 5, tidak harus 100):
{
  "startingDifficulty": "mudah" | "sedang" | "menantang",
  "recommendedOrder": ["urutkan 8 mode id di atas dari yang paling dibutuhkan"],
  "recommendedTotalLevels": 30,
  "dailySchedule": {
    "totalMinutes": 15,
    "dailyLevelTarget": 3,
    "stages": [
      { "stage": 1, "modeId": "sambung-huruf", "title": "Sambung Huruf", "minutes": 5, "goal": "Melatih bunyi huruf dan kosakata" },
      { "stage": 2, "modeId": "coding-mobil", "title": "Coding Mobil", "minutes": 5, "goal": "Melatih logika arah" },
      { "stage": 3, "modeId": "hitung-benda", "title": "Hitung Benda", "minutes": 5, "goal": "Melatih berhitung" }
    ]
  },
  "welcomeVoice": "Sapaan lembut guru memanggil nama anak, maks 12 kata",
  "drawingNote": "Observasi positif singkat (1-2 kalimat) tentang gambar anak",
  "summary": "Ringkasan singkat (2-3 kalimat) profil kesiapan belajar anak"
}`
      });

      if (drawingBase64 && drawingBase64.startsWith("data:image/")) {
        const base64Data = drawingBase64.split(",")[1];
        if (base64Data && base64Data.length > 200) {
          parts.push({ inlineData: { mimeType: "image/png", data: base64Data } });
        }
      }
    } else if (action === "generate_levels") {
      const { childName, childAge, modeId, difficulty, previousItems, startLevel } = payload;
      const startNum = Math.max(1, Math.min(96, Number(startLevel) || 1));
      const endNum = startNum + 4;

      const schemaByMode = {
        "sambung-huruf": `5 objek berurutan level ${startNum} sampai ${endNum}: { "level": angka, "word": "KATA KAPITAL", "emoji": "1 emoji", "imageQuery": "english keyword", "letters": ["HURUF ACAK"], "instruction": "Susun huruf menjadi kata ...", "voiceText": "Panduan guru pelan" }`,
        "tebak-gambar": `5 objek berurutan level ${startNum} sampai ${endNum}: { "level": angka, "targetId": "id", "instruction": "Mana gambar ...?", "voiceText": "Panduan guru pelan", "options": [2-4 objek { "id": "id", "label": "Nama", "emoji": "1 emoji", "imageQuery": "english keyword" }] }`,
        "hitung-benda": `5 objek berurutan level ${startNum} sampai ${endNum}: { "level": angka, "itemName": "Nama", "itemEmoji": "1 emoji", "imageQuery": "english keyword", "count": angka 2..12, "options": [3 angka termasuk count], "instruction": "Ada berapa ...?", "voiceText": "Panduan guru pelan" }`,
        "lanjutkan-pola": `5 objek berurutan level ${startNum} sampai ${endNum}: { "level": angka, "sequence": [4 objek { "id": "a", "label": "Apel", "emoji": "🍎", "imageQuery": "red apple" }], "answerId": "id", "options": [2-3 objek { "id": "...", "label": "...", "emoji": "...", "imageQuery": "..." }], "instruction": "Gambar apa selanjutnya?", "voiceText": "Panduan guru pelan" }`,
        "memory-match": `5 objek berurutan level ${startNum} sampai ${endNum}: { "level": angka, "pairs": [2-4 objek { "id": "id", "label": "Nama", "emoji": "1 emoji", "imageQuery": "english keyword" }], "instruction": "Cari pasangan gambar yang sama!", "voiceText": "Panduan guru pelan" }`,
        "cocokkan-habitat": `5 objek berurutan level ${startNum} sampai ${endNum}: { "level": angka, "subject": { "label": "Nama", "emoji": "1 emoji", "imageQuery": "english keyword" }, "targetId": "id", "options": [2-3 objek { "id": "...", "label": "...", "emoji": "...", "imageQuery": "..." }], "instruction": "Pertanyaan singkat", "voiceText": "Panduan guru pelan" }`,
        "tebak-emosi": `5 objek berurutan level ${startNum} sampai ${endNum}: { "level": angka, "story": "Cerita 1 kalimat", "targetId": "id", "options": [2-3 objek { "id": "...", "label": "Perasaan", "emoji": "1 emoji", "imageQuery": "english keyword" }], "instruction": "Bagaimana perasaannya?", "voiceText": "Panduan guru pelan" }`
      };

      parts.push({
        text: `Buat 5 level BARU (level ${startNum} sampai ${endNum}) mode "${modeId}" untuk ${childName}, usia ${childAge} tahun, tingkat "${difficulty || "sedang"}".
Semakin besar nomor level, tantangannya sedikit lebih menantang namun tetap ramah untuk usia ${childAge} tahun.
Panduan usia: ${getAgeGuidance(childAge)}
${teacherVoiceRule}
Hindari mengulang item lama: ${JSON.stringify((previousItems || []).slice(-15))}.
Kembalikan JSON VALID saja: { "levels": [ ... ] }
Skema tiap level: ${schemaByMode[modeId] || schemaByMode["tebak-gambar"]}`
      });
    } else if (action === "parent_report") {
      const { childName, childAge, assessmentSummary, stats, dailySchedule } = payload;
      parts.push({
        text: `Susun laporan perkembangan belajar bermain untuk orang tua dari "${childName}" (usia ${childAge} tahun).
Ringkasan asesmen: ${assessmentSummary || "-"}
Jadwal harian yang dipakai: ${JSON.stringify(dailySchedule || {})}
Data permainan: ${JSON.stringify(stats)}
Kembalikan JSON VALID saja:
{
  "overallMessage": "Ringkasan hangat 2-3 kalimat",
  "strengths": ["Kekuatan 1", "Kekuatan 2"],
  "areasToGrow": ["Area stimulasi 1", "Area stimulasi 2"],
  "homeActivities": ["Ide bermain offline di rumah 1", "Ide 2"],
  "disclaimer": "Catatan: Hasil ini adalah observasi belajar berbasis bermain, bukan diagnosis medis atau psikologis klinis."
}`
      });
    } else {
      return res.status(400).json({ error: "Action tidak dikenal" });
    }

    const parsed = await callGeminiWithFallback(apiKey, parts);
    return res.status(200).json(parsed);
  } catch (err) {
    return res.status(500).json({ error: err.message || "Gagal memproses AI" });
  }
};