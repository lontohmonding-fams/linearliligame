document.addEventListener("DOMContentLoaded", () => {
  const screens = {
    start: document.getElementById("screen-start"),
    modes: document.getElementById("screen-modes"),
    levels: document.getElementById("screen-levels"),
    play: document.getElementById("screen-play")
  };

  const els = {
    btnStart: document.getElementById("btn-start"),
    btnMute: document.getElementById("btn-mute"),
    modeGrid: document.getElementById("mode-grid"),
    btnBackModes: document.getElementById("btn-back-modes"),
    levelModeTitle: document.getElementById("level-mode-title"),
    levelGrid: document.getElementById("level-grid"),
    btnBackLevels: document.getElementById("btn-back-levels"),
    btnRepeatVoice: document.getElementById("btn-repeat-voice"),
    badge: document.getElementById("play-level-badge"),
    instruction: document.getElementById("play-instruction"),
    visual: document.getElementById("play-visual"),
    workspace: document.getElementById("play-workspace"),
    feedback: document.getElementById("play-feedback"),
    modalWin: document.getElementById("modal-win"),
    winTitle: document.getElementById("win-title"),
    winMessage: document.getElementById("win-message"),
    btnReplayLevel: document.getElementById("btn-replay-level"),
    btnNextLevel: document.getElementById("btn-next-level")
  };

  let activeMode = null;
  let activeLevelIndex = 0;

  function showScreen(name) {
    Object.values(screens).forEach((s) => s.classList.remove("active"));
    screens[name].classList.add("active");
  }

  function openModes() {
    window.AudioManager.stopVoice();
    window.GameEngine.renderModes(els.modeGrid, (mode) => {
      activeMode = mode;
      openLevels();
    });
    showScreen("modes");
    window.AudioManager.playVoice("", "Ayo pilih permainan yang kamu suka!");
  }

  function openLevels() {
    if (!activeMode) return;
    window.AudioManager.stopVoice();
    els.levelModeTitle.textContent = `${activeMode.icon} ${activeMode.title}`;
    window.GameEngine.renderLevels(activeMode, els.levelGrid, (levelIndex) => {
      activeLevelIndex = levelIndex;
      openPlay();
    });
    showScreen("levels");
  }

  function openPlay() {
    els.modalWin.classList.add("hidden");
    showScreen("play");
    window.GameEngine.startLevel(activeMode, activeLevelIndex, els, () => {
      const isLastLevel = activeLevelIndex >= activeMode.levels.length - 1;
      els.winTitle.textContent = isLastLevel ? "Juara Hebat! 🏆" : "Hebat Sekali!";
      els.winMessage.textContent = isLastLevel
        ? `Semua level ${activeMode.title} sudah kamu selesaikan!`
        : `Level ${activeLevelIndex + 2} sekarang sudah terbuka!`;
      els.btnNextLevel.textContent = isLastLevel ? "Pilih Game Lain 🎉" : "Lanjut Level ➡";
      els.modalWin.classList.remove("hidden");
    });
  }

  els.btnStart.addEventListener("click", () => {
    window.AudioManager.unlock();
    window.AudioManager.playClick();
    openModes();
  });

  els.btnMute.addEventListener("click", () => {
    const muted = window.AudioManager.toggleMute();
    els.btnMute.textContent = muted ? "🔇" : "🔊";
  });

  els.btnBackModes.addEventListener("click", () => {
    window.AudioManager.playClick();
    openModes();
  });

  els.btnBackLevels.addEventListener("click", () => {
    window.AudioManager.playClick();
    openLevels();
  });

  els.btnRepeatVoice.addEventListener("click", () => {
    window.AudioManager.playClick();
    window.GameEngine.repeatCurrentVoice();
  });

  els.btnReplayLevel.addEventListener("click", () => {
    window.AudioManager.playClick();
    openPlay();
  });

  els.btnNextLevel.addEventListener("click", () => {
    window.AudioManager.playClick();
    els.modalWin.classList.add("hidden");
    if (activeLevelIndex < activeMode.levels.length - 1) {
      activeLevelIndex++;
      openPlay();
    } else {
      openModes();
    }
  });
});