function getAgeGuidance(age) {
  const a = Number(age) || 4;
  if (a <= 2) {
    return "Usia 1-2 tahun (Batita): sangat sederhana, kenali hewan/buah/warna dasar, maks 2 pilihan, kata 2-3 huruf, hitung 1-3.";
  }
  if (a <= 5) {
    return "Usia 3-5 tahun (Cambridge Early Years): kata 3-4 huruf, 2-3 pilihan, hitung 2-6, pola sederhana ABAB, emosi & habitat dasar.";
  }
  if (a <= 7) {
    return "Usia 6-7 tahun (Transisi TK-SD): kata 4-6 huruf, 3-4 pilihan, hitung 4-10, pola ABC, logika sebab-akibat sehari-hari.";
  }
  return "Usia 8-10 tahun (Cambridge Primary): kosakata 5-8 huruf, 4 pilihan, hitung 6-12 atau pola bertingkat, sains & empati sosial lebih kaya.";
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: "GEMINI_API_KEY belum diatur di Vercel" });

  const teacherVoiceRule =
    "Gaya bahasa voiceText WAJIB seperti guru yang sabar dan lembut: kalimat pendek (maksimal 12 kata), Bahasa Indonesia baku yang sederhana, jelas, tanpa singkatan, gunakan tanda koma agar dibaca perlahan.";

  try {
    const { action, payload } = req.body || {};
    const parts = [];

    if (action === "evaluate_assessment") {
      const { childName, childAge, answers, drawingBase64 } = payload;
      parts.push({
        text: `Kamu adalah guru anak berbasis kurikulum Cambridge (usia 1-10 tahun).
Anak bernama "${childName}", usia ${childAge} tahun. Panduan usia: ${getAgeGuidance(childAge)}
Jawaban asesmen bermain: ${JSON.stringify(answers)}
${drawingBase64 ? "Terlampir gambar coretan tangan anak." : "Anak belum menggambar di kanvas."}
${teacherVoiceRule}

Kembalikan JSON VALID saja (tanpa markdown):
{
  "startingDifficulty": "mudah" | "sedang" | "menantang",
  "recommendedOrder": ["sambung-huruf", "tebak-gambar", "hitung-benda", "lanjutkan-pola", "memory-match", "cocokkan-habitat", "tebak-emosi"],
  "welcomeVoice": "Sapaan lembut guru memanggil nama anak, maks 12 kata, pakai koma agar pelan",
  "drawingNote": "Observasi positif singkat (1-2 kalimat) tentang motorik halus / gambar anak",
  "summary": "Ringkasan singkat (2-3 kalimat) profil kesiapan belajar anak untuk orang tua"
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
        "sambung-huruf": `Array 5 objek: { "level": 1..5, "word": "KATA KAPITAL", "emoji": "1 emoji", "imageQuery": "english photo keyword", "letters": ["HURUF ACAK"], "instruction": "Susun huruf menjadi kata ...", "voiceText": "Kalimat panduan guru pelan & jelas" }`,
        "tebak-gambar": `Array 5 objek: { "level": 1..5, "targetId": "id_unik", "instruction": "Mana gambar ...?", "voiceText": "Kalimat panduan guru pelan & jelas", "options": [2-4 objek { "id": "id_unik", "label": "Nama Indonesia", "emoji": "1 emoji", "imageQuery": "english photo keyword" }] }`,
        "hitung-benda": `Array 5 objek: { "level": 1..5, "itemName": "Nama benda", "itemEmoji": "1 emoji", "imageQuery": "english photo keyword", "count": angka sesuai usia (maks 12), "options": [3 angka termasuk count], "instruction": "Ada berapa ...?", "voiceText": "Kalimat panduan guru pelan & jelas" }`,
        "lanjutkan-pola": `Array 5 objek: { "level": 1..5, "sequence": [4-5 objek { "id": "a", "label": "Apel", "emoji": "🍎", "imageQuery": "red apple" }], "answerId": "id jawaban", "options": [2-3 objek { "id": "...", "label": "...", "emoji": "...", "imageQuery": "..." }], "instruction": "Gambar apa selanjutnya?", "voiceText": "Kalimat panduan guru pelan & jelas" }`,
        "memory-match": `Array 5 objek: { "level": 1..5, "pairs": [2-4 objek { "id": "id", "label": "Nama", "emoji": "1 emoji", "imageQuery": "english photo keyword" }], "instruction": "Cari pasangan gambar yang sama!", "voiceText": "Kalimat panduan guru pelan & jelas" }`,
        "cocokkan-habitat": `Array 5 objek: { "level": 1..5, "subject": { "label": "Nama", "emoji": "1 emoji", "imageQuery": "english photo keyword" }, "targetId": "id_benar", "options": [2-3 objek { "id": "...", "label": "...", "emoji": "...", "imageQuery": "..." }], "instruction": "Pertanyaan singkat", "voiceText": "Kalimat panduan guru pelan & jelas" }`,
        "tebak-emosi": `Array 5 objek: { "level": 1..5, "story": "Cerita pendek 1 kalimat", "targetId": "id_benar", "options": [2-4 objek { "id": "...", "label": "Nama perasaan/sikap", "emoji": "1 emoji", "imageQuery": "english photo keyword" }], "instruction": "Bagaimana perasaannya?", "voiceText": "Bacakan cerita singkat lalu tanya dengan lembut" }`
      };

      parts.push({
        text: `Buatkan 5 level BARU game edukasi mode "${modeId}" untuk anak bernama ${childName}, usia ${childAge} tahun, tingkat "${difficulty || "sedang"}".
Panduan tingkat kesulitan usia: ${getAgeGuidance(childAge)}
${teacherVoiceRule}
Hindari mengulang item lama ini: ${JSON.stringify(previousItems || [])}.
Semua teks dalam Bahasa Indonesia yang ramah anak, kecuali imageQuery dalam Bahasa Inggris 2-3 kata aman untuk anak.
Kembalikan JSON VALID saja (tanpa markdown): { "levels": [ ... ] }
Skema tiap item:
${schemaByMode[modeId] || schemaByMode["tebak-gambar"]}`
      });
    } else if (action === "parent_report") {
      const { childName, childAge, assessmentSummary, stats } = payload;
      parts.push({
        text: `Susun laporan perkembangan belajar bermain (Cambridge) untuk orang tua dari "${childName}" (usia ${childAge} tahun).
Ringkasan asesmen awal: ${assessmentSummary || "-"}
Data permainan: ${JSON.stringify(stats)}

Kembalikan JSON VALID saja (tanpa markdown):
{
  "overallMessage": "Ringkasan hangat 2-3 kalimat tentang perkembangan anak",
  "strengths": ["Kekuatan 1", "Kekuatan 2", "Kekuatan 3"],
  "areasToGrow": ["Area stimulasi 1", "Area stimulasi 2"],
  "homeActivities": ["Ide aktivitas offline seru di rumah 1", "Ide aktivitas 2", "Ide aktivitas 3"],
  "disclaimer": "Catatan: Hasil ini adalah observasi belajar berbasis bermain, bukan diagnosis medis atau psikologis klinis."
}`
      });
    } else {
      return res.status(400).json({ error: "Action tidak dikenal" });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: {
            temperature: 0.7,
            responseMimeType: "application/json"
          }
        })
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || "Gemini API error" });
    }

    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    return res.status(200).json(JSON.parse(cleaned));
  } catch (err) {
    return res.status(500).json({ error: err.message || "Terjadi kesalahan di server AI" });
  }
};