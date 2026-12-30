module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: "GEMINI_API_KEY belum diatur di Vercel" });

  try {
    const { action, payload } = req.body || {};
    const parts = [];

    if (action === "evaluate_assessment") {
      const { childName, childAge, answers, drawingBase64 } = payload;
      parts.push({
        text: `Kamu adalah pendidik anak usia dini berbasis kurikulum Cambridge Early Years (usia 3-5 tahun).
Anak bernama "${childName}", usia ${childAge} tahun, baru menyelesaikan asesmen bermain awal (observasi kesiapan belajar, BUKAN diagnosis klinis).
Jawaban asesmen: ${JSON.stringify(answers)}
${drawingBase64 ? "Terlampir juga gambar coretan tangan anak di layar." : "Anak belum menggambar di kanvas."}

Tugasmu: Kembalikan JSON VALID saja (tanpa markdown) dengan format persis:
{
  "startingDifficulty": "mudah" | "sedang" | "menantang",
  "recommendedOrder": ["sambung-huruf", "tebak-gambar", "hitung-benda", "lanjutkan-pola", "memory-match", "cocokkan-habitat", "tebak-emosi"],
  "welcomeVoice": "Kalimat sapaan hangat ceria maks 18 kata dalam Bahasa Indonesia memanggil nama anak untuk mulai bermain",
  "drawingNote": "Observasi positif singkat (1-2 kalimat) tentang motorik halus / ekspresi gambar anak",
  "summary": "Ringkasan singkat (2-3 kalimat) profil kesiapan belajar anak untuk orang tua"
}
Urutkan recommendedOrder dari area yang paling bermanfaat dilatih duluan berdasarkan jawaban anak.`
      });

      if (drawingBase64 && drawingBase64.startsWith("data:image/")) {
        const base64Data = drawingBase64.split(",")[1];
        if (base64Data && base64Data.length > 200) {
          parts.push({
            inlineData: { mimeType: "image/png", data: base64Data }
          });
        }
      }
    } else if (action === "generate_levels") {
      const { childName, childAge, modeId, difficulty, previousItems } = payload;
      const schemaByMode = {
        "sambung-huruf": `Array 5 objek: { "level": 1..5, "word": "KATA 3-5 HURUF KAPITAL", "emoji": "1 emoji", "imageQuery": "english photo keyword", "letters": ["HURUF ACAK"], "instruction": "Susun huruf menjadi kata ...", "voiceText": "Kalimat panduan ceria Bahasa Indonesia" }`,
        "tebak-gambar": `Array 5 objek: { "level": 1..5, "targetId": "id_unik", "instruction": "Mana gambar ...?", "voiceText": "Petunjuk suara ceria Bahasa Indonesia", "options": [2 sampai 4 objek { "id": "id_unik", "label": "Nama Indonesia", "emoji": "1 emoji", "imageQuery": "english photo keyword" }] }`,
        "hitung-benda": `Array 5 objek: { "level": 1..5, "itemName": "Nama benda", "itemEmoji": "1 emoji", "imageQuery": "english photo keyword", "count": angka 2..8, "options": [3 angka pilihan termasuk count], "instruction": "Ada berapa ...?", "voiceText": "Panduan berhitung ceria Bahasa Indonesia" }`,
        "lanjutkan-pola": `Array 5 objek: { "level": 1..5, "sequence": [4 atau 5 objek { "id": "a", "label": "Apel", "emoji": "🍎", "imageQuery": "red apple" }], "answerId": "id jawaban berikutnya", "options": [2 atau 3 objek { "id": "...", "label": "...", "emoji": "...", "imageQuery": "..." }], "instruction": "Gambar apa selanjutnya?", "voiceText": "Panduan pola ceria Bahasa Indonesia" }`,
        "memory-match": `Array 5 objek: { "level": 1..5, "pairs": [2 sampai 4 objek sesuai level { "id": "id", "label": "Nama", "emoji": "1 emoji", "imageQuery": "english photo keyword" }], "instruction": "Cari pasangan gambar yang sama!", "voiceText": "Panduan mencari kartu kembar ceria" }`,
        "cocokkan-habitat": `Array 5 objek: { "level": 1..5, "subject": { "label": "Nama", "emoji": "1 emoji", "imageQuery": "english photo keyword" }, "targetId": "id_benar", "options": [2 sampai 3 objek { "id": "...", "label": "...", "emoji": "...", "imageQuery": "..." }], "instruction": "Pertanyaan hubungan/habitat/sebab-akibat", "voiceText": "Panduan ceria Bahasa Indonesia" }`,
        "tebak-emosi": `Array 5 objek: { "level": 1..5, "story": "Cerita pendek 1 kalimat situasi anak", "targetId": "senang|sedih|marah|kaget", "options": [2 sampai 4 objek { "id": "...", "label": "Senang/Sedih/Marah/Kaget", "emoji": "😊/😢/😠/😮", "imageQuery": "happy child face / sad child face" }], "instruction": "Bagaimana perasaannya?", "voiceText": "Bacakan cerita singkat lalu tanya perasaannya" }`
      };

      parts.push({
        text: `Buatkan 5 level BARU game edukasi Cambridge Early Years mode "${modeId}" untuk anak bernama ${childName}, usia ${childAge} tahun, tingkat kesulitan "${difficulty || "sedang"}".
Hindari mengulang item lama ini: ${JSON.stringify(previousItems || [])}.
Semua teks dalam Bahasa Indonesia yang ramah anak usia 3-5 tahun, kecuali imageQuery dalam Bahasa Inggris sederhana (2-3 kata aman untuk anak).
Kembalikan JSON VALID saja (tanpa markdown) dengan format:
{ "levels": [ ... ] }
Skema tiap item di dalam levels:
${schemaByMode[modeId] || schemaByMode["tebak-gambar"]}`
      });
    } else if (action === "parent_report") {
      const { childName, childAge, assessmentSummary, stats } = payload;
      parts.push({
        text: `Susun laporan perkembangan belajar bermain (Cambridge Early Years) untuk orang tua dari anak bernama "${childName}" (usia ${childAge} tahun).
Ringkasan asesmen awal: ${assessmentSummary || "-"}
Data permainan yang sudah dimainkan: ${JSON.stringify(stats)}

Kembalikan JSON VALID saja (tanpa markdown):
{
  "overallMessage": "Ringkasan hangat 2-3 kalimat tentang perkembangan anak",
  "strengths": ["Kekuatan 1", "Kekuatan 2", "Kekuatan 3"],
  "areasToGrow": ["Area stimulasi 1", "Area stimulasi 2"],
  "homeActivities": ["Ide aktivitas offline seru di rumah 1", "Ide aktivitas 2", "Ide aktivitas 3"],
  "disclaimer": "Catatan: Hasil ini merupakan observasi belajar berbasis bermain (Cambridge Early Years), bukan diagnosis medis atau psikologis klinis."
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
            temperature: 0.75,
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
    const parsed = JSON.parse(cleaned);
    return res.status(200).json(parsed);
  } catch (err) {
    return res.status(500).json({ error: err.message || "Terjadi kesalahan di server AI" });
  }
};