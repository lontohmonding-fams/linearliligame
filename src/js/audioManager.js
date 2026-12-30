window.AudioManager = (() => {
  let audioCtx = null;
  let isMuted = false;
  let currentAudio = null;
  let speechToken = 0;
  const ttsCache = new Map();

  function unlock() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) audioCtx = new AudioContextClass();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
  }

  function toggleMute() {
    isMuted = !isMuted;
    if (isMuted) stopVoice();
    return isMuted;
  }

  function stopVoice() {
    speechToken++;
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio = null;
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  function playAudioSlow(url, fallbackText) {
    const audio = new Audio(url);
    audio.preservesPitch = true;
    audio.webkitPreservesPitch = true;
    audio.playbackRate = 0.9;
    currentAudio = audio;
    audio.play().catch(() => speakBrowserFallback(fallbackText));
  }

  function speakBrowserFallback(text) {
    if (isMuted || !text || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const cleanText = text.replace(/\bAI\b/g, "A I").replace(/\.\.\./g, ", ");
    const u = new SpeechSynthesisUtterance(cleanText);
    u.lang = "id-ID";
    u.rate = 0.72;
    u.pitch = 1.02;
    const voices = window.speechSynthesis.getVoices();
    const idVoice = voices.find((v) => v.lang.toLowerCase().includes("id"));
    if (idVoice) u.voice = idVoice;
    window.speechSynthesis.speak(u);
  }

  async function playVoice(audioPath, text) {
    if (isMuted) return;
    stopVoice();
    const myToken = speechToken;

    if (audioPath) {
      try {
        playAudioSlow(audioPath, text);
        return;
      } catch (e) {}
    }

    if (!text) return;

    if (ttsCache.has(text)) {
      if (myToken !== speechToken) return;
      playAudioSlow(ttsCache.get(text), text);
      return;
    }

    try {
      const resp = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text })
      });
      if (myToken !== speechToken) return;

      if (resp.ok && resp.headers.get("content-type")?.includes("audio")) {
        const blob = await resp.blob();
        const blobUrl = URL.createObjectURL(blob);
        ttsCache.set(text, blobUrl);
        if (myToken !== speechToken) return;
        playAudioSlow(blobUrl, text);
        return;
      }
    } catch (e) {}

    if (myToken === speechToken) {
      speakBrowserFallback(text);
    }
  }

  function playTone(freq, duration, type = "sine", delay = 0, volume = 0.18) {
    if (isMuted) return;
    unlock();
    if (!audioCtx) return;
    const t = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  return {
    unlock,
    toggleMute,
    stopVoice,
    playVoice,
    playClick: () => playTone(560, 0.08, "triangle", 0, 0.14),
    playCorrect: () => {
      playTone(523.25, 0.12, "sine", 0, 0.2);
      playTone(659.25, 0.16, "sine", 0.1, 0.2);
    },
    playWrong: () => {
      playTone(260, 0.16, "sine", 0, 0.14);
      playTone(215, 0.2, "sine", 0.14, 0.13);
    },
    playWin: () => {
      playTone(523.25, 0.14, "triangle", 0, 0.22);
      playTone(659.25, 0.14, "triangle", 0.12, 0.22);
      playTone(783.99, 0.16, "triangle", 0.24, 0.22);
      playTone(1046.5, 0.35, "triangle", 0.38, 0.24);
    }
  };
})();