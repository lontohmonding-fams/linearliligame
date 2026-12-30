function getAgeGuidance(age) {
  const a = Number(age) || 4;
  if (a <= 2) {
    return "Usia 1-2 tahun (Batita): sangat sederhana, hewan/buah/warna dasar, maks 2 pilihan, kata 2-3 huruf, hitung 1-3.";
  }
  if (a <= 5) {
    return "Usia 3-5 tahun (Cambridge Early Years): kata 3-4 huruf, 2-3 pilihan, hitung 2-6, pola ABAB, emosi & habitat dasar.";
  }
  if (a <= 7) {
    return "Usia 6-7 tahun (Transisi TK-SD): kata 4-6 huruf, 3-4 pilihan, hitung 4-10, pola ABC, logika sebab-akibat.";
  }
  return "Usia 8-10 tahun (Cambridge Primary): kata 5-8 huruf, 4 pilihan, hitung 6-12, pola bertingkat, sains & empati sosial.";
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
Anak bernama "${childName}", usia ${childAge} tahun. Panduan usia: ${getAgeGuidance(childAge)}
Jawaban asesmen bermain: ${JSON.stringify(answers)}
${drawingBase64 ? "Terlampir gambar coretan tangan anak." : "Anak belum menggambar."}
${teacherVoiceRule}

Kembalikan JSON VALID saja:
{
  "startingDifficulty": "mudah" | "sedang" | "menantang",
  "recommendedOrder": ["sambung-huruf", "tebak-gambar", "hitung-benda", "lanjutkan-pola", "memory-match", "cocokkan-habitat", "tebak-emosi"],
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
      const { childName, childAge, modeId, difficulty, previousItems } = payload;
      const schemaByMode = {
        "sambung-huruf": `5 objek: { "level": 1..5, "word": "KATA KAPITAL", "emoji": "1 emoji", "imageQuery": "english keyword", "letters": ["HURUF ACAK"], "instruction": "Susun huruf menjadi kata ...", "voiceText": "Panduan guru pelan" }`,
        "tebak-gambar": `5 objek: { "level": 1..5, "targetId": "id", "instruction": "Mana gambar ...?", "voiceText": "Panduan guru pelan", "options": [2-4 objek { "id": "id", "label": "Nama", "emoji": "1 emoji", "imageQuery": "english keyword" }] }`,
        "hitung-benda": `5 objek: { "level": 1..5, "itemName": "Nama", "itemEmoji": "1 emoji", "imageQuery": "english keyword", "count": angka 2..10, "options": [3 angka termasuk count], "instruction": "Ada berapa ...?", "voiceText": "Panduan guru pelan" }`,
        "lanjutkan-pola": `5 objek: { "level": 1..5, "sequence": [4 objek { "id": "a", "label": "Apel", "emoji": "🍎", "imageQuery": "red apple" }], "answerId": "id", "options": [2-3 objek { "id": "...", "label": "...", "emoji": "...", "imageQuery": "..." }], "instruction": "Gambar apa selanjutnya?", "voiceText": "Panduan guru pelan" }`,
        "memory-match": `5 objek: { "level": 1..5, "pairs": [2-4 objek { "id": "id", "label": "Nama", "emoji": "1 emoji", "imageQuery": "english keyword" }], "instruction": "Cari pasangan gambar yang sama!", "voiceText": "Panduan guru pelan" }`,
        "cocokkan-habitat": `5 objek: { "level": 1..5, "subject": { "label": "Nama", "emoji": "1 emoji", "imageQuery": "english keyword" }, "targetId": "id", "options": [2-3 objek { "id": "...", "label": "...", "emoji": "...", "imageQuery": "..." }], "instruction": "Pertanyaan singkat", "voiceText": "Panduan guru pelan" }`,
        "tebak-emosi": `5 objek: { "level": 1..5, "story": "Cerita 1 kalimat", "targetId": "id", "options": [2-3 objek { "id": "...", "label": "Perasaan", "emoji": "1 emoji", "imageQuery": "english keyword" }], "instruction": "Bagaimana perasaannya?", "voiceText": "Panduan guru pelan" }`
      };

      parts.push({
        text: `Buat 5 level BARU mode "${modeId}" untuk ${childName}, usia ${childAge} tahun, tingkat "${difficulty || "sedang"}".
Panduan usia: ${getAgeGuidance(childAge)}
${teacherVoiceRule}
Hindari item lama: ${JSON.stringify(previousItems || [])}.
Kembalikan JSON VALID saja: { "levels": [ ... ] }
Skema tiap level: ${schemaByMode[modeId] || schemaByMode["tebak-gambar"]}`
      });
    } else if (action === "parent_report") {
      const { childName, childAge, assessmentSummary, stats } = payload;
      parts.push({
        text: `Susun laporan perkembangan belajar bermain untuk orang tua dari "${childName}" (usia ${childAge} tahun).
Ringkasan asesmen: ${assessmentSummary || "-"}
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