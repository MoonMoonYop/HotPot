import { ENV } from "../config/env";

export const photoUrl = (id) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1400&q=70`;

export const IMG = {
  hero: [
    photoUrl("1551882547-ff40c63fe5fa"),
    photoUrl("1566073771259-6a8506099945"),
    photoUrl("1542314831-068cd1dbfeed"),
  ],
  pool: photoUrl("1520250497591-112f2f40a3f4"),
  lounge: photoUrl("1470337458703-46ad1756a187"),
  bar: photoUrl("1572116469696-31de0f17cc34"),
  resto: photoUrl("1414235077428-338989a2e8c0"),
  gym: photoUrl("1534438327276-14e5300c3a48"),
  spa: photoUrl("1540555700478-4be289fbecef"),
  meeting: photoUrl("1431540015161-0bf868a2d407"),
  g1: photoUrl("1517248135467-4c7edcad34c4"),
  g2: photoUrl("1514933651103-005eec06c04b"),
};

export const FASILITAS = [
  {
    id_fasilitas: 1,
    kunci: "pool",
    nama: "Kolam Renang",
    deskripsi: "Kolam renang terbuka dengan area bersantai yang nyaman untuk tamu.",
    jam_operasional: "06.00 - 21.00 WIB",
  },
  {
    id_fasilitas: 2,
    kunci: "lounge",
    nama: "Lounge & Bar",
    deskripsi: "Area santai dengan racikan minuman segar, kopi, dan aneka tapas.",
    jam_operasional: "10.00 - 23.00 WIB",
  },
  {
    id_fasilitas: 3,
    kunci: "resto",
    nama: "Restaurant",
    deskripsi: "Menyajikan hidangan pembuka, hidangan utama, dan hidangan penutup.",
    jam_operasional: "07.00 - 22.00 WIB",
  },
  {
    id_fasilitas: 4,
    kunci: "gym",
    nama: "Fitness Center",
    deskripsi: "Ruang kebugaran dengan peralatan latihan kardio dan beban.",
    jam_operasional: "06.00 - 21.00 WIB",
  },
  {
    id_fasilitas: 5,
    kunci: "spa",
    nama: "Spa & Relaksasi",
    deskripsi: "Perawatan tubuh dan relaksasi setelah perjalanan atau aktivitas.",
    jam_operasional: "09.00 - 21.00 WIB",
  },
];

export const ICON = {
  pool: "M2 18c2 0 2-1.5 5-1.5S9 18 12 18s2-1.5 5-1.5S19 18 22 18M2 13c2 0 2-1.5 5-1.5S9 13 12 13s2-1.5 5-1.5S19 13 22 13M8 10V4a2 2 0 014 0M15 10V4a2 2 0 014 0",
  lounge: "M4 4h16l-8 9zM12 13v7M8 20h8",
  bar: "M9 3h6v4l2 3v11H7V10l2-3zM7 14h10",
  resto: "M6 3v8a2 2 0 002 2v8M10 3v6M6 7h4M17 3c-2 2-2 6 0 8v10",
  gym: "M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12",
  spa: "M12 21c-5 0-8-3-8-8 4 0 7 2 8 5 1-3 4-5 8-5 0 5-3 8-8 8zM12 17c-2-3-2-8 0-12 2 4 2 9 0 12z",
  meeting: "M3 5h18v11H3zM8 20h8M12 16v4",
};

export const MENUS = [
  {
    g: "bar",
    t: "Bar & Lounge – Minuman",
    i: [
      ["Signature Cocktails", "Racikan bartender dengan bahan lokal dan rempah", 95000],
      ["Mocktails", "Segar tanpa alkohol, dengan buah musiman", 55000],
      ["Premium Wines", "Pilihan red, white, dan sparkling per gelas", 120000],
      ["Artisan Coffee", "Biji pilihan, espresso atau manual brew", 45000],
      ["Imported Teas", "Teh daun utuh dari berbagai negara", 42000],
    ],
  },
  {
    g: "bar",
    t: "Bar & Lounge – Tapas",
    i: [
      ["Truffle Fries", "Kentang goreng, minyak truffle, parmesan", 75000],
      ["Nachos Supreme", "Keju leleh, salsa, guacamole", 68000],
      ["Mini Wagyu Sliders", "Tiga burger mini wagyu", 110000],
      ["Cheese Platter", "Aneka keju, buah kering, kacang, roti", 135000],
    ],
  },
  {
    g: "resto",
    t: "Restaurant – Hidangan Pembuka",
    i: [
      ["Caesar Salad", "Romaine, crouton, parmesan, saus caesar", 65000],
      ["Mushroom Soup", "Sup krim jamur hangat dengan roti bawang", 58000],
    ],
  },
  {
    g: "resto",
    t: "Restaurant – Hidangan Utama",
    i: [
      ["Nasi Goreng Spesial Hotel on Spot", "Telur mata sapi, ayam suwir, sate, kerupuk", 85000],
      ["Grilled Australian Sirloin Steak", "Sirloin panggang, kentang tumbuk, saus lada hitam", 245000],
      ["Pan-Seared Salmon with Lemon Butter Sauce", "Salmon sangrai, saus mentega lemon, sayur panggang", 195000],
      ["Pasta Carbonara", "Spaghetti, krim, telur, daging asap", 110000],
    ],
  },
  {
    g: "resto",
    t: "Restaurant – Hidangan Penutup",
    i: [
      ["Tiramisu Classic", "Mascarpone, kopi, kakao", 72000],
      ["Molten Lava Cake", "Cokelat lumer dengan es krim vanilla", 78000],
    ],
  },
];

export const GALLERY = [
  { src: IMG.lounge, label: "Lounge & Bar" },
  { src: IMG.resto, label: "Restaurant" },
  { src: IMG.g1, label: "Fine dining" },
  { src: IMG.g2, label: "Suasana malam" },
];

export const SOC = [
  [
    "Instagram",
    "https://instagram.com/",
    "M7 3h10a4 4 0 014 4v10a4 4 0 01-4 4H7a4 4 0 01-4-4V7a4 4 0 014-4zm5 5a4 4 0 100 8 4 4 0 000-8z",
  ],
  [
    "Facebook",
    "https://facebook.com/",
    "M14 8h3V4h-3a4 4 0 00-4 4v2H7v4h3v8h4v-8h3l1-4h-4V8z",
  ],
  ["Twitter/X", "https://x.com/", "M4 4l16 16M20 4L4 20"],
  [
    "WhatsApp",
    "https://wa.me/" + ENV.waNumber,
    "M3 21l1.6-4.8A8.5 8.5 0 1112 20.5a8.5 8.5 0 01-4-1L3 21zm6-12c0 3 3 6 6 6l1.5-1.5-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2L9 9z",
  ],
  [
    "YouTube",
    "https://youtube.com/",
    "M3 8a3 3 0 013-3h12a3 3 0 013 3v8a3 3 0 01-3 3H6a3 3 0 01-3-3V8zm7 1.5v5l4.5-2.5L10 9.5z",
  ],
];

export const PAGES = [
  ["home", "Home"],
  ["fasilitas", "Fasilitas"],
  ["resto", "Restaurant & Bar/Lounge"],
  ["booking", "Booking / Check-in / Kamar"],
  ["pesanan", "Cek Pesanan"],
  ["ulasan", "Ulasan"],
  ["lokasi", "Lokasi & Kontak"],
  ["faq", "FAQ & Bantuan"],
];
