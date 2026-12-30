window.MediaService = (() => {
  const memCache = new Map();
  let useAiImages = true;

  function setUseAiImages(val) {
    useAiImages = !!val;
  }

  async function fetchImageUrl(keyword) {
    if (!keyword) return "";
    const mode = useAiImages ? "ai" : "photo";
    const key = `${mode}:${keyword.toLowerCase()}`;
    if (memCache.has(key)) return memCache.get(key);

    try {
      const resp = await fetch(`/api/image?q=${encodeURIComponent(keyword)}&mode=${mode}`);
      if (resp.ok) {
        const data = await resp.json();
        if (data.imageUrl) {
          memCache.set(key, data.imageUrl);
          return data.imageUrl;
        }
      }
    } catch (e) {}
    return "";
  }

  function createPhotoElement(item, sizeClass = "") {
    const frame = document.createElement("div");
    frame.className = `photo-frame ${sizeClass}`.trim();

    const fallbackSpan = document.createElement("span");
    fallbackSpan.className = "visual-emoji";
    fallbackSpan.textContent = item.emoji || item.itemEmoji || "⭐";
    frame.appendChild(fallbackSpan);

    const query = item.imageQuery || item.label || item.word || item.itemName;
    if (item.image) {
      const img = document.createElement("img");
      img.className = "real-photo";
      img.src = item.image;
      img.alt = item.label || item.word || "Gambar";
      img.onload = () => fallbackSpan.remove();
      img.onerror = () => img.remove();
      frame.appendChild(img);
    } else if (query) {
      fetchImageUrl(query).then((url) => {
        if (!url) return;
        const img = document.createElement("img");
        img.className = "real-photo";
        img.src = url;
        img.alt = item.label || item.word || "Gambar";
        img.onload = () => {
          if (fallbackSpan.parentNode) fallbackSpan.remove();
        };
        img.onerror = () => img.remove();
        frame.appendChild(img);
      });
    }

    return frame;
  }

  async function callGemini(action, payload) {
    const resp = await fetch("/api/gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, payload })
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      throw new Error(data.error || `Server error (${resp.status})`);
    }
    return data;
  }

  return {
    setUseAiImages,
    createPhotoElement,
    evaluateAssessment: (payload) => callGemini("evaluate_assessment", payload),
    generateNewLevels: (payload) => callGemini("generate_levels", payload),
    generateParentReport: (payload) => callGemini("parent_report", payload)
  };
})();