window.GAME_MODES = [
  {
    id: "sambung-huruf",
    title: "Sambung Huruf",
    icon: "🔤",
    color: "#ff9f1c",
    levels: [
      {
        level: 1,
        word: "API",
        emoji: "🔥",
        image: "", // Contoh nanti: "public/assets/images/characters/api.webp"
        letters: ["P", "A", "I"],
        instruction: "Susun huruf menjadi kata API!",
        voiceText: "Ayo susun huruf menjadi kata... A, P, I... Api!",
        voiceAudio: ""
      },
      {
        level: 2,
        word: "BOLA",
        emoji: "⚽",
        image: "",
        letters: ["O", "B", "A", "L"],
        instruction: "Susun huruf menjadi kata BOLA!",
        voiceText: "Ayo susun huruf menjadi kata... Bola!",
        voiceAudio: ""
      },
      {
        level: 3,
        word: "BUKU",
        emoji: "📘",
        image: "",
        letters: ["U", "B", "U", "K"],
        instruction: "Susun huruf menjadi kata BUKU!",
        voiceText: "Hebat! Sekarang susun huruf menjadi kata... Buku!",
        voiceAudio: ""
      },
      {
        level: 4,
        word: "IKAN",
        emoji: "🐟",
        image: "",
        letters: ["K", "I", "N", "A", "M"],
        instruction: "Susun huruf menjadi kata IKAN!",
        voiceText: "Ayo cari dan susun huruf menjadi kata... Ikan!",
        voiceAudio: ""
      },
      {
        level: 5,
        word: "APEL",
        emoji: "🍎",
        image: "",
        letters: ["L", "A", "E", "P", "S"],
        instruction: "Susun huruf menjadi kata APEL!",
        voiceText: "Level terakhir! Susun huruf menjadi kata... Apel!",
        voiceAudio: ""
      }
    ]
  },
  {
    id: "tebak-gambar",
    title: "Tebak Gambar",
    icon: "🐾",
    color: "#48bb78",
    levels: [
      {
        level: 1,
        targetId: "kucing",
        instruction: "Mana gambar KUCING? (Meong!)",
        voiceText: "Meong, meong! Ayo sentuh gambar kucing!",
        voiceAudio: "",
        options: [
          { id: "kucing", label: "Kucing", emoji: "🐱", image: "" },
          { id: "bebek", label: "Bebek", emoji: "🦆", image: "" }
        ]
      },
      {
        level: 2,
        targetId: "bebek",
        instruction: "Mana gambar BEBEK? (Kwek kwek!)",
        voiceText: "Kwek, kwek, kwek! Ayo sentuh gambar bebek!",
        voiceAudio: "",
        options: [
          { id: "sapi", label: "Sapi", emoji: "🐄", image: "" },
          { id: "bebek", label: "Bebek", emoji: "🦆", image: "" }
        ]
      },
      {
        level: 3,
        targetId: "gajah",
        instruction: "Mana gambar GAJAH yang belalainya panjang?",
        voiceText: "Hewan mana yang punya belalai panjang? Ayo sentuh gambar gajah!",
        voiceAudio: "",
        options: [
          { id: "singa", label: "Singa", emoji: "🦁", image: "" },
          { id: "gajah", label: "Gajah", emoji: "🐘", image: "" },
          { id: "kucing", label: "Kucing", emoji: "🐱", image: "" }
        ]
      },
      {
        level: 4,
        targetId: "singa",
        instruction: "Mana gambar SINGA? (Aummm!)",
        voiceText: "Aummm! Siapa raja hutan? Ayo sentuh gambar singa!",
        voiceAudio: "",
        options: [
          { id: "kelinci", label: "Kelinci", emoji: "🐰", image: "" },
          { id: "sapi", label: "Sapi", emoji: "🐄", image: "" },
          { id: "singa", label: "Singa", emoji: "🦁", image: "" }
        ]
      },
      {
        level: 5,
        targetId: "sapi",
        instruction: "Mana gambar SAPI? (Mooo!)",
        voiceText: "Mooo! Hewan penghasil susu. Ayo sentuh gambar sapi!",
        voiceAudio: "",
        options: [
          { id: "gajah", label: "Gajah", emoji: "🐘", image: "" },
          { id: "sapi", label: "Sapi", emoji: "🐄", image: "" },
          { id: "bebek", label: "Bebek", emoji: "🦆", image: "" },
          { id: "kelinci", label: "Kelinci", emoji: "🐰", image: "" }
        ]
      }
    ]
  },
  {
    id: "hitung-benda",
    title: "Hitung Benda",
    icon: "🔢",
    color: "#9f7aea",
    levels: [
      {
        level: 1,
        itemEmoji: "🍓",
        count: 2,
        options: [1, 2, 3],
        instruction: "Ada berapa buah STROBERI?",
        voiceText: "Ayo kita hitung bersama! Ada berapa buah stroberi?",
        voiceAudio: ""
      },
      {
        level: 2,
        itemEmoji: "🚗",
        count: 3,
        options: [2, 3, 4],
        instruction: "Ada berapa MOBIL di gambar?",
        voiceText: "Wah, ada mobil! Ayo hitung ada berapa mobilnya?",
        voiceAudio: ""
      },
      {
        level: 3,
        itemEmoji: "⭐",
        count: 4,
        options: [3, 4, 5],
        instruction: "Ada berapa BINTANG yang bersinar?",
        voiceText: "Ayo hitung ada berapa bintang di langit?",
        voiceAudio: ""
      },
      {
        level: 4,
        itemEmoji: "🎈",
        count: 5,
        options: [4, 5, 6],
        instruction: "Ada berapa BALON warna-warni?",
        voiceText: "Hitung pelan-pelan ya! Ada berapa balonnya?",
        voiceAudio: ""
      },
      {
        level: 5,
        itemEmoji: "🦋",
        count: 6,
        options: [4, 5, 6],
        instruction: "Ada berapa KUPU-KUPU yang terbang?",
        voiceText: "Level terakhir! Ada berapa kupu-kupu di layar?",
        voiceAudio: ""
      }
    ]
  }
];