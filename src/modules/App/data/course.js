// Demo ma'lumotlari: darsliklar → bo'limlar → qadamlar (dars / test / uy vazifasi).
// Dars oqimi: tushuntirish (2–3 slayd) → test savollari → natija.
// Mehmon har darslikdan faqat 1-darsni (free) o'ta oladi — jami 3 ta bepul dars.
// Savol turlari: choice (variantlar), grid (rasmli kartalar), words (so'zlardan gap yig'ish).

const MATH_1 = {
  theory: [
    { img: "matematika_image.png", title: "Natural sonlar", text: "Narsalarni sanaganda ishlatadigan sonlar — natural sonlar: 1, 2, 3, 4, 5 …" },
    { emoji: "🍎🍎🍎", title: "Misol", text: "Savatda 3 ta olma bor. «3» — natural son. 0 natural son emas: «nol ta olma»ni sanamaymiz." },
    { emoji: "🔢", title: "Taqqoslash", text: "Ko'p xonali sonlarni chapdan o'ngga, xonama-xona taqqoslaymiz: 1 240 > 1 204." },
  ],
  questions: [
    { type: "choice", prompt: "Qaysi son eng katta?", options: ["1 024", "1 240", "1 204", "1 042"], answer: "1 240" },
    { type: "grid", prompt: "12 + 9 nechaga teng?", options: [{ v: "19", e: "19" }, { v: "21", e: "21" }, { v: "22", e: "22" }, { v: "31", e: "31" }], answer: "21", big: true },
    { type: "choice", prompt: "0 (nol) natural sonmi?", options: ["Ha", "Yo'q"], answer: "Yo'q" },
    { type: "words", prompt: "125 sonini so'z bilan yozing", bank: ["yigirma", "bir", "besh", "yuz", "o'n"], answer: ["bir", "yuz", "yigirma", "besh"] },
    { type: "grid", prompt: "Qaysi biri juft son?", options: [{ v: "7", e: "7" }, { v: "15", e: "15" }, { v: "28", e: "28" }, { v: "33", e: "33" }], answer: "28", big: true },
  ],
};

const ENG_1 = {
  theory: [
    { emoji: "🌍", title: "Around the world", text: "Bugun davlatlar nomlarini inglizchada o'rganamiz." },
    { emoji: "🇫🇷 🇮🇹 🇪🇸", title: "Countries", text: "France — Fransiya, Italy — Italiya, Spain — Ispaniya. Davlat nomi doim bosh harf bilan yoziladi.", say: "France. Italy. Spain." },
  ],
  questions: [
    { type: "grid", prompt: "«France» qaysi bayroq?", say: "France", options: [{ v: "ru", e: "🇷🇺" }, { v: "fr", e: "🇫🇷" }, { v: "it", e: "🇮🇹" }, { v: "es", e: "🇪🇸" }], answer: "fr" },
    { type: "choice", prompt: "Which country has a yellow, blue and red flag?", media: "🇨🇴", options: ["Colombia", "Brazil", "China", "Mexico"], answer: "Colombia" },
    { type: "choice", prompt: "Bu qaysi davlat?", media: "🇬🇧", options: ["the United States", "the United Kingdom", "Russia"], answer: "the United Kingdom" },
    { type: "words", prompt: "Tarjima qiling: «Men Ispaniyaga bormoqchiman»", bank: ["Spain", "want", "I", "visit", "to", "Italy"], answer: ["I", "want", "to", "visit", "Spain"] },
  ],
};

const RUS_1 = {
  theory: [
    { emoji: "🏫", title: "День знаний", text: "1-sentabr — Bilimlar kuni. Ruschada: «День знаний»." },
    { emoji: "📕 ✏️ 🎒", title: "Слова", text: "книга — kitob, ручка — ruchka, рюкзак — ryukzak, школа — maktab.", say: "книга, ручка, рюкзак, школа", lang: "ru" },
  ],
  questions: [
    { type: "grid", prompt: "«книга» qaysi biri?", say: "книга", lang: "ru", options: [{ v: "book", e: "📕" }, { v: "pen", e: "✏️" }, { v: "bag", e: "🎒" }, { v: "school", e: "🏫" }], answer: "book" },
    { type: "choice", prompt: "«Maktab» ruschada qanday bo'ladi?", options: ["Школа", "Класс", "Урок", "Учитель"], answer: "Школа" },
    { type: "words", prompt: "Tarjima qiling: «Bugun bilimlar kuni»", bank: ["знаний", "день", "Сегодня", "урок"], answer: ["Сегодня", "день", "знаний"] },
  ],
};

const NAT_1 = {
  theory: [{ emoji: "🌳", title: "Tirik tabiat", text: "Tirik organizmlar o'sadi, oziqlanadi va ko'payadi: o'simliklar, hayvonlar, odamlar." }],
  questions: [
    { type: "grid", prompt: "Qaysi biri tirik organizm?", options: [{ v: "stone", e: "🪨", l: "Tosh" }, { v: "tree", e: "🌳", l: "Daraxt" }, { v: "car", e: "🚗", l: "Mashina" }, { v: "ball", e: "⚽", l: "To'p" }], answer: "tree" },
    { type: "choice", prompt: "O'simliklar qaysi gazni chiqaradi?", media: "🌱", options: ["Kislorod", "Karbonat angidrid", "Azot"], answer: "Kislorod" },
  ],
};

const step = (id, kind, title, extra = {}) => ({ id, kind, title, mins: kind === "test" ? 5 : kind === "homework" ? 10 : 8, ...extra });

// color — kartochka urg'usi (AI-Bek palitrasi), soft — och fon.
export const BOOKS = [
  {
    id: "math",
    title: "Matematika",
    edition: "5-sinf · 2024-yil nashri",
    img: "matematika_image.png",
    color: "#4065F4",
    soft: "ab.primarySoft",
    units: [
      { title: "1-bo'lim · Natural sonlar", steps: [
        step("m1", "lesson", "Natural sonlar", { free: true, content: MATH_1 }),
        step("m2", "lesson", "Sonlarni taqqoslash"),
        step("m3", "test", "Mavzu testi"),
        step("m4", "lesson", "Qo'shish va ayirish"),
        step("m5", "homework", "Uy vazifasi"),
      ] },
      { title: "2-bo'lim · Kasrlar", steps: [
        step("m6", "lesson", "Oddiy kasrlar"),
        step("m7", "lesson", "Kasrlarni qo'shish"),
        step("m8", "test", "Bo'lim testi"),
      ] },
    ],
  },
  {
    id: "eng",
    title: "Ingliz tili",
    edition: "5-sinf · 2022-yil nashri",
    emoji: "🇬🇧",
    color: "#17B26A",
    soft: "ab.successSoft",
    units: [
      { title: "Unit 1 · Around the world", steps: [
        step("e1", "lesson", "Countries & flags", { free: true, content: ENG_1 }),
        step("e2", "lesson", "Nationalities"),
        step("e3", "test", "Vocabulary test"),
        step("e4", "homework", "Workbook, 4-bet"),
      ] },
      { title: "Unit 2 · My family", steps: [
        step("e5", "lesson", "Family members"),
        step("e6", "test", "Unit test"),
      ] },
    ],
  },
  {
    id: "rus",
    title: "Rus tili",
    edition: "5-sinf · 2022-yil nashri",
    emoji: "📕",
    color: "#F04438",
    soft: "ab.errorSoft",
    units: [
      { title: "1-bo'lim · День знаний", steps: [
        step("r1", "lesson", "Школа", { free: true, content: RUS_1 }),
        step("r2", "lesson", "Мой класс"),
        step("r3", "test", "Mavzu testi"),
      ] },
    ],
  },
  {
    id: "nat",
    title: "Tabiiy fanlar",
    edition: "5-sinf · 2 ta kitob",
    emoji: "🌍",
    color: "#7A5AF8",
    soft: "ab.purpleSoft",
    units: [
      { title: "1-bo'lim · Tirik tabiat", steps: [
        step("n1", "lesson", "Tirik va jonsiz", { content: NAT_1 }),
        step("n2", "lesson", "O'simliklar"),
        step("n3", "test", "Bo'lim testi"),
      ] },
    ],
  },
];

export const bookById = (id) => BOOKS.find((b) => b.id === id) || BOOKS[0];
export const stepsOf = (book) => book.units.flatMap((u) => u.steps);

// Kontenti yo'q qadam uchun — darslikning 1-darsidan savollar (test va uy vazifasi — faqat savollar).
export const contentFor = (book, s) => {
  const base = s.content || stepsOf(book).find((x) => x.content)?.content || MATH_1;
  if (s.kind === "lesson") return base;
  return { theory: [], questions: [...base.questions].sort(() => Math.random() - 0.5) };
};

export const CHALLENGE = { theory: [], questions: [MATH_1.questions[1], ENG_1.questions[0], RUS_1.questions[1], MATH_1.questions[4], ENG_1.questions[2]] };

export const HOMEWORK = [
  { id: "hw1", bookId: "math", title: "Natural sonlarni taqqoslash", due: "Ertaga", coins: 10 },
  { id: "hw2", bookId: "eng", title: "Workbook, 4-bet", due: "2 kun", coins: 10 },
];

export const LEAGUE = [
  { name: "Madina", xp: 742, avatar: "girl" },
  { name: "Jasur", xp: 615, avatar: "boy" },
  { name: "Sevara", xp: 560, avatar: "girl" },
  { name: "Bekzod", xp: 534, avatar: "boy" },
  { name: "Dilnoza", xp: 488, avatar: "girl" },
  { name: "Otabek", xp: 402, avatar: "boy" },
  { name: "Kamola", xp: 315, avatar: "girl" },
  { name: "Sardor", xp: 240, avatar: "boy" },
  { name: "Nilufar", xp: 120, avatar: "girl" },
  { name: "Ulug'bek", xp: 60, avatar: "boy" },
];

export const SCHOOLS = [
  { name: "110-maktab", district: "Toshkent sh., Yunusobod tumani" },
  { name: "2-maktab", district: "Toshkent sh., Chilonzor tumani" },
  { name: "45-maktab", district: "Toshkent sh., Mirzo Ulug'bek tumani" },
  { name: "Prezident maktabi", district: "Toshkent sh., Yashnobod tumani" },
  { name: "12-maktab", district: "Samarqand sh." },
  { name: "7-maktab", district: "Namangan sh." },
];

export const AI_SUGGESTIONS = [
  { emoji: "🧠", text: "Natural sonlar nima? Oddiy qilib tushuntir" },
  { emoji: "🇬🇧", text: "«Around the world» so'zlarini yodlashga yordam ber" },
  { emoji: "📋", text: "Bugungi darslarim uchun reja tuzib ber" },
];

// Mockup AI javoblari (haqiqiy ilovada — AI-Bek chat servisi).
export const aiReply = (q) => {
  const t = q.toLowerCase();
  if (t.includes("natural") || t.includes("son"))
    return "Natural sonlar — narsalarni sanaganda ishlatadigan sonlarimiz: **1, 2, 3, 4…** 🍎\n\nMasalan, savatda 5 ta olma bo'lsa, «5» — natural son. **0** esa natural son emas.\n\nKichik mashq: 7 dan keyingi natural son qaysi? 🤔";
  if (t.includes("around") || t.includes("so'z") || t.includes("ingliz"))
    return "Keling, o'yin qilamiz! 🌍\n\n🇫🇷 **France** — Fransiya\n🇮🇹 **Italy** — Italiya\n🇪🇸 **Spain** — Ispaniya\n🇨🇳 **China** — Xitoy\n\nEndi sen ayt: 🇮🇹 — bu qaysi davlat?";
  if (t.includes("reja") || t.includes("bugun"))
    return "Bugungi rejang 📋\n\n1. **Matematika** — Natural sonlar (8 daqiqa)\n2. **Ingliz tili** — Countries & flags (8 daqiqa)\n3. **Kunlik challenge** — 5 ta savol\n\nHammasini bajarsang, streak 🔥 davom etadi!";
  return "Zo'r savol! 😊 Avval mavzuni oddiy misol bilan tushuntiraman, keyin o'zing bitta mashq yechib ko'rasan. Qaysi qismi tushunarsiz bo'ldi?";
};
