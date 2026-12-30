window.GAME_MODES = [
  {
    id: "sambung-huruf",
    title: "Sambung Huruf",
    area: "Literasi & Bahasa",
    icon: "🔤",
    color: "#f97316",
    levels: [
      { level: 1, word: "API", emoji: "🔥", imageQuery: "campfire flame", letters: ["P", "A", "I"], instruction: "Susun huruf menjadi kata API!", voiceText: "Ayo susun huruf menjadi kata... Api!" },
      { level: 2, word: "BOLA", emoji: "⚽", imageQuery: "colorful soccer ball", letters: ["O", "B", "A", "L"], instruction: "Susun huruf menjadi kata BOLA!", voiceText: "Sekarang susun huruf menjadi kata... Bola!" },
      { level: 3, word: "BUKU", emoji: "📘", imageQuery: "children picture book", letters: ["U", "B", "U", "K"], instruction: "Susun huruf menjadi kata BUKU!", voiceText: "Hebat! Susun huruf menjadi kata... Buku!" },
      { level: 4, word: "IKAN", emoji: "🐟", imageQuery: "orange clownfish", letters: ["K", "I", "N", "A", "M"], instruction: "Susun huruf menjadi kata IKAN!", voiceText: "Ayo cari hurufnya dan susun menjadi kata... Ikan!" },
      { level: 5, word: "APEL", emoji: "🍎", imageQuery: "red fresh apple", letters: ["L", "A", "E", "P", "S"], instruction: "Susun huruf menjadi kata APEL!", voiceText: "Level terakhir! Susun huruf menjadi kata... Apel!" }
    ]
  },
  {
    id: "tebak-gambar",
    title: "Tebak Gambar",
    area: "Bahasa & Kosakata",
    icon: "🐾",
    color: "#22c55e",
    levels: [
      {
        level: 1, targetId: "kucing", instruction: "Mana gambar KUCING? (Meong!)", voiceText: "Meong, meong! Ayo sentuh gambar kucing!",
        options: [
          { id: "kucing", label: "Kucing", emoji: "🐱", imageQuery: "cute orange kitten" },
          { id: "bebek", label: "Bebek", emoji: "🦆", imageQuery: "yellow duckling" }
        ]
      },
      {
        level: 2, targetId: "bebek", instruction: "Mana gambar BEBEK? (Kwek kwek!)", voiceText: "Kwek, kwek! Ayo sentuh gambar bebek!",
        options: [
          { id: "sapi", label: "Sapi", emoji: "🐄", imageQuery: "dairy cow grass" },
          { id: "bebek", label: "Bebek", emoji: "🦆", imageQuery: "yellow duckling" }
        ]
      },
      {
        level: 3, targetId: "gajah", instruction: "Mana hewan yang punya belalai panjang?", voiceText: "Hewan mana yang punya belalai panjang? Ayo sentuh gambar gajah!",
        options: [
          { id: "singa", label: "Singa", emoji: "🦁", imageQuery: "african lion" },
          { id: "gajah", label: "Gajah", emoji: "🐘", imageQuery: "baby elephant" },
          { id: "kucing", label: "Kucing", emoji: "🐱", imageQuery: "cute orange kitten" }
        ]
      },
      {
        level: 4, targetId: "singa", instruction: "Mana gambar SINGA si raja hutan?", voiceText: "Aummm! Siapa raja hutan? Ayo sentuh gambar singa!",
        options: [
          { id: "kelinci", label: "Kelinci", emoji: "🐰", imageQuery: "white fluffy rabbit" },
          { id: "sapi", label: "Sapi", emoji: "🐄", imageQuery: "dairy cow grass" },
          { id: "singa", label: "Singa", emoji: "🦁", imageQuery: "african lion" }
        ]
      },
      {
        level: 5, targetId: "jerapah", instruction: "Mana hewan yang lehernya sangat panjang?", voiceText: "Hewan mana yang lehernya sangat panjang? Ayo sentuh gambar jerapah!",
        options: [
          { id: "gajah", label: "Gajah", emoji: "🐘", imageQuery: "baby elephant" },
          { id: "jerapah", label: "Jerapah", emoji: "🦒", imageQuery: "giraffe safari" },
          { id: "bebek", label: "Bebek", emoji: "🦆", imageQuery: "yellow duckling" },
          { id: "kelinci", label: "Kelinci", emoji: "🐰", imageQuery: "white fluffy rabbit" }
        ]
      }
    ]
  },
  {
    id: "hitung-benda",
    title: "Hitung Benda",
    area: "Matematika Awal",
    icon: "🔢",
    color: "#8b5cf6",
    levels: [
      { level: 1, itemName: "Stroberi", itemEmoji: "🍓", imageQuery: "red strawberry fruit", count: 2, options: [1, 2, 3], instruction: "Ada berapa buah STROBERI?", voiceText: "Ayo kita hitung bersama! Ada berapa buah stroberi?" },
      { level: 2, itemName: "Mobil", itemEmoji: "🚗", imageQuery: "red toy car", count: 3, options: [2, 3, 4], instruction: "Ada berapa MOBIL di layar?", voiceText: "Wah, ada mobil! Ayo hitung ada berapa mobilnya?" },
      { level: 3, itemName: "Bintang", itemEmoji: "⭐", imageQuery: "yellow star shape", count: 4, options: [3, 4, 5], instruction: "Ada berapa BINTANG?", voiceText: "Ayo hitung ada berapa bintang yang bersinar?" },
      { level: 4, itemName: "Balon", itemEmoji: "🎈", imageQuery: "colorful party balloon", count: 5, options: [4, 5, 6], instruction: "Ada berapa BALON warna-warni?", voiceText: "Hitung pelan-pelan ya! Ada berapa balonnya?" },
      { level: 5, itemName: "Kupu-kupu", itemEmoji: "🦋", imageQuery: "blue morpho butterfly", count: 6, options: [4, 5, 6], instruction: "Ada berapa KUPU-KUPU?", voiceText: "Level terakhir! Ada berapa kupu-kupu yang terbang?" }
    ]
  },
  {
    id: "lanjutkan-pola",
    title: "Lanjutkan Pola",
    area: "Logika & Pola",
    icon: "🧩",
    color: "#06b6d4",
    levels: [
      {
        level: 1, answerId: "apel", instruction: "Gambar apa selanjutnya?", voiceText: "Lihat polanya: Apel, Pisang, Apel, Pisang... selanjutnya apa ya?",
        sequence: [
          { id: "apel", label: "Apel", emoji: "🍎", imageQuery: "red apple" },
          { id: "pisang", label: "Pisang", emoji: "🍌", imageQuery: "yellow banana" },
          { id: "apel", label: "Apel", emoji: "🍎", imageQuery: "red apple" },
          { id: "pisang", label: "Pisang", emoji: "🍌", imageQuery: "yellow banana" }
        ],
        options: [
          { id: "apel", label: "Apel", emoji: "🍎", imageQuery: "red apple" },
          { id: "pisang", label: "Pisang", emoji: "🍌", imageQuery: "yellow banana" }
        ]
      },
      {
        level: 2, answerId: "bintang", instruction: "Lanjutkan pola langit ini!", voiceText: "Bulan, Bintang, Bulan, Bintang... apa selanjutnya?",
        sequence: [
          { id: "bulan", label: "Bulan", emoji: "🌙", imageQuery: "crescent moon" },
          { id: "bintang", label: "Bintang", emoji: "⭐", imageQuery: "yellow star" },
          { id: "bulan", label: "Bulan", emoji: "🌙", imageQuery: "crescent moon" }
        ],
        options: [
          { id: "bintang", label: "Bintang", emoji: "⭐", imageQuery: "yellow star" },
          { id: "bulan", label: "Bulan", emoji: "🌙", imageQuery: "crescent moon" }
        ]
      },
      {
        level: 3, answerId: "mobil", instruction: "Kendaraan apa selanjutnya?", voiceText: "Mobil, Kereta, Mobil, Kereta... selanjutnya apa ya?",
        sequence: [
          { id: "mobil", label: "Mobil", emoji: "🚗", imageQuery: "red toy car" },
          { id: "kereta", label: "Kereta", emoji: "🚂", imageQuery: "toy train" },
          { id: "mobil", label: "Mobil", emoji: "🚗", imageQuery: "red toy car" },
          { id: "kereta", label: "Kereta", emoji: "🚂", imageQuery: "toy train" }
        ],
        options: [
          { id: "kereta", label: "Kereta", emoji: "🚂", imageQuery: "toy train" },
          { id: "mobil", label: "Mobil", emoji: "🚗", imageQuery: "red toy car" },
          { id: "pesawat", label: "Pesawat", emoji: "✈️", imageQuery: "airplane sky" }
        ]
      },
      {
        level: 4, answerId: "bunga", instruction: "Pola taman! Apa berikutnya?", voiceText: "Bunga, Daun, Daun, Bunga, Daun... apa berikutnya?",
        sequence: [
          { id: "bunga", label: "Bunga", emoji: "🌻", imageQuery: "sunflower" },
          { id: "daun", label: "Daun", emoji: "🍃", imageQuery: "green leaf" },
          { id: "bunga", label: "Bunga", emoji: "🌻", imageQuery: "sunflower" },
          { id: "daun", label: "Daun", emoji: "🍃", imageQuery: "green leaf" }
        ],
        options: [
          { id: "bunga", label: "Bunga", emoji: "🌻", imageQuery: "sunflower" },
          { id: "daun", label: "Daun", emoji: "🍃", imageQuery: "green leaf" },
          { id: "jamur", label: "Jamur", emoji: "🍄", imageQuery: "red mushroom" }
        ]
      },
      {
        level: 5, answerId: "jeruk", instruction: "Pola 3 buah! Pilih buah berikutnya!", voiceText: "Apel, Pisang, Jeruk, Apel, Pisang... buah apa selanjutnya?",
        sequence: [
          { id: "apel", label: "Apel", emoji: "🍎", imageQuery: "red apple" },
          { id: "pisang", label: "Pisang", emoji: "🍌", imageQuery: "yellow banana" },
          { id: "jeruk", label: "Jeruk", emoji: "🍊", imageQuery: "orange citrus fruit" },
          { id: "apel", label: "Apel", emoji: "🍎", imageQuery: "red apple" },
          { id: "pisang", label: "Pisang", emoji: "🍌", imageQuery: "yellow banana" }
        ],
        options: [
          { id: "apel", label: "Apel", emoji: "🍎", imageQuery: "red apple" },
          { id: "jeruk", label: "Jeruk", emoji: "🍊", imageQuery: "orange citrus fruit" },
          { id: "pisang", label: "Pisang", emoji: "🍌", imageQuery: "yellow banana" }
        ]
      }
    ]
  },
  {
    id: "memory-match",
    title: "Kartu Kembar",
    area: "Daya Ingat & Fokus",
    icon: "🃏",
    color: "#ec4899",
    levels: [
      {
        level: 1, instruction: "Buka kartu dan cari 2 pasangan gambar yang sama!", voiceText: "Ayo buka kartunya dan cari gambar yang kembar!",
        pairs: [
          { id: "kucing", label: "Kucing", emoji: "🐱", imageQuery: "cute orange kitten" },
          { id: "apel", label: "Apel", emoji: "🍎", imageQuery: "red apple" }
        ]
      },
      {
        level: 2, instruction: "Cari 2 pasang gambar buah yang kembar!", voiceText: "Sekarang cari pasangan buah yang sama ya!",
        pairs: [
          { id: "pisang", label: "Pisang", emoji: "🍌", imageQuery: "yellow banana" },
          { id: "stroberi", label: "Stroberi", emoji: "🍓", imageQuery: "red strawberry" }
        ]
      },
      {
        level: 3, instruction: "Cari 3 pasang hewan lucu!", voiceText: "Wah makin seru! Ayo temukan tiga pasang hewan yang sama!",
        pairs: [
          { id: "gajah", label: "Gajah", emoji: "🐘", imageQuery: "baby elephant" },
          { id: "bebek", label: "Bebek", emoji: "🦆", imageQuery: "yellow duckling" },
          { id: "kelinci", label: "Kelinci", emoji: "🐰", imageQuery: "white fluffy rabbit" }
        ]
      },
      {
        level: 4, instruction: "Cari 3 pasang kendaraan!", voiceText: "Ingat baik-baik ya, temukan tiga pasang kendaraan yang sama!",
        pairs: [
          { id: "mobil", label: "Mobil", emoji: "🚗", imageQuery: "red toy car" },
          { id: "pesawat", label: "Pesawat", emoji: "✈️", imageQuery: "airplane sky" },
          { id: "kapal", label: "Kapal", emoji: "⛵", imageQuery: "sailboat ocean" }
        ]
      },
      {
        level: 5, instruction: "Tantangan! Cari 4 pasang gambar yang sama!", voiceText: "Level juara! Ayo temukan empat pasang gambar yang kembar!",
        pairs: [
          { id: "singa", label: "Singa", emoji: "🦁", imageQuery: "african lion" },
          { id: "sunflower", label: "Bunga", emoji: "🌻", imageQuery: "sunflower" },
          { id: "bola", label: "Bola", emoji: "⚽", imageQuery: "soccer ball" },
          { id: "kupu", label: "Kupu", emoji: "🦋", imageQuery: "blue butterfly" }
        ]
      }
    ]
  },
  {
    id: "cocokkan-habitat",
    title: "Dunia Sekitar",
    area: "Sains & Sebab-Akibat",
    icon: "🌍",
    color: "#10b981",
    levels: [
      {
        level: 1, subject: { label: "Ikan", emoji: "🐟", imageQuery: "orange clownfish" }, targetId: "laut",
        instruction: "Di mana tempat tinggal IKAN?", voiceText: "Ikan berenang di mana ya? Ayo pilih tempat tinggal ikan!",
        options: [
          { id: "laut", label: "Air / Laut", emoji: "🌊", imageQuery: "blue ocean water" },
          { id: "awan", label: "Langit", emoji: "☁️", imageQuery: "blue sky clouds" }
        ]
      },
      {
        level: 2, subject: { label: "Hujan", emoji: "🌧️", imageQuery: "rain drops window" }, targetId: "payung",
        instruction: "Kalau sedang HUJAN, kita pakai apa?", voiceText: "Di luar sedang turun hujan! Benda apa yang kita pakai supaya tidak basah?",
        options: [
          { id: "payung", label: "Payung", emoji: "☂️", imageQuery: "colorful umbrella" },
          { id: "kacamata", label: "Kacamata Hitam", emoji: "🕶️", imageQuery: "sunglasses" }
        ]
      },
      {
        level: 3, subject: { label: "Burung", emoji: "🐦", imageQuery: "blue bird flying" }, targetId: "langit",
        instruction: "Burung terbang di mana?", voiceText: "Burung punya sayap untuk terbang. Di mana burung terbang?",
        options: [
          { id: "langit", label: "Langit", emoji: "☁️", imageQuery: "blue sky clouds" },
          { id: "laut", label: "Dalam Laut", emoji: "🌊", imageQuery: "underwater ocean" },
          { id: "jalan", label: "Jalan Raya", emoji: "🛣️", imageQuery: "asphalt road" }
        ]
      },
      {
        level: 4, subject: { label: "Tanaman", emoji: "🌱", imageQuery: "small green plant sprout" }, targetId: "air",
        instruction: "Supaya tanaman tumbuh subur, disiram pakai apa?", voiceText: "Tanaman kecil ini haus! Supaya tumbuh besar, kita siram pakai apa?",
        options: [
          { id: "air", label: "Air", emoji: "💧", imageQuery: "watering can plant" },
          { id: "batu", label: "Batu", emoji: "🪨", imageQuery: "gray rocks" },
          { id: "sepatu", label: "Sepatu", emoji: "👟", imageQuery: "kids sneaker" }
        ]
      },
      {
        level: 5, subject: { label: "Malam Hari", emoji: "🌙", imageQuery: "night sky stars" }, targetId: "tidur",
        instruction: "Saat malam tiba, kegiatan apa yang tepat?", voiceText: "Bulan dan bintang sudah muncul. Saat malam tiba, waktunya kita apa?",
        options: [
          { id: "tidur", label: "Tidur Istirahat", emoji: "🛏️", imageQuery: "cozy child bed" },
          { id: "pantai", label: "Main di Pantai", emoji: "🏖️", imageQuery: "sunny beach" },
          { id: "sepeda", label: "Main Sepeda", emoji: "🚲", imageQuery: "kids bicycle" }
        ]
      }
    ]
  },
  {
    id: "tebak-emosi",
    title: "Tebak Perasaan",
    area: "Sosial & Emosi",
    icon: "😊",
    color: "#eab308",
    levels: [
      {
        level: 1, story: "Lili mendapat kado ulang tahun baru!", targetId: "senang",
        instruction: "Bagaimana perasaan Lili?", voiceText: "Lili mendapat kado ulang tahun yang bagus sekali! Bagaimana perasaannya?",
        options: [
          { id: "senang", label: "Senang", emoji: "😊", imageQuery: "happy smiling child" },
          { id: "sedih", label: "Sedih", emoji: "😢", imageQuery: "sad child face" }
        ]
      },
      {
        level: 2, story: "Es krim Budi jatuh ke lantai.", targetId: "sedih",
        instruction: "Bagaimana perasaan Budi?", voiceText: "Yah, es krim Budi jatuh ke lantai. Bagaimana perasaan Budi sekarang?",
        options: [
          { id: "senang", label: "Senang", emoji: "😊", imageQuery: "happy smiling child" },
          { id: "sedih", label: "Sedih", emoji: "😢", imageQuery: "sad child face" }
        ]
      },
      {
        level: 3, story: "Tiba-tiba balon meletus dengan suara keras: DOR!", targetId: "kaget",
        instruction: "Bagaimana perasaan saat mendengar suara balon meletus?", voiceText: "Dor! Tiba-tiba balon meletus keras sekali. Bagaimana perasaan kita?",
        options: [
          { id: "kaget", label: "Kaget", emoji: "😮", imageQuery: "surprised child face" },
          { id: "ngantuk", label: "Mengantuk", emoji: "😴", imageQuery: "sleepy child" },
          { id: "senang", label: "Senang", emoji: "😊", imageQuery: "happy smiling child" }
        ]
      },
      {
        level: 4, story: "Mainan kesayangan direbut tanpa izin.", targetId: "marah",
        instruction: "Perasaan apa yang biasanya muncul?", voiceText: "Kalau mainan kesayangan direbut tanpa izin, perasaan apa yang muncul?",
        options: [
          { id: "marah", label: "Kesal / Marah", emoji: "😠", imageQuery: "angry grumpy child" },
          { id: "senang", label: "Senang", emoji: "😊", imageQuery: "happy smiling child" },
          { id: "ngantuk", label: "Mengantuk", emoji: "😴", imageQuery: "sleepy child" }
        ]
      },
      {
        level: 5, story: "Temanmu menangis karena terjatuh. Apa yang sebaiknya dilakukan?", targetId: "peluk",
        instruction: "Pilih sikap yang baik!", voiceText: "Temanmu sedang menangis karena terjatuh. Apa yang sebaiknya kamu lakukan?",
        options: [
          { id: "peluk", label: "Menghibur & Menolong", emoji: "🤗", imageQuery: "children hugging friendship" },
          { id: "tertawa", label: "Menertawakan", emoji: "😜", imageQuery: "teasing child" },
          { id: "pergi", label: "Membiarkan Saja", emoji: "🚶", imageQuery: "walking away" }
        ]
      }
    ]
  }
];
window.GAME_MODES.push({
  id: "coding-mobil",
  title: "Coding Mobil",
  area: "Logika Coding & Arah",
  icon: "🚗",
  color: "#ef4444",
  levels: [
    {
      level: 1,
      gridSize: 3,
      start: { r: 1, c: 0 },
      goal: { r: 1, c: 2 },
      obstacles: [],
      instruction: "Arahkan mobil ke bendera finis!",
      voiceText: "Ayo susun panah ke kanan, supaya mobil sampai di bendera finis."
    },
    {
      level: 2,
      gridSize: 3,
      start: { r: 2, c: 0 },
      goal: { r: 0, c: 2 },
      obstacles: [{ r: 1, c: 1 }],
      instruction: "Hindari pohon dan arahkan mobil ke finis!",
      voiceText: "Hati-hati ada pohon di tengah. Arahkan mobil belok menuju finis ya."
    },
    {
      level: 3,
      gridSize: 4,
      start: { r: 3, c: 0 },
      goal: { r: 0, c: 3 },
      obstacles: [{ r: 2, c: 0 }, { r: 1, c: 2 }],
      instruction: "Susun jalan mobil melewati dua rintangan!",
      voiceText: "Susun arah panah pelan-pelan, supaya mobil tidak menabrak pohon."
    },
    {
      level: 4,
      gridSize: 4,
      start: { r: 0, c: 0 },
      goal: { r: 3, c: 3 },
      obstacles: [{ r: 0, c: 2 }, { r: 1, c: 1 }, { r: 2, c: 2 }],
      instruction: "Cari jalur aman menuju garis finis!",
      voiceText: "Hebat. Sekarang cari jalan yang aman menuju bendera finis."
    },
    {
      level: 5,
      gridSize: 5,
      start: { r: 4, c: 0 },
      goal: { r: 0, c: 4 },
      obstacles: [{ r: 3, c: 0 }, { r: 3, c: 2 }, { r: 2, c: 2 }, { r: 1, c: 1 }, { r: 1, c: 3 }],
      instruction: "Level Juara! Arahkan mobil sampai ke tujuan!",
      voiceText: "Level terakhir. Ayo susun langkah coding mobil sampai garis finis."
    }
  ]
});