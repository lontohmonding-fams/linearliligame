window.GameEngine = (() => {
  const PROGRESS_KEY = "linearliligame_progress_v2";
  const CUSTOM_LEVELS_KEY = "linearliligame_ai_levels_v2";

  let currentLevelData = null;
  let isTransitioning = false;

  function loadJson(key, fallback) {
    try {
      const val = JSON.parse(localStorage.getItem(key));
      return val && typeof val === "object" ? val : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function saveJson(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {}
  }

  function getProgress() {
    return loadJson(PROGRESS_KEY, {});
  }

  function getModeStat(modeId) {
    const p = getProgress();
    if (!p[modeId]) {
      p[modeId] = { unlocked: 1, completed: 0, mistakes: 0, replays: 0 };
      saveJson(PROGRESS_KEY, p);
    }
    return p[modeId];
  }

  function recordMistake(modeId) {
    const p = getProgress();
    const s = p[modeId] || { unlocked: 1, completed: 0, mistakes: 0, replays: 0 };
    s.mistakes += 1;
    p[modeId] = s;
    saveJson(PROGRESS_KEY, p);
  }

  function unlockNextLevel(modeId, currentLevel, totalLevels) {
    const p = getProgress();
    const s = p[modeId] || { unlocked: 1, completed: 0, mistakes: 0, replays: 0 };
    const nextLevel = Math.min(currentLevel + 1, totalLevels + 1);
    if (nextLevel > s.unlocked) s.unlocked = nextLevel;
    s.completed = Math.max(s.completed, currentLevel);
    p[modeId] = s;
    saveJson(PROGRESS_KEY, p);
  }

  function getModeLevels(mode) {
    const custom = loadJson(CUSTOM_LEVELS_KEY, {});
    if (Array.isArray(custom[mode.id]) && custom[mode.id].length > 0) {
      return custom[mode.id];
    }
    return mode.levels;
  }

  function setCustomLevels(modeId, newLevels) {
    const custom = loadJson(CUSTOM_LEVELS_KEY, {});
    custom[modeId] = newLevels;
    saveJson(CUSTOM_LEVELS_KEY, custom);

    const p = getProgress();
    const s = p[modeId] || { unlocked: 1, completed: 0, mistakes: 0, replays: 0 };
    s.unlocked = 1;
    s.replays = (s.replays || 0) + 1;
    p[modeId] = s;
    saveJson(PROGRESS_KEY, p);
  }

  function resetProgress() {
    localStorage.removeItem(PROGRESS_KEY);
    localStorage.removeItem(CUSTOM_LEVELS_KEY);
  }

  function getStatsSummary() {
    return window.GAME_MODES.map((m) => {
      const s = getModeStat(m.id);
      return {
        mode: m.title,
        area: m.area,
        levelTercapai: Math.min(s.unlocked, m.levels.length),
        levelSelesai: s.completed,
        percobaanSalah: s.mistakes,
        jumlahUlangAi: s.replays || 0
      };
    });
  }

  function renderModes(container, recommendedOrder, onSelectMode) {
    container.innerHTML = "";
    const order = Array.isArray(recommendedOrder) && recommendedOrder.length
      ? recommendedOrder
      : window.GAME_MODES.map((m) => m.id);

    const sortedModes = [...window.GAME_MODES].sort((a, b) => {
      const ia = order.indexOf(a.id);
      const ib = order.indexOf(b.id);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });

    sortedModes.forEach((mode, idx) => {
      const stat = getModeStat(mode.id);
      const total = getModeLevels(mode).length;
      const done = Math.min(stat.unlocked - 1, total);

      const card = document.createElement("button");
      card.className = "mode-card";
      card.style.borderColor = mode.color;
      card.innerHTML = `
        ${idx < 2 ? '<span class="ai-badge">✨ Rekomendasi AI</span>' : ""}
        <div class="mode-icon">${mode.icon}</div>
        <div class="mode-title" style="color:${mode.color}">${mode.title}</div>
        <div class="mode-area">${mode.area}</div>
        <div class="mode-progress">Lolos: ${done} / ${total} Level</div>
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
    const stat = getModeStat(mode.id);
    const levels = getModeLevels(mode);

    levels.forEach((lvl, index) => {
      const num = lvl.level || index + 1;
      const isUnlocked = num <= stat.unlocked;
      const isCompleted = num < stat.unlocked;

      const btn = document.createElement("button");
      btn.className = "level-btn";
      if (isCompleted) btn.classList.add("completed");
      if (!isUnlocked) btn.classList.add("locked");

      const icon = !isUnlocked ? "🔒" : isCompleted ? "⭐" : "▶";
      btn.innerHTML = `<span class="level-emoji">${icon}</span><span>Level ${num}</span>`;

      btn.addEventListener("click", () => {
        if (!isUnlocked) {
          window.AudioManager.playWrong();
          window.AudioManager.playVoice("", "Selesaikan level sebelumnya dulu ya supaya gemboknya terbuka!");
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

  function triggerWrong(modeId, element, feedbackEl, msg, voiceHint) {
    recordMistake(modeId);
    window.AudioManager.playWrong();
    feedbackEl.textContent = msg;
    if (voiceHint) window.AudioManager.playVoice("", voiceHint);
    element.classList.remove("shake");
    void element.offsetWidth;
    element.classList.add("shake");
  }

  function triggerWin(mode, levelNum, totalLevels, onWin) {
    if (isTransitioning) return;
    isTransitioning = true;
    unlockNextLevel(mode.id, levelNum, totalLevels);
    window.AudioManager.playWin();
    setTimeout(() => {
      window.AudioManager.playVoice("", "Hore! Hebat sekali! Kamu berhasil lolos ke level berikutnya!");
      onWin(levelNum, totalLevels);
      isTransitioning = false;
    }, 550);
  }

  function renderSambungHuruf(mode, lvl, total, els, onWin) {
    els.visual.appendChild(window.MediaService.createPhotoElement(lvl));
    const word = (lvl.word || "API").toUpperCase();
    const slotsWrap = document.createElement("div");
    slotsWrap.className = "letter-slots";
    const slotEls = [];

    for (let i = 0; i < word.length; i++) {
      const slot = document.createElement("div");
      slot.className = "letter-slot";
      slot.textContent = "_";
      slotsWrap.appendChild(slot);
      slotEls.push(slot);
    }

    const choicesWrap = document.createElement("div");
    choicesWrap.className = "letter-choices";
    let idx = 0;
    const letters = Array.isArray(lvl.letters) && lvl.letters.length ? lvl.letters : word.split("").sort();

    letters.forEach((letter) => {
      const tile = document.createElement("button");
      tile.className = "letter-tile";
      tile.textContent = letter.toUpperCase();
      tile.addEventListener("click", () => {
        if (isTransitioning || tile.classList.contains("used")) return;
        const expected = word[idx];
        if (letter.toUpperCase() === expected) {
          tile.classList.add("used");
          slotEls[idx].textContent = expected;
          slotEls[idx].classList.add("filled");
          els.feedback.textContent = "Pintar! Lanjutkan huruf berikutnya!";
          window.AudioManager.playCorrect();
          idx++;
          if (idx === word.length) {
            els.feedback.textContent = `Benar! ${word}! 🎉`;
            triggerWin(mode, lvl.level, total, onWin);
          } else {
            window.AudioManager.playVoice("", expected);
          }
        } else {
          triggerWrong(mode.id, tile, els.feedback, `Belum tepat! Cari huruf "${expected}" ya!`, `Yuk cari huruf ${expected}`);
        }
      });
      choicesWrap.appendChild(tile);
    });

    els.workspace.appendChild(slotsWrap);
    els.workspace.appendChild(choicesWrap);
  }

  function renderChoiceMode(mode, lvl, total, els, onWin) {
    if (mode.id === "cocokkan-habitat" && lvl.subject) {
      els.visual.appendChild(window.MediaService.createPhotoElement(lvl.subject));
      const subLabel = document.createElement("div");
      subLabel.className = "choice-label";
      subLabel.style.fontSize = "26px";
      subLabel.textContent = lvl.subject.label;
      els.visual.appendChild(subLabel);
    } else if (mode.id === "tebak-emosi" && lvl.story) {
      const storyBox = document.createElement("div");
      storyBox.style.fontSize = "22px";
      storyBox.style.fontWeight = "bold";
      storyBox.style.textAlign = "center";
      storyBox.textContent = `📖 "${lvl.story}"`;
      els.visual.appendChild(storyBox);
    } else {
      const hintBtn = document.createElement("button");
      hintBtn.className = "btn-nav";
      hintBtn.style.fontSize = "22px";
      hintBtn.textContent = "🔊 Dengarkan Petunjuk Suara";
      hintBtn.addEventListener("click", () => window.AudioManager.playVoice("", lvl.voiceText));
      els.visual.appendChild(hintBtn);
    }

    const grid = document.createElement("div");
    grid.className = "choice-grid";
    (lvl.options || []).forEach((opt) => {
      const card = document.createElement("button");
      card.className = "choice-card";
      card.appendChild(window.MediaService.createPhotoElement(opt));
      const label = document.createElement("span");
      label.className = "choice-label";
      label.textContent = opt.label;
      card.appendChild(label);

      card.addEventListener("click", () => {
        if (isTransitioning) return;
        if (opt.id === lvl.targetId) {
          card.style.borderColor = "#22c55e";
          card.style.background = "#dcfce7";
          els.feedback.textContent = `Benar! ${opt.label}! 🎉`;
          window.AudioManager.playCorrect();
          triggerWin(mode, lvl.level, total, onWin);
        } else {
          triggerWrong(mode.id, card, els.feedback, `Itu ${opt.label}. Yuk coba pilih lagi ya!`, `Itu ${opt.label}. Ayo coba cari lagi ya!`);
        }
      });
      grid.appendChild(card);
    });
    els.workspace.appendChild(grid);
  }

  function renderHitungBenda(mode, lvl, total, els, onWin) {
    let tapped = 0;
    const count = Number(lvl.count) || 3;
    for (let i = 0; i < count; i++) {
      const btn = document.createElement("button");
      btn.className = "count-item-btn";
      btn.appendChild(window.MediaService.createPhotoElement(lvl, "mini"));
      btn.addEventListener("click", () => {
        tapped = (tapped % count) + 1;
        window.AudioManager.playClick();
        window.AudioManager.playVoice("", String(tapped));
      });
      els.visual.appendChild(btn);
    }

    const grid = document.createElement("div");
    grid.className = "choice-grid";
    (lvl.options || [count - 1, count, count + 1]).forEach((num) => {
      const card = document.createElement("button");
      card.className = "choice-card number-card";
      card.textContent = num;
      card.addEventListener("click", () => {
        if (isTransitioning) return;
        if (Number(num) === count) {
          card.style.background = "#22c55e";
          els.feedback.textContent = `Pintar! Jumlahnya ada ${num}! 🎉`;
          window.AudioManager.playCorrect();
          triggerWin(mode, lvl.level, total, onWin);
        } else {
          triggerWrong(mode.id, card, els.feedback, "Belum tepat, yuk hitung lagi pelan-pelan!", "Belum tepat, ayo hitung lagi pelan-pelan ya!");
        }
      });
      grid.appendChild(card);
    });
    els.workspace.appendChild(grid);
  }

  function renderLanjutkanPola(mode, lvl, total, els, onWin) {
    const row = document.createElement("div");
    row.className = "pattern-row";
    (lvl.sequence || []).forEach((item) => {
      row.appendChild(window.MediaService.createPhotoElement(item, "mini"));
    });
    const qBox = document.createElement("div");
    qBox.className = "letter-slot";
    qBox.textContent = "?";
    row.appendChild(qBox);
    els.visual.appendChild(row);

    const grid = document.createElement("div");
    grid.className = "choice-grid";
    (lvl.options || []).forEach((opt) => {
      const card = document.createElement("button");
      card.className = "choice-card";
      card.appendChild(window.MediaService.createPhotoElement(opt, "small"));
      const label = document.createElement("span");
      label.className = "choice-label";
      label.textContent = opt.label;
      card.appendChild(label);

      card.addEventListener("click", () => {
        if (isTransitioning) return;
        if (opt.id === lvl.answerId) {
          card.style.borderColor = "#22c55e";
          card.style.background = "#dcfce7";
          els.feedback.textContent = `Hebat! Polanya dilanjutkan dengan ${opt.label}! 🎉`;
          window.AudioManager.playCorrect();
          triggerWin(mode, lvl.level, total, onWin);
        } else {
          triggerWrong(mode.id, card, els.feedback, "Coba lihat urutan gambarnya lagi ya!", "Hampir benar! Lihat urutan gambarnya lagi ya!");
        }
      });
      grid.appendChild(card);
    });
    els.workspace.appendChild(grid);
  }

  function renderMemoryMatch(mode, lvl, total, els, onWin) {
    els.visual.innerHTML = `<div style="font-size:20px; font-weight:bold;">🃏 Ketuk 2 kartu untuk mencari gambar yang sama!</div>`;
    const deck = [];
    (lvl.pairs || []).forEach((p) => {
      deck.push({ ...p, uid: `${p.id}-1` });
      deck.push({ ...p, uid: `${p.id}-2` });
    });
    deck.sort(() => Math.random() - 0.5);

    const grid = document.createElement("div");
    grid.className = "memory-grid";
    let flipped = [];
    let matchedPairs = 0;
    let lockBoard = false;

    deck.forEach((item) => {
      const card = document.createElement("button");
      card.className = "memory-card";
      card.textContent = "❓";

      card.addEventListener("click", () => {
        if (lockBoard || isTransitioning || card.classList.contains("flipped") || card.classList.contains("matched")) return;
        window.AudioManager.playClick();
        card.classList.add("flipped");
        card.innerHTML = "";
        card.appendChild(window.MediaService.createPhotoElement(item, "mini"));
        flipped.push({ card, item });

        if (flipped.length === 2) {
          lockBoard = true;
          const [a, b] = flipped;
          if (a.item.id === b.item.id) {
            a.card.classList.add("matched");
            b.card.classList.add("matched");
            matchedPairs++;
            window.AudioManager.playCorrect();
            els.feedback.textContent = `Ketemu pasangan ${a.item.label}! ⭐`;
            flipped = [];
            lockBoard = false;
            if (matchedPairs === (lvl.pairs || []).length) {
              triggerWin(mode, lvl.level, total, onWin);
            }
          } else {
            recordMistake(mode.id);
            window.AudioManager.playWrong();
            els.feedback.textContent = "Belum kembar, ingat posisinya ya!";
            setTimeout(() => {
              a.card.classList.remove("flipped");
              b.card.classList.remove("flipped");
              a.card.textContent = "❓";
              b.card.textContent = "❓";
              flipped = [];
              lockBoard = false;
            }, 850);
          }
        }
      });
      grid.appendChild(card);
    });
    els.workspace.appendChild(grid);
  }

  function startLevel(mode, levelIndex, els, onWin) {
    const levels = getModeLevels(mode);
    const lvl = levels[levelIndex];
    const levelNum = lvl.level || levelIndex + 1;
    lvl.level = levelNum;
    currentLevelData = lvl;
    isTransitioning = false;

    els.badge.textContent = `${mode.title} • Level ${levelNum}`;
    els.instruction.textContent = lvl.instruction || "Ayo bermain!";
    els.visual.innerHTML = "";
    els.workspace.innerHTML = "";
    els.feedback.textContent = "";

    if (mode.id === "sambung-huruf") renderSambungHuruf(mode, lvl, levels.length, els, onWin);
    else if (mode.id === "hitung-benda") renderHitungBenda(mode, lvl, levels.length, els, onWin);
    else if (mode.id === "lanjutkan-pola") renderLanjutkanPola(mode, lvl, levels.length, els, onWin);
    else if (mode.id === "memory-match") renderMemoryMatch(mode, lvl, levels.length, els, onWin);
    else renderChoiceMode(mode, lvl, levels.length, els, onWin);

    window.AudioManager.playVoice("", lvl.voiceText || lvl.instruction);
  }

  function repeatCurrentVoice() {
    if (currentLevelData) {
      window.AudioManager.playVoice("", currentLevelData.voiceText || currentLevelData.instruction);
    }
  }

  return {
    getModeLevels,
    setCustomLevels,
    resetProgress,
    getStatsSummary,
    renderModes,
    renderLevels,
    startLevel,
    repeatCurrentVoice
  };
})();