window.AssessmentFlow = (() => {
  const STEPS = [
    {
      type: "choice",
      area: "Bahasa & Literasi",
      title: "Mana benda yang depannya huruf B? (B... Bola!)",
      voiceText: "Halo! Yuk kenalan sambil bermain. Sentuh gambar yang bunyinya depannya B... Bola!",
      correctId: "bola",
      options: [
        { id: "bola", label: "Bola", emoji: "⚽", imageQuery: "colorful soccer ball" },
        { id: "apel", label: "Apel", emoji: "🍎", imageQuery: "red apple" }
      ]
    },
    {
      type: "choice",
      area: "Matematika Awal",
      title: "Mana yang jumlah stroberinya LEBIH BANYAK?",
      voiceText: "Bagus sekali! Sekarang sentuh kotak yang buah stroberinya lebih banyak!",
      correctId: "banyak",
      options: [
        { id: "sedikit", label: "Sedikit", emoji: "🍓" },
        { id: "banyak", label: "Lebih Banyak", emoji: "🍓🍓🍓🍓" }
      ]
    },
    {
      type: "choice",
      area: "Sosial & Emosi",
      title: "Mana wajah yang sedang SENANG?",
      voiceText: "Pintar! Sekarang sentuh gambar wajah yang sedang tersenyum senang!",
      correctId: "senang",
      options: [
        { id: "senang", label: "Senang", emoji: "😊", imageQuery: "happy smiling child" },
        { id: "sedih", label: "Sedih", emoji: "😢", imageQuery: "sad child face" }
      ]
    },
    {
      type: "draw",
      area: "Motorik Halus & Kreativitas",
      title: "Ayo menggambar bebas apa saja yang kamu suka!",
      voiceText: "Terakhir, ayo corat-coret atau gambar apa saja yang kamu suka di kotak putih ini! Kalau sudah selesai, tekan tombol hijau di bawah ya!"
    }
  ];

  let currentStep = 0;
  let answers = [];
  let childName = "";
  let elsRef = null;
  let onCompleteRef = null;

  function repeatVoice() {
    const step = STEPS[currentStep];
    if (step) {
      const personalized = step.voiceText.replace("Halo!", `Halo ${childName}!`);
      window.AudioManager.playVoice("", personalized);
    }
  }

  function renderDrawStep() {
    const wrap = document.createElement("div");
    wrap.className = "canvas-wrapper";

    const canvas = document.createElement("canvas");
    canvas.className = "draw-canvas";
    canvas.width = 520;
    canvas.height = 290;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fffef9";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 8;

    let drawing = false;
    let hasDrawn = false;
    let activeColor = "#ef4444";

    function getPos(e) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * canvas.width,
        y: ((e.clientY - rect.top) / rect.height) * canvas.height
      };
    }

    canvas.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      drawing = true;
      hasDrawn = true;
      const pos = getPos(e);
      ctx.strokeStyle = activeColor;
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!drawing) return;
      e.preventDefault();
      const pos = getPos(e);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    });

    const stopDraw = () => { drawing = false; };
    canvas.addEventListener("pointerup", stopDraw);
    canvas.addEventListener("pointercancel", stopDraw);

    const colors = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6", "#8b5cf6", "#1e293b"];
    const palette = document.createElement("div");
    palette.className = "color-palette";

    colors.forEach((hex, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = `color-dot ${idx === 0 ? "active" : ""}`;
      dot.style.background = hex;
      dot.addEventListener("click", () => {
        window.AudioManager.playClick();
        activeColor = hex;
        palette.querySelectorAll(".color-dot").forEach((d) => d.classList.remove("active"));
        dot.classList.add("active");
      });
      palette.appendChild(dot);
    });

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "btn-secondary";
    clearBtn.textContent = "🧹 Hapus";
    clearBtn.addEventListener("click", () => {
      window.AudioManager.playClick();
      ctx.fillStyle = "#fffef9";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      hasDrawn = false;
    });
    palette.appendChild(clearBtn);

    const finishBtn = document.createElement("button");
    finishBtn.type = "button";
    finishBtn.className = "btn-big-play";
    finishBtn.textContent = "✅ Selesai Menggambar";
    finishBtn.addEventListener("click", () => {
      window.AudioManager.playWin();
      const drawingBase64 = hasDrawn ? canvas.toDataURL("image/png") : "";
      answers.push({ area: "Motorik Halus & Kreativitas", drewOnCanvas: hasDrawn });
      onCompleteRef({ answers, drawingBase64 });
    });

    wrap.appendChild(canvas);
    wrap.appendChild(palette);
    wrap.appendChild(finishBtn);
    elsRef.stage.appendChild(wrap);
  }

  function renderStep() {
    const step = STEPS[currentStep];
    elsRef.progress.textContent = `Tes Bermain ${currentStep + 1} / ${STEPS.length}`;
    elsRef.title.textContent = step.title;
    elsRef.stage.innerHTML = "";

    if (step.type === "choice") {
      const grid = document.createElement("div");
      grid.className = "choice-grid";
      step.options.forEach((opt) => {
        const card = document.createElement("button");
        card.className = "choice-card";
        if (opt.imageQuery) {
          card.appendChild(window.MediaService.createPhotoElement(opt));
        } else {
          const span = document.createElement("span");
          span.className = "visual-emoji";
          span.style.fontSize = "44px";
          span.textContent = opt.emoji;
          card.appendChild(span);
        }
        const label = document.createElement("span");
        label.className = "choice-label";
        label.textContent = opt.label;
        card.appendChild(label);

        card.addEventListener("click", () => {
          window.AudioManager.playCorrect();
          answers.push({
            area: step.area,
            correct: opt.id === step.correctId,
            chosen: opt.label
          });
          currentStep++;
          renderStep();
        });
        grid.appendChild(card);
      });
      elsRef.stage.appendChild(grid);
    } else {
      renderDrawStep();
    }

    repeatVoice();
  }

  function start(name, els, onComplete) {
    childName = name || "Adik";
    elsRef = els;
    onCompleteRef = onComplete;
    currentStep = 0;
    answers = [];
    renderStep();
  }

  return { start, repeatVoice };
})();