window.GameEngine = (() => {
  const STORAGE_KEY = "linearliligame_progress_v1";
  let currentLevelData = null;
  let isTransitioning = false;

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && typeof saved === "object") return saved;
    } catch (e) {}
    return {};
  }

  function saveProgress(progress) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {}
  }

  function getUnlockedLevel(modeId) {
    const progress = loadProgress();
    return progress[modeId] || 1;
  }

  function unlockNextLevel(modeId, currentLevel, totalLevels) {
    const progress = loadProgress();
    const currentUnlocked = progress[modeId] || 1;
    const nextLevel = Math.min(currentLevel + 1, totalLevels + 1);
    if (nextLevel > currentUnlocked) {
      progress[modeId] = nextLevel;
      saveProgress(progress);
    }
  }

  function createVisualNode(item) {
    if (item.image) {
      const img = document.createElement("img");
      img.src = item.image;
      img.alt = item.label || item.word || "Gambar";
      img.className = "visual-img";
      img.onerror = () => {
        const span = document.createElement("span");
        span.className = "visual-emoji";
        span.textContent = item.emoji || "⭐";
        img.replaceWith(span);
      };
      return img;
    }
    const span = document.createElement("span");
    span.className = "visual-emoji";
    span.textContent = item.emoji || "⭐";
    return span;
  }

  function renderModes(container, onSelectMode) {
    container.innerHTML = "";
    window.GAME_MODES.forEach((mode) => {
      const unlocked = getUnlockedLevel(mode.id);
      const completedCount = Math.min(unlocked - 1, mode.levels.length);

      const card = document.createElement("button");
      card.className = "mode-card";
      card.style.borderColor = mode.color;
      card.innerHTML = `
        <div class="mode-icon">${mode.icon}</div>
        <div class="mode-title" style="color:${mode.color}">${mode.title}</div>
        <div class="mode-progress">Selesai: ${completedCount} / ${mode.levels.length} Level</div>
      `;
      card.addEventListener("click", () => {
        window.AudioManager.playClick();
        onSelectMode(mode);
      });
      container.appendChild(card);
    });
  }

  function renderLevels(mode, container, onSelectLevel) {
    container.innerHTML = "";
    const unlocked = getUnlockedLevel(mode.id);

    mode.levels.forEach((lvl, index) => {
      const isUnlocked = lvl.level <= unlocked;
      const isCompleted = lvl.level < unlocked;

      const btn = document.createElement("button");
      btn.className = "level-btn";
      if (isCompleted) btn.classList.add("completed");
      if (!isUnlocked) btn.classList.add("locked");

      const statusIcon = !isUnlocked ? "🔒" : isCompleted ? "⭐" : "▶";
      btn.innerHTML = `
        <span class="level-emoji">${statusIcon}</span>
        <span>Level ${lvl.level}</span>
      `;

      btn.addEventListener("click", () => {
        if (!isUnlocked) {
          window.AudioManager.playWrong();
          window.AudioManager.playVoice("", "Selesaikan level sebelumnya dulu ya!");
          btn.classList.remove("shake");
          void btn.offsetWidth;
          btn.classList.add("shake");
          return;
        }
        window.AudioManager.playClick();
        onSelectLevel(index);
      });

      container.appendChild(btn);
    });
  }

  function triggerWrong(element, feedbackEl, message, voiceHint) {
    window.AudioManager.playWrong();
    feedbackEl.textContent = message;
    if (voiceHint) {
      window.AudioManager.playVoice("", voiceHint);
    }
    element.classList.remove("shake");
    void element.offsetWidth;
    element.classList.add("shake");
  }

  function triggerWin(mode, levelData, onWin) {
    if (isTransitioning) return;
    isTransitioning = true;
    unlockNextLevel(mode.id, levelData.level, mode.levels.length);
    window.AudioManager.playWin();
    setTimeout(() => {
      window.AudioManager.playVoice("", "Hore! Hebat sekali! Kamu lolos ke level berikutnya!");
      onWin(levelData);
      isTransitioning = false;
    }, 550);
  }

  function renderSambungHuruf(mode, levelData, els, onWin) {
    els.visual.appendChild(createVisualNode(levelData));

    const slotsWrap = document.createElement("div");
    slotsWrap.className = "letter-slots";
    const slotEls = [];

    for (let i = 0; i < levelData.word.length; i++) {
      const slot = document.createElement("div");
      slot.className = "letter-slot";
      slot.textContent = "_";
      slotsWrap.appendChild(slot);
      slotEls.push(slot);
    }

    const choicesWrap = document.createElement("div");
    choicesWrap.className = "letter-choices";
    let currentIndex = 0;

    levelData.letters.forEach((letter) => {
      const tile = document.createElement("button");
      tile.className = "letter-tile";
      tile.textContent = letter;

      tile.addEventListener("click", () => {
        if (isTransitioning || tile.classList.contains("used")) return;
        const expected = levelData.word[currentIndex];

        if (letter === expected) {
          tile.classList.add("used");
          slotEls[currentIndex].textContent = letter;
          slotEls[currentIndex].classList.add("filled");
          els.feedback.textContent = "Bagus! Lanjutkan huruf berikutnya!";
          window.AudioManager.playCorrect();
          currentIndex++;

          if (currentIndex === levelData.word.length) {
            els.feedback.textContent = `Benar! ${levelData.word}! 🎉`;
            triggerWin(mode, levelData, onWin);
          } else {
            window.AudioManager.playVoice("", letter);
          }
        } else {
          triggerWrong(
            tile,
            els.feedback,
            `Belum tepat! Cari huruf "${expected}" ya!`,
            `Coba cari huruf ${expected}`
          );
        }
      });

      choicesWrap.appendChild(tile);
    });

    els.workspace.appendChild(slotsWrap);
    els.workspace.appendChild(choicesWrap);
  }

  function renderTebakGambar(mode, levelData, els, onWin) {
    const promptBtn = document.createElement("button");
    promptBtn.className = "btn-nav";
    promptBtn.style.fontSize = "24px";
    promptBtn.textContent = "🔊 Dengarkan Petunjuk";
    promptBtn.addEventListener("click", () => {
      window.AudioManager.playVoice(levelData.voiceAudio, levelData.voiceText);
    });
    els.visual.appendChild(promptBtn);

    const grid = document.createElement("div");
    grid.className = "choice-grid";

    levelData.options.forEach((opt) => {
      const card = document.createElement("button");
      card.className = "choice-card";
      card.appendChild(createVisualNode(opt));

      const label = document.createElement("span");
      label.className = "choice-label";
      label.textContent = opt.label;
      card.appendChild(label);

      card.addEventListener("click", () => {
        if (isTransitioning) return;
        if (opt.id === levelData.targetId) {
          card.style.borderColor = "#48bb78";
          card.style.background = "#f0fff4";
          els.feedback.textContent = `Pintar! Itu ${opt.label}! 🎉`;
          window.AudioManager.playCorrect();
          triggerWin(mode, levelData, onWin);
        } else {
          triggerWrong(
            card,
            els.feedback,
            `Itu ${opt.label}. Yuk coba pilih lagi ya!`,
            `Itu ${opt.label}. Ayo coba cari lagi ya!`
          );
        }
      });

      grid.appendChild(card);
    });

    els.workspace.appendChild(grid);
  }

  function renderHitungBenda(mode, levelData, els, onWin) {
    let tappedCount = 0;

    for (let i = 0; i < levelData.count; i++) {
      const itemBtn = document.createElement("button");
      itemBtn.className = "count-item";
      itemBtn.style.background = "transparent";
      itemBtn.textContent = levelData.itemEmoji;
      itemBtn.addEventListener("click", () => {
        tappedCount = (tappedCount % levelData.count) + 1;
        window.AudioManager.playClick();
        window.AudioManager.playVoice("", String(tappedCount));
      });
      els.visual.appendChild(itemBtn);
    }

    const grid = document.createElement("div");
    grid.className = "choice-grid";

    levelData.options.forEach((num) => {
      const card = document.createElement("button");
      card.className = "choice-card number-card";
      card.textContent = num;

      card.addEventListener("click", () => {
        if (isTransitioning) return;
        if (num === levelData.count) {
          card.style.background = "#48bb78";
          els.feedback.textContent = `Benar! Jumlahnya ada ${num}! 🎉`;
          window.AudioManager.playCorrect();
          triggerWin(mode, levelData, onWin);
        } else {
          triggerWrong(
            card,
            els.feedback,
            "Belum tepat, yuk hitung lagi pelan-pelan!",
            "Belum tepat, ayo hitung lagi pelan-pelan ya!"
          );
        }
      });

      grid.appendChild(card);
    });

    els.workspace.appendChild(grid);
  }

  function startLevel(mode, levelIndex, els, onWin) {
    const levelData = mode.levels[levelIndex];
    currentLevelData = levelData;
    isTransitioning = false;

    els.badge.textContent = `${mode.title} • Level ${levelData.level}`;
    els.instruction.textContent = levelData.instruction;
    els.visual.innerHTML = "";
    els.workspace.innerHTML = "";
    els.feedback.textContent = "";

    if (mode.id === "sambung-huruf") {
      renderSambungHuruf(mode, levelData, els, onWin);
    } else if (mode.id === "tebak-gambar") {
      renderTebakGambar(mode, levelData, els, onWin);
    } else if (mode.id === "hitung-benda") {
      renderHitungBenda(mode, levelData, els, onWin);
    }

    window.AudioManager.playVoice(levelData.voiceAudio, levelData.voiceText);
  }

  function repeatCurrentVoice() {
    if (!currentLevelData) return;
    window.AudioManager.playVoice(
      currentLevelData.voiceAudio,
      currentLevelData.voiceText
    );
  }

  return {
    renderModes,
    renderLevels,
    startLevel,
    repeatCurrentVoice
  };
})();