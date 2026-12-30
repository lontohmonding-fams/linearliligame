document.addEventListener("DOMContentLoaded", () => {
  const PROFILE_KEY = "linearliligame_profile_v2";
  const GENERATED_AGE_KEY = "linearliligame_gen_age_v1";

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
    toggleAiImage: document.getElementById("toggle-ai-image"),
    modeGrid: document.getElementById("mode-grid"),
    btnOpenParent: document.getElementById("btn-open-parent"),
    btnBackModes: document.getElementById("btn-back-modes"),
    levelModeTitle: document.getElementById("level-mode-title"),
    btnGenerateNewLevels: document.getElementById("btn-generate-new-levels"),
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
        showLoading(true, "Bu Guru AI Menganalisis Hasil Bermain...", `Menyusun permainan usia ${selectedAge} tahun untuk ${name}`);
        let aiResult = {
          startingDifficulty: selectedAge <= 3 ? "mudah" : selectedAge >= 6 ? "menantang" : "sedang",
          recommendedOrder: window.GAME_MODES.map((m) => m.id),
          welcomeVoice: `Halo ${name}, kamu hebat sekali. Ayo kita mulai bermain bersama ya.`,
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

        // Reset cache soal lama jika usia berubah agar otomatis di-generate untuk usia baru
        if (!profile || Number(profile.age) !== selectedAge) {
          localStorage.removeItem(GENERATED_AGE_KEY);
          window.GameEngine.resetProgress();
        }

        saveProfile({
          name,
          age: selectedAge,
          difficulty: aiResult.startingDifficulty,
          recommendedOrder: aiResult.recommendedOrder,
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
    openModes(`Selamat datang kembali, ${profile.name}. Ayo pilih permainan yang kamu suka.`);
  });

  els.btnAssessVoice.addEventListener("click", () => window.AssessmentFlow.repeatVoice());

  function openModes(customVoice) {
    window.AudioManager.stopVoice();
    const age = profile?.age || selectedAge || 4;
    els.welcomeHeading.textContent = `Halo, ${profile?.name || "Adik"}! Pilih Permainan`;
    els.aiModeHint.textContent = `${getAgeStageText(age)} • Tingkat AI: ${(profile?.difficulty || "sedang").toUpperCase()}`;
    window.GameEngine.renderModes(els.modeGrid, profile?.recommendedOrder, (mode) => {
      activeMode = mode;
      openLevels();
    });
    showScreen("modes");
    window.AudioManager.playVoice("", customVoice || `Ayo pilih permainan yang kamu suka, ${profile?.name || "Adik"}.`);
  }

  async function openLevels() {
    if (!activeMode) return;
    window.AudioManager.stopVoice();
    els.levelModeTitle.textContent = `${activeMode.icon} ${activeMode.title}`;

    const childAge = Number(profile?.age || selectedAge || 4);
    let genMap = {};
    try {
      genMap = JSON.parse(localStorage.getItem(GENERATED_AGE_KEY)) || {};
    } catch (e) {}

    // Otomatis generate 5 level baru dari AI sesuai usia anak (1-10 tahun)
    if (genMap[activeMode.id] !== childAge) {
      showLoading(
        true,
        `Bu Guru AI Menyiapkan Soal Usia ${childAge} Tahun...`,
        `Membuat 5 level ${activeMode.title} khusus untuk ${profile?.name || "Adik"}`
      );
      try {
        const res = await window.MediaService.generateNewLevels({
          childName: profile?.name || "Adik",
          childAge,
          modeId: activeMode.id,
          difficulty: profile?.difficulty || "sedang",
          previousItems: []
        });
        if (Array.isArray(res.levels) && res.levels.length >= 3) {
          window.GameEngine.setCustomLevels(activeMode.id, res.levels);
          genMap[activeMode.id] = childAge;
          localStorage.setItem(GENERATED_AGE_KEY, JSON.stringify(genMap));
        }
      } catch (e) {}
      showLoading(false);
    }

    window.GameEngine.renderLevels(activeMode, els.levelGrid, (idx) => {
      activeLevelIndex = idx;
      openPlay();
    });
    showScreen("levels");
  }

  els.btnGenerateNewLevels.addEventListener("click", async () => {
    if (!activeMode) return;
    window.AudioManager.playClick();
    const childAge = Number(profile?.age || selectedAge || 4);
    showLoading(true, "Bu Guru AI Membuat 5 Level Baru...", `Menyusun tantangan baru ${activeMode.title} usia ${childAge} tahun`);
    try {
      const prev = window.GameEngine.getModeLevels(activeMode).map((l) => l.word || l.targetId || l.itemName || l.answerId);
      const res = await window.MediaService.generateNewLevels({
        childName: profile?.name || "Adik",
        childAge,
        modeId: activeMode.id,
        difficulty: profile?.difficulty || "sedang",
        previousItems: prev
      });
      if (Array.isArray(res.levels) && res.levels.length >= 3) {
        window.GameEngine.setCustomLevels(activeMode.id, res.levels);
        openLevels();
        window.AudioManager.playVoice("", "Lima level baru sudah siap. Ayo kita main lagi ya.");
      } else {
        alert("AI belum mengembalikan level lengkap. Coba tekan lagi sebentar ya.");
      }
    } catch (e) {
      alert("Gagal menghubungi AI. Pastikan sudah dibuka lewat link Vercel dan koneksi internet aktif.");
    } finally {
      showLoading(false);
    }
  });

  function openPlay() {
    els.modalWin.classList.add("hidden");
    showScreen("play");
    window.GameEngine.startLevel(activeMode, activeLevelIndex, els, (lvlNum, total) => {
      const isLast = lvlNum >= total;
      els.winTitle.textContent = isLast ? "Juara Hebat! 🏆" : "Hebat Sekali!";
      els.winMessage.textContent = isLast
        ? `Semua level ${activeMode.title} selesai! Kamu bisa tekan "Soal Baru AI" untuk tantangan baru!`
        : `Level ${lvlNum + 1} sekarang sudah terbuka!`;
      els.btnNextLevel.textContent = isLast ? "Kembali ke Level ✨" : "Lanjut Level ➡";
      els.modalWin.classList.remove("hidden");
    });
  }

  els.btnBackModes.addEventListener("click", () => openModes());
  els.btnBackLevels.addEventListener("click", () => openLevels());
  els.btnRepeatVoice.addEventListener("click", () => window.GameEngine.repeatCurrentVoice());
  els.btnReplayLevel.addEventListener("click", () => openPlay());
  els.btnNextLevel.addEventListener("click", () => {
    els.modalWin.classList.add("hidden");
    const total = window.GameEngine.getModeLevels(activeMode).length;
    if (activeLevelIndex < total - 1) {
      activeLevelIndex++;
      openPlay();
    } else {
      openLevels();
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
    showLoading(true, "AI Menyusun Laporan Orang Tua...", "Menganalisis perkembangan berdasarkan kurikulum Cambridge");
    const stats = window.GameEngine.getStatsSummary();
    let report = {
      overallMessage: `${profile?.name || "Anak"} menunjukkan antusiasme yang baik saat belajar sambil bermain.`,
      strengths: ["Berani mencoba tantangan baru", "Merespons instruksi suara dan visual dengan baik"],
      areasToGrow: ["Terus latih konsistensi level di seluruh area Cambridge"],
      homeActivities: ["Ajak menghitung benda nyata di rumah (buah/mainan)", "Bacakan buku cerita bergambar 10 menit sebelum tidur"],
      disclaimer: "Catatan: Hasil ini adalah observasi belajar berbasis bermain, bukan diagnosis medis atau psikologis klinis."
    };

    try {
      const aiRep = await window.MediaService.generateParentReport({
        childName: profile?.name || "Anak",
        childAge: profile?.age || 4,
        assessmentSummary: profile?.assessmentSummary || "",
        stats
      });
      report = { ...report, ...aiRep };
    } catch (e) {}

    showLoading(false);

    els.reportContent.innerHTML = `
      <div class="report-section">
        <h3>Profil Anak</h3>
        <p><strong>Nama:</strong> ${profile?.name || "-"} &nbsp;|&nbsp; <strong>Usia:</strong> ${profile?.age || 4} Tahun &nbsp;|&nbsp; <strong>Tingkat Awal AI:</strong> ${(profile?.difficulty || "sedang").toUpperCase()}</p>
        <p>${profile?.assessmentSummary || ""}</p>
        <p><strong>Catatan Gambar/Motorik Halus:</strong> ${profile?.drawingNote || "-"}</p>
        ${profile?.drawingBase64 ? `<img src="${profile.drawingBase64}" alt="Gambar Anak" style="max-width:280px; border-radius:16px; border:2px solid #cbd5e1; margin-top:8px;" />` : ""}
      </div>

      <div class="report-section">
        <h3>Progres Area Kurikulum Cambridge</h3>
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
      localStorage.removeItem(GENERATED_AGE_KEY);
      window.GameEngine.resetProgress();
      location.reload();
    }
  });
});