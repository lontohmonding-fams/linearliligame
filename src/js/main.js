document.addEventListener("DOMContentLoaded", () => {
  const PROFILE_KEY = "linearliligame_profile_v3";
  const GENERATED_SIG_KEY = "linearliligame_gen_sig_v3";

  const screens = {
    start: document.getElementById("screen-start"),
    assessment: document.getElementById("screen-assessment"),
    modes: document.getElementById("screen-modes"),
    levels: document.getElementById("screen-levels"),
    play: document.getElementById("screen-play"),
    parent: document.getElementById("screen-parent")
  };

  const els = {
    btnMute: document.getElementById("btn-mute"),
    inputName: document.getElementById("input-child-name"),
    agePicker: document.getElementById("age-picker"),
    ageStageLabel: document.getElementById("age-stage-label"),
    btnStartAssessment: document.getElementById("btn-start-assessment"),
    btnResumePlay: document.getElementById("btn-resume-play"),
    savedNameLabel: document.getElementById("saved-name-label"),
    assessProgress: document.getElementById("assess-progress"),
    assessTitle: document.getElementById("assess-title"),
    assessStage: document.getElementById("assess-stage"),
    btnAssessVoice: document.getElementById("btn-assess-voice"),
    welcomeHeading: document.getElementById("welcome-child-heading"),
    aiModeHint: document.getElementById("ai-mode-hint"),
    btnRedoAssessment: document.getElementById("btn-redo-assessment"),
    scheduleSummaryText: document.getElementById("schedule-summary-text"),
    dailyTimerBadge: document.getElementById("daily-timer-badge"),
    dailyQuotaBadge: document.getElementById("daily-quota-badge"),
    scheduleStagesList: document.getElementById("schedule-stages-list"),
    toggleAiImage: document.getElementById("toggle-ai-image"),
    modeGrid: document.getElementById("mode-grid"),
    btnOpenParent: document.getElementById("btn-open-parent"),
    btnBackModes: document.getElementById("btn-back-modes"),
    levelModeTitle: document.getElementById("level-mode-title"),
    levelPlanInfo: document.getElementById("level-plan-info"),
    btnGenerateNewLevels: document.getElementById("btn-generate-new-levels"),
    btnUnlockMoreLevels: document.getElementById("btn-unlock-more-levels"),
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
    btnNextLevel: document.getElementById("btn-next-level"),
    modalGate: document.getElementById("modal-parent-gate"),
    gateQuestion: document.getElementById("parent-gate-question"),
    gateInput: document.getElementById("parent-gate-input"),
    gateError: document.getElementById("parent-gate-error"),
    btnGateCancel: document.getElementById("btn-gate-cancel"),
    btnGateSubmit: document.getElementById("btn-gate-submit"),
    reportContent: document.getElementById("parent-report-content"),
    btnParentBack: document.getElementById("btn-parent-back"),
    btnPrintReport: document.getElementById("btn-print-report"),
    btnRefreshReport: document.getElementById("btn-refresh-report"),
    btnResetProfile: document.getElementById("btn-reset-profile"),
    loadingOverlay: document.getElementById("loading-overlay"),
    loadingTitle: document.getElementById("loading-title"),
    loadingSubtitle: document.getElementById("loading-subtitle")
  };

  let selectedAge = 4;
  let profile = loadProfile();
  let activeMode = null;
  let activeLevelIndex = 0;
  let gateAnswer = 12;

  function getAgeStageText(age) {
    if (age <= 2) return `Usia ${age} tahun • Tahap Batita / Pengenalan Dasar`;
    if (age <= 5) return `Usia ${age} tahun • Cambridge Early Years`;
    if (age <= 7) return `Usia ${age} tahun • Transisi TK – SD Awal`;
    return `Usia ${age} tahun • Cambridge Primary`;
  }

  function defaultScheduleForAge(age) {
    if (age <= 2) {
      return {
        totalMinutes: 10,
        dailyLevelTarget: 2,
        recommendedTotalLevels: 15,
        stages: [
          { stage: 1, modeId: "tebak-gambar", title: "Tebak Gambar", minutes: 5, goal: "Mengenal hewan dan suara" },
          { stage: 2, modeId: "hitung-benda", title: "Hitung Benda", minutes: 5, goal: "Mengenal angka dasar" }
        ]
      };
    }
    if (age <= 5) {
      return {
        totalMinutes: 15,
        dailyLevelTarget: 3,
        recommendedTotalLevels: 30,
        stages: [
          { stage: 1, modeId: "sambung-huruf", title: "Sambung Huruf", minutes: 5, goal: "Melatih bunyi dan kata" },
          { stage: 2, modeId: "coding-mobil", title: "Coding Mobil", minutes: 5, goal: "Melatih logika arah" },
          { stage: 3, modeId: "hitung-benda", title: "Hitung Benda", minutes: 5, goal: "Melatih berhitung" }
        ]
      };
    }
    if (age <= 7) {
      return {
        totalMinutes: 20,
        dailyLevelTarget: 4,
        recommendedTotalLevels: 50,
        stages: [
          { stage: 1, modeId: "sambung-huruf", title: "Sambung Huruf", minutes: 5, goal: "Ejaan dan kosakata" },
          { stage: 2, modeId: "coding-mobil", title: "Coding Mobil", minutes: 5, goal: "Algoritma dan rute" },
          { stage: 3, modeId: "lanjutkan-pola", title: "Lanjutkan Pola", minutes: 5, goal: "Logika pola" },
          { stage: 4, modeId: "cocokkan-habitat", title: "Dunia Sekitar", minutes: 5, goal: "Sains sebab-akibat" }
        ]
      };
    }
    return {
      totalMinutes: 25,
      dailyLevelTarget: 5,
      recommendedTotalLevels: 75,
      stages: [
        { stage: 1, modeId: "coding-mobil", title: "Coding Mobil", minutes: 7, goal: "Berpikir algoritmik" },
        { stage: 2, modeId: "lanjutkan-pola", title: "Lanjutkan Pola", minutes: 6, goal: "Pola logika bertingkat" },
        { stage: 3, modeId: "memory-match", title: "Kartu Kembar", minutes: 6, goal: "Memori kerja & fokus" },
        { stage: 4, modeId: "tebak-emosi", title: "Tebak Perasaan", minutes: 6, goal: "Empati & keputusan sosial" }
      ]
    };
  }

  function loadProfile() {
    try {
      return JSON.parse(localStorage.getItem(PROFILE_KEY)) || null;
    } catch (e) {
      return null;
    }
  }

  function saveProfile(p) {
    profile = p;
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
    } catch (e) {}
  }

  function showLoading(show, title = "Bu Guru AI Sedang Menyiapkan...", subtitle = "Sebentar ya!") {
    els.loadingTitle.textContent = title;
    els.loadingSubtitle.textContent = subtitle;
    els.loadingOverlay.classList.toggle("hidden", !show);
  }

  function showScreen(name) {
    Object.values(screens).forEach((s) => s.classList.remove("active"));
    screens[name].classList.add("active");
  }

  function formatTime(totalSec) {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function updateDailyBadges() {
    const daily = window.GameEngine.getDailyStats();
    const targetDaily = profile?.dailySchedule?.dailyLevelTarget || 3;
    const targetMin = profile?.dailySchedule?.totalMinutes || 15;
    if (els.dailyTimerBadge) {
      els.dailyTimerBadge.textContent = `⏱️ ${formatTime(daily.secondsPlayed)} / ${targetMin} mnt`;
    }
    if (els.dailyQuotaBadge) {
      const done = daily.levelsDone || 0;
      els.dailyQuotaBadge.textContent = done >= targetDaily
        ? `✅ Target Hari Ini Tercapai (${done}/${targetDaily})`
        : `🎯 Hari ini: ${done} / ${targetDaily} Level`;
    }
  }

  // Timer bermain harian (berjalan saat berada di layar bermain/level)
  setInterval(() => {
    if (screens.play.classList.contains("active") || screens.levels.classList.contains("active")) {
      window.GameEngine.addDailySeconds(1);
      updateDailyBadges();
    }
  }, 1000);

  if (profile && profile.name) {
    els.savedNameLabel.textContent = `${profile.name}, ${profile.age} thn`;
    els.btnResumePlay.classList.remove("hidden");
    els.inputName.value = profile.name;
    selectedAge = Number(profile.age) || 4;
    els.agePicker.querySelectorAll(".age-btn").forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.age) === selectedAge);
    });
    if (els.ageStageLabel) {
      els.ageStageLabel.textContent = `${getAgeStageText(selectedAge)} (otomatis disesuaikan AI)`;
    }
  }

  els.agePicker.querySelectorAll(".age-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.AudioManager.playClick();
      selectedAge = Number(btn.dataset.age);
      els.agePicker.querySelectorAll(".age-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (els.ageStageLabel) {
        els.ageStageLabel.textContent = `${getAgeStageText(selectedAge)} (otomatis disesuaikan AI)`;
      }
    });
  });

  els.toggleAiImage.addEventListener("change", () => {
    window.MediaService.setUseAiImages(els.toggleAiImage.checked);
  });

  els.btnMute.addEventListener("click", () => {
    const muted = window.AudioManager.toggleMute();
    els.btnMute.textContent = muted ? "🔇" : "🔊";
  });

  els.btnStartAssessment.addEventListener("click", () => {
    const name = els.inputName.value.trim() || "Adik Hebat";
    window.AudioManager.unlock();
    window.AudioManager.playClick();
    showScreen("assessment");

    window.AssessmentFlow.start(
      name,
      { progress: els.assessProgress, title: els.assessTitle, stage: els.assessStage },
      async ({ answers, drawingBase64 }) => {
        showLoading(
          true,
          "Bu Guru AI Merancang Jadwal & Game...",
          `Menyesuaikan permainan & jadwal harian usia ${selectedAge} tahun untuk ${name}`
        );

        const def = defaultScheduleForAge(selectedAge);
        let aiResult = {
          startingDifficulty: selectedAge <= 3 ? "mudah" : selectedAge >= 6 ? "menantang" : "sedang",
          recommendedOrder: window.GAME_MODES.map((m) => m.id),
          recommendedTotalLevels: def.recommendedTotalLevels,
          dailySchedule: {
            totalMinutes: def.totalMinutes,
            dailyLevelTarget: def.dailyLevelTarget,
            stages: def.stages
          },
          welcomeVoice: `Halo ${name}, kamu hebat sekali. Jadwal bermainmu hari ini sudah siap.`,
          drawingNote: drawingBase64
            ? `${name} sudah berani mengeksplorasi coretan di layar sebagai latihan motorik halus.`
            : "Belum menggambar di kanvas pada sesi awal.",
          summary: `${name} (usia ${selectedAge} tahun) siap belajar sambil bermain sesuai tahapan usianya.`
        };

        try {
          const resp = await window.MediaService.evaluateAssessment({
            childName: name,
            childAge: selectedAge,
            answers,
            drawingBase64
          });
          aiResult = { ...aiResult, ...resp };
        } catch (e) {}

        // Setiap asesmen baru / diubah: reset cache soal lama agar AI otomatis generate ulang sesuai hasil tes terbaru
        const assessmentSig = `${Date.now()}_${selectedAge}`;
        localStorage.removeItem(GENERATED_SIG_KEY);
        window.GameEngine.resetProgress();

        const planLevels = Math.min(100, Math.max(10, Number(aiResult.recommendedTotalLevels) || def.recommendedTotalLevels));
        saveProfile({
          name,
          age: selectedAge,
          assessmentSig,
          difficulty: aiResult.startingDifficulty,
          recommendedOrder: aiResult.recommendedOrder,
          recommendedTotalLevels: planLevels,
          dailySchedule: aiResult.dailySchedule || def,
          drawingNote: aiResult.drawingNote,
          drawingBase64: drawingBase64 || "",
          assessmentSummary: aiResult.summary,
          createdAt: new Date().toLocaleDateString("id-ID")
        });

        showLoading(false);
        openModes(aiResult.welcomeVoice);
      }
    );
  });

  els.btnResumePlay.addEventListener("click", () => {
    window.AudioManager.unlock();
    window.AudioManager.playClick();
    openModes(`Selamat datang kembali, ${profile.name}. Ayo lanjutkan jadwal bermain hari ini.`);
  });

  els.btnRedoAssessment.addEventListener("click", () => {
    window.AudioManager.playClick();
    window.AudioManager.stopVoice();
    showScreen("start");
  });

  els.btnAssessVoice.addEventListener("click", () => window.AssessmentFlow.repeatVoice());

  function renderDailySchedule() {
    const sched = profile?.dailySchedule || defaultScheduleForAge(profile?.age || selectedAge);
    const stages = Array.isArray(sched.stages) && sched.stages.length ? sched.stages : defaultScheduleForAge(profile?.age || 4).stages;
    const planTotal = profile?.recommendedTotalLevels || 30;

    els.scheduleSummaryText.textContent = `${stages.length} Tahap • ${sched.totalMinutes || 15} menit/hari • Rencana AI: ${planTotal} Level (Maks 100)`;
    updateDailyBadges();

    els.scheduleStagesList.innerHTML = "";
    stages.forEach((st, idx) => {
      const btn = document.createElement("button");
      btn.className = "schedule-stage-btn";
      btn.innerHTML = `
        <span class="stage-top">Tahap ${st.stage || idx + 1} • ${st.minutes || 5} menit</span>
        <span class="stage-title">${st.title}</span>
        <span class="stage-goal">${st.goal || "Latihan seru hari ini"}</span>
      `;
      btn.addEventListener("click", () => {
        const found = window.GAME_MODES.find((m) => m.id === st.modeId) || window.GAME_MODES[0];
        activeMode = found;
        window.AudioManager.playClick();
        openLevels();
      });
      els.scheduleStagesList.appendChild(btn);
    });
  }

  function openModes(customVoice) {
    window.AudioManager.stopVoice();
    const age = profile?.age || selectedAge || 4;
    const planTotal = profile?.recommendedTotalLevels || 30;
    els.welcomeHeading.textContent = `Halo, ${profile?.name || "Adik"}! Pilih Permainan`;
    els.aiModeHint.textContent = `${getAgeStageText(age)} • Tingkat AI: ${(profile?.difficulty || "sedang").toUpperCase()}`;

    renderDailySchedule();
    window.GameEngine.renderModes(els.modeGrid, profile?.recommendedOrder, planTotal, (mode) => {
      activeMode = mode;
      openLevels();
    });

    showScreen("modes");
    window.AudioManager.playVoice("", customVoice || `Ayo pilih permainan yang kamu suka, ${profile?.name || "Adik"}.`);
  }

  function refreshLevelScreenUI() {
    const levels = window.GameEngine.getModeLevels(activeMode);
    const planTotal = Math.min(100, profile?.recommendedTotalLevels || 30);
    const dailyTarget = profile?.dailySchedule?.dailyLevelTarget || 3;
    const stat = window.GameEngine.getModeStat(activeMode.id);

    els.levelPlanInfo.textContent = `Rencana AI: ${planTotal} Level (Maks 100) • Terbuka: ${levels.length} Level • Rekomendasi: ${dailyTarget} level per hari`;

    window.GameEngine.renderLevels(activeMode, els.levelGrid, (idx) => {
      activeLevelIndex = idx;
      openPlay();
    });

    // Tampilkan tombol tambah 5 level berikutnya jika belum mencapai 100 level dan anak sudah mendekati ujung babak
    const canAddMore = levels.length < 100 && (stat.unlocked >= levels.length || levels.length < planTotal);
    els.btnUnlockMoreLevels.classList.toggle("hidden", !canAddMore);
    if (canAddMore) {
      const nextStart = levels.length + 1;
      const nextEnd = Math.min(100, levels.length + 5);
      els.btnUnlockMoreLevels.textContent = `✨ Tambah Level ${nextStart}–${nextEnd} (AI)`;
    }
  }

  async function openLevels() {
    if (!activeMode) return;
    window.AudioManager.stopVoice();
    els.levelModeTitle.textContent = `${activeMode.icon} ${activeMode.title}`;

    const childAge = Number(profile?.age || selectedAge || 4);
    const currentSig = profile?.assessmentSig || `age_${childAge}`;
    let genMap = {};
    try {
      genMap = JSON.parse(localStorage.getItem(GENERATED_SIG_KEY)) || {};
    } catch (e) {}

    // Jika asesmen/usia baru berubah, otomatis generate 5 level awal sesuai hasil asesmen terbaru
    if (genMap[activeMode.id] !== currentSig && activeMode.id !== "coding-mobil") {
      showLoading(
        true,
        `Bu Guru AI Menyiapkan Soal Usia ${childAge} Tahun...`,
        `Membuat Level 1–5 ${activeMode.title} sesuai hasil tes ${profile?.name || "Adik"}`
      );
      try {
        const res = await window.MediaService.generateNewLevels({
          childName: profile?.name || "Adik",
          childAge,
          modeId: activeMode.id,
          difficulty: profile?.difficulty || "sedang",
          startLevel: 1,
          previousItems: []
        });
        if (Array.isArray(res.levels) && res.levels.length >= 3) {
          window.GameEngine.setCustomLevels(activeMode.id, res.levels);
          genMap[activeMode.id] = currentSig;
          localStorage.setItem(GENERATED_SIG_KEY, JSON.stringify(genMap));
        }
      } catch (e) {}
      showLoading(false);
    }

    refreshLevelScreenUI();
    showScreen("levels");
  }

  async function addNextFiveLevels() {
    if (!activeMode) return;
    const existing = window.GameEngine.getModeLevels(activeMode);
    if (existing.length >= 100) return;

    const nextStart = existing.length + 1;
    const childAge = Number(profile?.age || selectedAge || 4);

    if (activeMode.id === "coding-mobil") {
      const batch = window.GameEngine.generateCarBatch(nextStart, 5);
      window.GameEngine.appendCustomLevels(activeMode, batch);
      refreshLevelScreenUI();
      window.AudioManager.playVoice("", `Level ${nextStart} sampai ${nextStart + batch.length - 1} sudah terbuka.`);
      return;
    }

    showLoading(true, `Bu Guru AI Membuat Level ${nextStart}–${Math.min(100, nextStart + 4)}...`, "Menyusun tantangan baru yang seru!");
    try {
      const prev = existing.map((l) => l.word || l.targetId || l.itemName || l.answerId);
      const res = await window.MediaService.generateNewLevels({
        childName: profile?.name || "Adik",
        childAge,
        modeId: activeMode.id,
        difficulty: profile?.difficulty || "sedang",
        startLevel: nextStart,
        previousItems: prev
      });
      if (Array.isArray(res.levels) && res.levels.length >= 3) {
        window.GameEngine.appendCustomLevels(activeMode, res.levels);
        refreshLevelScreenUI();
        window.AudioManager.playVoice("", `Lima level berikutnya sudah siap dimainkan.`);
      } else {
        alert("AI belum mengembalikan level lengkap. Coba tekan lagi sebentar ya.");
      }
    } catch (e) {
      alert(`Gagal menghubungi AI: ${e.message || "coba lagi sebentar ya."}`);
    } finally {
      showLoading(false);
    }
  }

  els.btnUnlockMoreLevels.addEventListener("click", () => {
    window.AudioManager.playClick();
    addNextFiveLevels();
  });

  els.btnGenerateNewLevels.addEventListener("click", async () => {
    if (!activeMode) return;
    window.AudioManager.playClick();
    const childAge = Number(profile?.age || selectedAge || 4);

    if (activeMode.id === "coding-mobil") {
      const fresh = window.GameEngine.generateCarBatch(1, 5);
      window.GameEngine.setCustomLevels(activeMode.id, fresh);
      refreshLevelScreenUI();
      window.AudioManager.playVoice("", "Lima rute mobil baru sudah siap.");
      return;
    }

    showLoading(true, "Bu Guru AI Membuat Soal Baru...", `Menyusun variasi baru ${activeMode.title} usia ${childAge} tahun`);
    try {
      const prev = window.GameEngine.getModeLevels(activeMode).map((l) => l.word || l.targetId || l.itemName || l.answerId);
      const res = await window.MediaService.generateNewLevels({
        childName: profile?.name || "Adik",
        childAge,
        modeId: activeMode.id,
        difficulty: profile?.difficulty || "sedang",
        startLevel: 1,
        previousItems: prev
      });
      if (Array.isArray(res.levels) && res.levels.length >= 3) {
        window.GameEngine.setCustomLevels(activeMode.id, res.levels);
        refreshLevelScreenUI();
        window.AudioManager.playVoice("", "Soal baru sudah siap. Ayo kita main lagi ya.");
      } else {
        alert("AI belum mengembalikan level lengkap. Coba tekan lagi sebentar ya.");
      }
    } catch (e) {
      alert(`Gagal menghubungi AI: ${e.message || "coba lagi sebentar ya."}`);
    } finally {
      showLoading(false);
    }
  });

  function openPlay() {
    els.modalWin.classList.add("hidden");
    showScreen("play");
    const planTotal = profile?.recommendedTotalLevels || 30;
    window.GameEngine.startLevel(activeMode, activeLevelIndex, planTotal, els, (lvlNum) => {
      updateDailyBadges();
      const loadedLevels = window.GameEngine.getModeLevels(activeMode).length;
      const daily = window.GameEngine.getDailyStats();
      const dailyTarget = profile?.dailySchedule?.dailyLevelTarget || 3;
      const reachedDaily = daily.levelsDone >= dailyTarget;
      const isEndOfBatch = lvlNum >= loadedLevels;

      els.winTitle.textContent = reachedDaily ? "Target Hari Ini Selesai! 🌟" : "Hebat Sekali!";
      if (isEndOfBatch && loadedLevels < 100) {
        els.winMessage.textContent = `Level ${lvlNum} selesai! Kamu bisa buka 5 level berikutnya atau istirahat dulu untuk besok.`;
        els.btnNextLevel.textContent = "Buka 5 Level Berikutnya ✨";
      } else if (lvlNum >= 100) {
        els.winMessage.textContent = `Luar biasa! Kamu sudah menamatkan 100 level ${activeMode.title}!`;
        els.btnNextLevel.textContent = "Kembali ke Menu 🏆";
      } else {
        els.winMessage.textContent = reachedDaily
          ? `Kamu sudah menyelesaikan ${daily.levelsDone} level hari ini! Boleh lanjut atau istirahat dulu ya.`
          : `Level ${lvlNum + 1} sekarang sudah terbuka!`;
        els.btnNextLevel.textContent = "Lanjut Level ➡";
      }
      els.modalWin.classList.remove("hidden");
    });
  }

  els.btnBackModes.addEventListener("click", () => openModes());
  els.btnBackLevels.addEventListener("click", () => openLevels());
  els.btnRepeatVoice.addEventListener("click", () => window.GameEngine.repeatCurrentVoice());
  els.btnReplayLevel.addEventListener("click", () => openPlay());

  els.btnNextLevel.addEventListener("click", async () => {
    els.modalWin.classList.add("hidden");
    const levels = window.GameEngine.getModeLevels(activeMode);
    if (activeLevelIndex < levels.length - 1) {
      activeLevelIndex++;
      openPlay();
    } else if (levels.length < 100) {
      await addNextFiveLevels();
      const updated = window.GameEngine.getModeLevels(activeMode);
      if (activeLevelIndex < updated.length - 1) {
        activeLevelIndex++;
        openPlay();
      } else {
        openLevels();
      }
    } else {
      openModes();
    }
  });

  // Parent Gate & Laporan Orang Tua
  els.btnOpenParent.addEventListener("click", () => {
    const a = 5 + Math.floor(Math.random() * 6);
    const b = 4 + Math.floor(Math.random() * 6);
    gateAnswer = a + b;
    els.gateQuestion.textContent = `Verifikasi Orang Tua: Berapa hasil ${a} + ${b}?`;
    els.gateInput.value = "";
    els.gateError.textContent = "";
    els.modalGate.classList.remove("hidden");
  });

  els.btnGateCancel.addEventListener("click", () => els.modalGate.classList.add("hidden"));
  els.btnGateSubmit.addEventListener("click", () => {
    if (Number(els.gateInput.value) === gateAnswer) {
      els.modalGate.classList.add("hidden");
      openParentReport();
    } else {
      els.gateError.textContent = "Jawaban belum tepat, coba hitung lagi.";
    }
  });

  async function openParentReport() {
    showScreen("parent");
    showLoading(true, "AI Menyusun Laporan Orang Tua...", "Menganalisis perkembangan & jadwal harian anak");
    const stats = window.GameEngine.getStatsSummary();
    const daily = window.GameEngine.getDailyStats();
    let report = {
      overallMessage: `${profile?.name || "Anak"} menunjukkan antusiasme yang baik saat belajar sambil bermain.`,
      strengths: ["Berani mencoba tantangan baru", "Merespons instruksi suara dan visual dengan baik"],
      areasToGrow: ["Terus ikuti jadwal bermain harian secara rutin tanpa berlebihan"],
      homeActivities: ["Ajak menghitung benda nyata di rumah (buah/mainan)", "Bacakan buku cerita bergambar 10 menit sebelum tidur"],
      disclaimer: "Catatan: Hasil ini adalah observasi belajar berbasis bermain, bukan diagnosis medis atau psikologis klinis."
    };

    try {
      const aiRep = await window.MediaService.generateParentReport({
        childName: profile?.name || "Anak",
        childAge: profile?.age || 4,
        assessmentSummary: profile?.assessmentSummary || "",
        dailySchedule: profile?.dailySchedule || {},
        stats
      });
      report = { ...report, ...aiRep };
    } catch (e) {}

    showLoading(false);

    const sched = profile?.dailySchedule || defaultScheduleForAge(profile?.age || 4);
    els.reportContent.innerHTML = `
      <div class="report-section">
        <h3>Profil & Jadwal Harian Anak</h3>
        <p><strong>Nama:</strong> ${profile?.name || "-"} &nbsp;|&nbsp; <strong>Usia:</strong> ${profile?.age || 4} Tahun &nbsp;|&nbsp; <strong>Rencana AI:</strong> ${profile?.recommendedTotalLevels || 30} Level (Maks 100)</p>
        <p><strong>Jadwal Harian Disarankan:</strong> ${sched.totalMinutes || 15} menit/hari (${(sched.stages || []).length} tahap, target ${sched.dailyLevelTarget || 3} level/hari) • <strong>Hari ini:</strong> ${daily.levelsDone || 0} level (${formatTime(daily.secondsPlayed || 0)})</p>
        <p>${profile?.assessmentSummary || ""}</p>
        <p><strong>Catatan Gambar/Motorik Halus:</strong> ${profile?.drawingNote || "-"}</p>
        ${profile?.drawingBase64 ? `<img src="${profile.drawingBase64}" alt="Gambar Anak" style="max-width:280px; border-radius:16px; border:2px solid #cbd5e1; margin-top:8px;" />` : ""}
      </div>

      <div class="report-section">
        <h3>Progres Area Kurikulum Cambridge & Coding</h3>
        <div class="report-grid">
          ${stats.map((s) => `
            <div class="stat-pill">
              <strong>${s.mode}</strong><br/>
              <small>${s.area}</small><br/>
              Lolos: ${s.levelSelesai} Level • Coba ulang: ${s.percobaanSalah}x
            </div>
          `).join("")}
        </div>
      </div>

      <div class="report-section">
        <h3>Analisis AI & Kekuatan Anak</h3>
        <p>${report.overallMessage}</p>
        <ul>${(report.strengths || []).map((x) => `<li>✅ ${x}</li>`).join("")}</ul>
      </div>

      <div class="report-section">
        <h3>Area yang Bisa Distimulasi & Ide Aktivitas di Rumah</h3>
        <ul>${(report.areasToGrow || []).map((x) => `<li>🌱 ${x}</li>`).join("")}</ul>
        <h4>Ide Bermain Offline di Rumah:</h4>
        <ul>${(report.homeActivities || []).map((x) => `<li>🏡 ${x}</li>`).join("")}</ul>
      </div>

      <p style="font-size:13px; color:#64748b;"><em>${report.disclaimer}</em></p>
    `;
  }

  els.btnParentBack.addEventListener("click", () => openModes());
  els.btnPrintReport.addEventListener("click", () => window.print());
  els.btnRefreshReport.addEventListener("click", () => openParentReport());
  els.btnResetProfile.addEventListener("click", () => {
    if (confirm("Ulangi asesmen awal atau ganti profil anak?")) {
      localStorage.removeItem(PROFILE_KEY);
      localStorage.removeItem(GENERATED_SIG_KEY);
      window.GameEngine.resetProgress();
      location.reload();
    }
  });
});