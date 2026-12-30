module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const apiKey = process.env.ELEVENLABS_API_KEY;
  // Rapikan tanda baca supaya suara berhenti natural dan tidak belibet
  const rawText = (req.body?.text || "").toString().trim().slice(0, 260);
  const text = rawText
    .replace(/\.\.\./g, ", ")
    .replace(/[!?]{2,}/g, ".")
    .replace(/\s+/g, " ")
    .trim();

  if (!apiKey || !text) {
    return res.status(503).json({ fallback: true });
  }

  try {
    const voiceId = process.env.ELEVENLABS_VOICE_ID || "EXAVITQu4vr4xnSDxMaL";
    const resp = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg"
      },
      body: JSON.stringify({
        text,
        model_id: "eleven_multilingual_v2",
        voice_settings: {
          stability: 0.78,
          similarity_boost: 0.75,
          style: 0.08,
          speed: 0.85,
          use_speaker_boost: true
        }
      })
    });

    if (!resp.ok) {
      return res.status(503).json({ fallback: true });
    }

    const arrayBuffer = await resp.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Cache-Control", "public, s-maxage=86400");
    return res.status(200).send(buffer);
  } catch (err) {
    return res.status(503).json({ fallback: true });
  }
};