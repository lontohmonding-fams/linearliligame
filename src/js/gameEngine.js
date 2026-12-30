window.GameEngine = (() => {
  const PROGRESS_KEY = "linearliligame_progress_v3";
  const CUSTOM_LEVELS_KEY = "linearliligame_ai_levels_v3";
  const DAILY_KEY = "linearliligame_daily_v3";
  const MAX_LEVELS = 100;

  let currentLevelData = null;
  let isTransitioning = false;

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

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

  function getDailyStats() {
    const d = loadJson(DAILY_KEY, {});
    const today = todayStr();
    if (d.date !== today) {
      const fresh = { date: today, levelsDone: 0, secondsPlayed: 0 };
      saveJson(DAILY_KEY, fresh);
      return fresh;
    }
    return d;
  }

  function incrementDailyLevels() {
    const d = getDailyStats();
    d.levelsDone = (d.levelsDone || 0) + 1;
    saveJson(DAILY_KEY, d);
    return d;
  }

  function addDailySeconds(sec = 1) {
    const d = getDailyStats();
    d.secondsPlayed = (d.secondsPlayed || 0) + sec;
    saveJson(DAILY_KEY, d);
    return d;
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

  function unlockNextLevel(modeId, currentLevel, maxCap) {
    const p = getProgress();
    const s = p[modeId] || { unlocked: 1, completed: 0, mistakes: 0, replays: 0 };
    const nextLevel = Math.min(currentLevel + 1, Math.min(maxCap, MAX_LEVELS) + 1);
    if (nextLevel > s.unlocked) s.unlocked = nextLevel;
    s.completed = Math.max(s.completed, currentLevel);
    p[modeId] = s;
    saveJson(PROGRESS_KEY, p);
    incrementDailyLevels();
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
    const normalized = newLevels.slice(0, MAX_LEVELS).map((lvl, idx) => ({ ...lvl, level: idx + 1 }));
    custom[modeId] = normalized;
    saveJson(CUSTOM_LEVELS_KEY, custom);

    const p = getProgress();
    const s = p[modeId] || { unlocked: 1, completed: 0, mistakes: 0, replays: 0 };
    s.unlocked = 1;
    s.replays = (s.replays || 0) + 1;
    p[modeId] = s;
    saveJson(PROGRESS_KEY, p);
  }

  function appendCustomLevels(mode, extraLevels) {
    const existing = getModeLevels(mode);
    const startNum = existing.length + 1;
    const normalized = extraLevels.map((lvl, idx) => ({ ...lvl, level: startNum + idx }));
    const merged = [...existing, ...normalized].slice(0, MAX_LEVELS);
    const custom = loadJson(CUSTOM_LEVELS_KEY, {});
    custom[mode.id] = merged;
    saveJson(CUSTOM_LEVELS_KEY, custom);
    return merged;
  }

  // Generator labirin Coding Mobil yang 100% pasti bisa diselesaikan (hingga 100 level)
  function generateCarBatch(startLevel, count = 5) {
    const batch = [];
    for (let i = 0; i < count; i++) {
      const lvlNum = startLevel + i;
      if (lvlNum > MAX_LEVELS) break;
      const size = lvlNum <= 5 ? 3 : lvlNum <= 20 ? 4 : 5;
      const start = { r: size - 1, c: 0 };
      const goal = { r: 0, c: size - 1 };

      // Buat 1 jalur aman acak dari start ke goal
      const safeSet = new Set([`${start.r},${start.c}`, `${goal.r},${goal.c}`]);
      let r = start.r;
      let c = start.c;
      while (r > goal.r || c < goal.c) {
        if (r > goal.r && c < goal.c) {
          if (Math.random() < 0.5) r--;
          else c++;
        } else if (r > goal.r) {
          r--;
        } else {
          c++;
        }
        safeSet.add(`${r},${c}`);
      }

      const obstacles = [];
      const maxObs = Math.min(Math.floor(size * size * 0.35), 2 + Math.floor(lvlNum / 3));
      for (let rr = 0; rr < size; rr++) {
        for (let cc = 0; cc < size; cc++) {
          if (!safeSet.has(`${rr},${cc}`) && obstacles.length < maxObs && Math.random() < 0.55) {
            obstacles.push({ r: rr, c: cc });
          }
        }
      }

      batch.push({
        level: lvlNum,
        gridSize: size,
        start,
        goal,
        obstacles,
        instruction: `Level ${lvlNum}: Arahkan mobil melewati rintangan ke finis!`,
        voiceText: `Level ${lvlNum}. Ayo susun panah dengan hati-hati supaya mobil sampai finis.`
      });
    }
    return batch;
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
        levelTercapai: s.unlocked,
        levelSelesai: s.completed,
        percobaanSalah: s.mistakes,
        jumlahUlangAi: s.replays || 0
      };
    });
  }

  function renderModes(container, recommendedOrder, targetTotalLevels, onSelectMode) {
    container.innerHTML = "";
    const order = Array.isArray(recommendedOrder) && recommendedOrder.length
      ? recommendedOrder
      : window.GAME_MODES.map((m) => m.id);

    const sortedModes = [...window.GAME_MODES].sort((a, b) => {
      const ia = order.indexOf(a.id);
      const ib = order.indexOf(b.id);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });

    const planTotal = Math.min(MAX_LEVELS, Math.max(5, Number(targetTotalLevels) || 30));

    sortedModes.forEach((mode, idx) => {
      const stat = getModeStat(mode.id);
      const done = Math.min(stat.unlocked - 1, planTotal);

      const card = document.createElement("button");
      card.className = "mode-card";
      card.style.borderColor = mode.color;
      card.innerHTML = `
        ${idx < 2 ? '<span class="ai-badge">✨ Rekomendasi AI</span>' : ""}
        <div class="mode-icon">${mode.icon}</div>
        <div class="mode-title" style="color:${mode.color}">${mode.title}</div>
        <div class="mode-area">${mode.area}</div>
        <div class="mode-progress">Lolos: ${done} / ${planTotal} Level</div>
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
          window.AudioManager.playVoice("", "Selesaikan level sebelumnya dulu ya supaya gemboknya terbuka.");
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
    if (element) {
      element.classList.remove("shake");
      void element.offsetWidth;
      element.classList.add("shake");
    }
  }

  function triggerWin(mode, levelNum, maxCap, onWin) {
    if (isTransitioning) return;
    isTransitioning = true;
    unlockNextLevel(mode.id, levelNum, maxCap);
    window.AudioManager.playWin();
    setTimeout(() => {
      window.AudioManager.playVoice("", "Hore, hebat sekali. Kamu berhasil lolos ke level berikutnya.");
      onWin(levelNum);
      isTransitioning = false;
    }, 550);
  }

  function renderCodingMobil(mode, lvl, maxCap, els, onWin) {
    const size = lvl.gridSize || 3;
    const obstacles = lvl.obstacles || [];
    let carPos = { r: lvl.start.r, c: lvl.start.c };
    let commands = [];
    let isRunning = false;

    const DIRS = {
      U: { dr: -1, dc: 0, icon: "⬆️", name: "Atas" },
      D: { dr: 1, dc: 0, icon: "⬇️", name: "Bawah" },
      L: { dr: 0, dc: -1, icon: "⬅️", name: "Kiri" },
      R: { dr: 0, dc: 1, icon: "➡️", name: "Kanan" }
    };

    const gridEl = document.createElement("div");
    gridEl.className = "car-grid";
    gridEl.style.gridTemplateColumns = `repeat(${size}, 1fr)`;

    function isObstacle(r, c) {
      return obstacles.some((o) => o.r === r && o.c === c);
    }

    function drawBoard() {
      gridEl.innerHTML = "";
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const cell = document.createElement("div");
          cell.className = "car-cell";
          const isCar = carPos.r === r && carPos.c === c;
          const isGoal = lvl.goal.r === r && lvl.goal.c === c;
          const obs = isObstacle(r, c);

          if (obs) {
            cell.classList.add("obstacle");
            cell.textContent = "🌳";
          } else if (isCar && isGoal) {
            cell.classList.add("goal");
            cell.textContent = "🚗";
          } else if (isCar) {
            cell.textContent = "🚗";
          } else if (isGoal) {
            cell.classList.add("goal");
            cell.textContent = "🏁";
          }
          gridEl.appendChild(cell);
        }
      }
    }

    drawBoard();
    els.visual.appendChild(gridEl);

    const queueEl = document.createElement("div");
    queueEl.className = "code-queue";

    function drawQueue(activeIdx = -1) {
      queueEl.innerHTML = "";
      if (commands.length === 0) {
        queueEl.innerHTML = '<span style="color:#64748b; align-self:center;">Tekan panah untuk menyusun arah mobil</span>';
        return;
      }
      commands.forEach((cmd, idx) => {
        const chip = document.createElement("div");
        chip.className = `code-chip ${idx === activeIdx ? "active-step" : ""}`;
        chip.textContent = DIRS[cmd].icon;
        queueEl.appendChild(chip);
      });
    }
    drawQueue();

    const arrowPad = document.createElement("div");
    arrowPad.className = "arrow-pad";
    ["U", "D", "L", "R"].forEach((key) => {
      const btn = document.createElement("button");
      btn.className = "arrow-btn";
      btn.textContent = DIRS[key].icon;
      btn.setAttribute("aria-label", DIRS[key].name);
      btn.addEventListener("click", () => {
        if (isRunning || isTransitioning || commands.length >= 16) return;
        window.AudioManager.playClick();
        commands.push(key);
        drawQueue();
      });
      arrowPad.appendChild(btn);
    });

    const actions = document.createElement("div");
    actions.className = "arrow-pad";

    const btnUndo = document.createElement("button");
    btnUndo.className = "btn-secondary";
    btnUndo.textContent = "⬅ Hapus 1";
    btnUndo.addEventListener("click", () => {
      if (isRunning) return;
      window.AudioManager.playClick();
      commands.pop();
      drawQueue();
    });

    const btnClear = document.createElement("button");
    btnClear.className = "btn-secondary";
    btnClear.textContent = "🔄 Ulang";
    btnClear.addEventListener("click", () => {
      if (isRunning) return;
      window.AudioManager.playClick();
      commands = [];
      carPos = { r: lvl.start.r, c: lvl.start.c };
      els.feedback.textContent = "";
      drawBoard();
      drawQueue();
    });

    const btnRun = document.createElement("button");
    btnRun.className = "btn-primary";
    btnRun.textContent = "▶ JALANKAN MOBIL";
    btnRun.addEventListener("click", () => {
      if (isRunning || isTransitioning) return;
      if (commands.length === 0) {
        triggerWrong(mode.id, queueEl, els.feedback, "Pilih panah arahnya dulu ya!", "Tekan tombol panah dulu, lalu jalankan mobilnya.");
        return;
      }

      isRunning = true;
      carPos = { r: lvl.start.r, c: lvl.start.c };
      drawBoard();
      els.feedback.textContent = "Mobil sedang berjalan...";
      let stepIdx = 0;

      const timer = setInterval(() => {
        if (stepIdx >= commands.length) {
          clearInterval(timer);
          isRunning = false;
          if (carPos.r === lvl.goal.r && carPos.c === lvl.goal.c) {
            els.feedback.textContent = "Hore! Mobil sampai di finis! 🏁";
            triggerWin(mode, lvl.level, maxCap, onWin);
          } else {
            triggerWrong(mode.id, gridEl, els.feedback, "Hampir sampai! Tambah atau ubah arahnya ya!", "Hampir sampai. Ayo perbaiki arahnya lagi ya.");
            carPos = { r: lvl.start.r, c: lvl.start.c };
            drawBoard();
            drawQueue();
          }
          return;
        }

        const dir = DIRS[commands[stepIdx]];
        const nr = carPos.r + dir.dr;
        const nc = carPos.c + dir.dc;
        drawQueue(stepIdx);

        if (nr < 0 || nr >= size || nc < 0 || nc >= size || isObstacle(nr, nc)) {
          clearInterval(timer);
          isRunning = false;
          triggerWrong(mode.id, gridEl, els.feedback, "Ups, mobil menabrak! Ayo susun ulang arahnya!", "Ups, mobil menabrak. Ayo coba susun arahnya lagi ya.");
          setTimeout(() => {
            carPos = { r: lvl.start.r, c: lvl.start.c };
            drawBoard();
            drawQueue();
          }, 500);
          return;
        }

        carPos = { r: nr, c: nc };
        window.AudioManager.playClick();
        drawBoard();

        if (carPos.r === lvl.goal.r && carPos.c === lvl.goal.c) {
          clearInterval(timer);
          isRunning = false;
          els.feedback.textContent = "Hore! Mobil sampai di finis! 🏁";
          triggerWin(mode, lvl.level, maxCap, onWin);
          return;
        }

        stepIdx++;
      }, 420);
    });

    actions.appendChild(btnUndo);
    actions.appendChild(btnClear);
    actions.appendChild(btnRun);
    els.workspace.appendChild(queueEl);
    els.workspace.appendChild(arrowPad);
    els.workspace.appendChild(actions);
  }

  function renderSambungHuruf(mode, lvl, maxCap, els, onWin) {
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
            triggerWin(mode, lvl.level, maxCap, onWin);
          } else {
            window.AudioManager.playVoice("", expected);
          }
        } else {
          triggerWrong(mode.id, tile, els.feedback, `Belum tepat! Cari huruf "${expected}" ya!`, `Ayo cari huruf ${expected}`);
        }
      });
      choicesWrap.appendChild(tile);
    });

    els.workspace.appendChild(slotsWrap);
    els.workspace.appendChild(choicesWrap);
  }

  function renderChoiceMode(mode, lvl, maxCap, els, onWin) {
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
          triggerWin(mode, lvl.level, maxCap, onWin);
        } else {
          triggerWrong(mode.id, card, els.feedback, `Itu ${opt.label}. Yuk coba pilih lagi ya!`, `Itu ${opt.label}. Ayo coba cari lagi ya.`);
        }
      });
      grid.appendChild(card);
    });
    els.workspace.appendChild(grid);
  }

  function renderHitungBenda(mode, lvl, maxCap, els, onWin) {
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
          triggerWin(mode, lvl.level, maxCap, onWin);
        } else {
          triggerWrong(mode.id, card, els.feedback, "Belum tepat, yuk hitung lagi pelan-pelan!", "Belum tepat, ayo hitung lagi pelan-pelan ya.");
        }
      });
      grid.appendChild(card);
    });
    els.workspace.appendChild(grid);
  }

  function renderLanjutkanPola(mode, lvl, maxCap, els, onWin) {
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
          triggerWin(mode, lvl.level, maxCap, onWin);
        } else {
          triggerWrong(mode.id, card, els.feedback, "Coba lihat urutan gambarnya lagi ya!", "Hampir benar. Lihat urutan gambarnya lagi ya.");
        }
      });
      grid.appendChild(card);
    });
    els.workspace.appendChild(grid);
  }

  function renderMemoryMatch(mode, lvl, maxCap, els, onWin) {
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
              triggerWin(mode, lvl.level, maxCap, onWin);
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

  function startLevel(mode, levelIndex, targetTotalLevels, els, onWin) {
    const levels = getModeLevels(mode);
    const lvl = levels[levelIndex];
    const levelNum = lvl.level || levelIndex + 1;
    lvl.level = levelNum;
    currentLevelData = lvl;
    isTransitioning = false;

    const maxCap = Math.min(MAX_LEVELS, Math.max(levels.length, Number(targetTotalLevels) || 30));

    els.badge.textContent = `${mode.title} • Level ${levelNum}`;
    els.instruction.textContent = lvl.instruction || "Ayo bermain!";
    els.visual.innerHTML = "";
    els.workspace.innerHTML = "";
    els.feedback.textContent = "";

    if (mode.id === "coding-mobil") renderCodingMobil(mode, lvl, maxCap, els, onWin);
    else if (mode.id === "sambung-huruf") renderSambungHuruf(mode, lvl, maxCap, els, onWin);
    else if (mode.id === "hitung-benda") renderHitungBenda(mode, lvl, maxCap, els, onWin);
    else if (mode.id === "lanjutkan-pola") renderLanjutkanPola(mode, lvl, maxCap, els, onWin);
    else if (mode.id === "memory-match") renderMemoryMatch(mode, lvl, maxCap, els, onWin);
    else renderChoiceMode(mode, lvl, maxCap, els, onWin);

    window.AudioManager.playVoice("", lvl.voiceText || lvl.instruction);
  }

  function repeatCurrentVoice() {
    if (currentLevelData) {
      window.AudioManager.playVoice("", currentLevelData.voiceText || currentLevelData.instruction);
    }
  }

  return {
    MAX_LEVELS,
    getDailyStats,
    addDailySeconds,
    getModeStat,
    getModeLevels,
    setCustomLevels,
    appendCustomLevels,
    generateCarBatch,
    resetProgress,
    getStatsSummary,
    renderModes,
    renderLevels,
    startLevel,
    repeatCurrentVoice
  };
})();