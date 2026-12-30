async function fetchWikimediaPhoto(keyword) {
  const query = encodeURIComponent(`${keyword} filetype:bitmap`);
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${query}&gsrlimit=4&prop=imageinfo&iiprop=url|mime&iiurlwidth=480&format=json&origin=*`;
  const resp = await fetch(url, {
    headers: { "User-Agent": "LinearLiliGame/1.0 (Educational Kids App)" }
  });
  if (!resp.ok) return null;
  const data = await resp.json();
  const pages = Object.values(data.query?.pages || {});
  for (const page of pages) {
    const info = page.imageinfo?.[0];
    if (info && info.mime && info.mime.startsWith("image/") && !info.mime.includes("svg")) {
      return info.thumburl || info.url;
    }
  }
  return null;
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "public, s-maxage=86400, stale-while-revalidate=604800");

  const keyword = (req.query.q || "cute cat").toString().slice(0, 80);
  const preferAi = req.query.mode === "ai";
  const apiKey = process.env.GEMINI_API_KEY;

  try {
    if (preferAi && apiKey) {
      const prompt = `High quality, cheerful, child-friendly realistic photo-style illustration of ${keyword}, centered on a clean bright soft background, no text, safe for 4 year old toddler`;
      const geminiResp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseModalities: ["IMAGE"] }
          })
        }
      );

      if (geminiResp.ok) {
        const gData = await geminiResp.json();
        const parts = gData.candidates?.[0]?.content?.parts || [];
        const imgPart = parts.find((p) => p.inlineData?.data);
        if (imgPart) {
          const mime = imgPart.inlineData.mimeType || "image/png";
          return res.status(200).json({
            imageUrl: `data:${mime};base64,${imgPart.inlineData.data}`,
            source: "gemini"
          });
        }
      }
    }

    const wikiUrl = await fetchWikimediaPhoto(keyword);
    if (wikiUrl) {
      return res.status(200).json({ imageUrl: wikiUrl, source: "wikimedia" });
    }

    return res.status(200).json({ imageUrl: "", source: "fallback-emoji" });
  } catch (err) {
    return res.status(200).json({ imageUrl: "", source: "fallback-emoji" });
  }
};