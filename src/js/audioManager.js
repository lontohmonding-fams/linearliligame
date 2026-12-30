window.AudioManager = (() => {
  let audioCtx = null;
  let isMuted = false;
  let currentAudio = null;

  function unlock() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
  }

  function toggleMute() {
    isMuted = !isMuted;
    if (isMuted) {
      stopVoice();
    }
    return isMuted;
  }

  function getMuted() {
    return isMuted;
  }

  function stopVoice() {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio = null;
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  function speakText(text) {
    if (isMuted || !text || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "id-ID";
    utterance.rate = 0.92;
    utterance.pitch = 1.15;

    const voices = window.speechSynthesis.getVoices();
    const idVoice = voices.find((v) => v.lang.toLowerCase().includes("id"));
    if (idVoice) {
      utterance.voice = idVoice;
    }
    window.speechSynthesis.speak(utterance);
  }

  function playVoice(audioPath, fallbackText) {
    if (isMuted) return;
    stopVoice();

    if (audioPath) {
      const audio = new Audio(audioPath);
      currentAudio = audio;
      audio.play().catch(() => {
        speakText(fallbackText);
      });
    } else {
      speakText(fallbackText);
    }
  }

  function playTone(freq, duration, type = "sine", delay = 0, volume = 0.18) {
    if (isMuted) return;
    unlock();
    if (!audioCtx) return;

    const startTime = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  function playClick() {
    playTone(540, 0.08, "triangle", 0, 0.14);
  }

  function playCorrect() {
    playTone(523.25, 0.12, "sine", 0, 0.2);
    playTone(659.25, 0.16, "sine", 0.1, 0.2);
  }

  function playWrong() {
    playTone(260, 0.16, "sine", 0, 0.15);
    playTone(210, 0.2, "sine", 0.14, 0.14);
  }

  function playWin() {
    playTone(523.25, 0.14, "triangle", 0, 0.22);
    playTone(659.25, 0.14, "triangle", 0.12, 0.22);
    playTone(783.99, 0.16, "triangle", 0.24, 0.22);
    playTone(1046.5, 0.35, "triangle", 0.38, 0.24);
  }

  return {
    unlock,
    toggleMute,
    getMuted,
    stopVoice,
    playVoice,
    playClick,
    playCorrect,
    playWrong,
    playWin
  };
})();