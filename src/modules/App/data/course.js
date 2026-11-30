// Demo ma'lumotlari: darsliklar → bo'limlar → qadamlar (dars / bo'lim testi).
// Har bir dars 3 qismdan iborat: kitobdan ko'rish (darslik sahifasi) → test → uy vazifasi.
// Mehmon uchun barcha darslar yopiq; ro'yxatdan o'tgach hammasi ochiladi.
// Savol turlari: choice (variantlar), grid (rasmli kartalar), words (so'zlardan gap yig'ish).

const MATH_1 = {
  page: {
    no: 5, section: "1-dars", color: "#4065F4",
    blocks: [
      { type: "rule", title: "Natural sonlar", text: "Narsalarni sanashda ishlatiladigan 1, 2, 3, 4, 5, … sonlar natural sonlar deyiladi. Eng kichik natural son — 1. 0 natural son emas." },
      { type: "ex", n: 1, title: "Sanang va yozing.", grid: ["🍎🍎🍎", "✏️✏️✏️✏️✏️", "⚽⚽", "📚📚📚📚"] },
      { type: "ex", n: 2, title: "Sonlarni o'qing: 125, 1 240, 3 008, 10 500." },
      { type: "ex", n: 3, title: "Qaysi biri katta? 1 204 va 1 240; 999 va 1 000." },
    ],
  },
  homework: { ref: "6-bet · 4-mashq", task: "125 sonini so'z bilan yozing.", accept: ["bir yuz yigirma besh", "yuz yigirma besh"], hint: "Masalan: bir yuz …", help: "125 = 1 ta yuz + 2 ta o'n + 5 ta bir. Avval «bir yuz» deb boshla, keyin o'nliklarni yoz." },
  questions: [
    { type: "choice", prompt: "Qaysi son eng katta?", options: ["1 024", "1 240", "1 204", "1 042"], answer: "1 240", hint: "Sonlarni chapdan o'ngga, xonama-xona solishtir: minglar bir xil bo'lsa, yuzlar xonasiga qara." },
    { type: "grid", prompt: "12 + 9 nechaga teng?", options: [{ v: "19", e: "19" }, { v: "21", e: "21" }, { v: "22", e: "22" }, { v: "31", e: "31" }], answer: "21", big: true },
    { type: "choice", prompt: "0 (nol) natural sonmi?", options: ["Ha", "Yo'q"], answer: "Yo'q", hint: "Natural sonlar narsalarni sanashda ishlatiladi. «Nol ta olma»ni sanaymizmi? 🙂" },
    { type: "words", prompt: "125 sonini so'z bilan yozing", bank: ["yigirma", "bir", "besh", "yuz", "o'n"], answer: ["bir", "yuz", "yigirma", "besh"] },
    { type: "grid", prompt: "Qaysi biri juft son?", options: [{ v: "7", e: "7" }, { v: "15", e: "15" }, { v: "28", e: "28" }, { v: "33", e: "33" }], answer: "28", big: true },
  ],
};

const ENG_1 = {
  page: {
    no: 6, section: "Vocabulary", color: "#17B26A",
    blocks: [
      { type: "ex", n: 1, title: "Listen and look.", grid: ["🇬🇧", "🇲🇽", "🇨🇴", "🇧🇷", "🇺🇸", "🇫🇷", "🇮🇹", "🇪🇸", "🇷🇺", "🇨🇳"], numbered: true },
      { type: "words", items: ["a Brazil", "b China", "c Colombia", "d France", "e Italy", "f Mexico", "g Russia", "h Spain", "i the United Kingdom", "j the United States"] },
      { type: "ex", n: 2, title: "Listen and repeat. Then match." },
      { type: "ex", n: 3, title: "Which country has a yellow, blue and red flag? — Colombia!" },
    ],
  },
  homework: { ref: "6-bet · 2-mashq", task: "Match the flags with the countries: 1 🇬🇧, 6 🇫🇷, 7 🇮🇹. Write the pairs as a number and a letter.", accept: ["1i", "6d", "7e"], all: true, hint: "Masalan: 1i, 6d, 7e", help: "Darslik sahifasidagi ro'yxatga qara: har davlatning harfi bor (d France, e Italy…). Bayroq raqamini shu harf bilan juftla." },
  questions: [
    { type: "grid", prompt: "«France» qaysi bayroq?", say: "France", options: [{ v: "ru", e: "🇷🇺" }, { v: "fr", e: "🇫🇷" }, { v: "it", e: "🇮🇹" }, { v: "es", e: "🇪🇸" }], answer: "fr" },
    { type: "choice", prompt: "Which country has a yellow, blue and red flag?", media: "🇨🇴", options: ["Colombia", "Brazil", "China", "Mexico"], answer: "Colombia" },
    { type: "choice", prompt: "Bu qaysi davlat?", media: "🇬🇧", options: ["the United States", "the United Kingdom", "Russia"], answer: "the United Kingdom" },
    { type: "words", prompt: "Tarjima qiling: «Men Ispaniyaga bormoqchiman»", bank: ["Spain", "want", "I", "visit", "to", "Italy"], answer: ["I", "want", "to", "visit", "Spain"] },
  ],
};

const RUS_1 = {
  page: {
    no: 4, section: "День знаний", color: "#F04438",
    blocks: [
      { type: "rule", title: "1 сентября — День знаний", text: "В этот день дети идут в школу. Они несут книги, ручки и рюкзаки." },
      { type: "ex", n: 1, title: "Посмотри и назови.", grid: ["📕 книга", "✏️ ручка", "🎒 рюкзак", "🏫 школа"] },
      { type: "ex", n: 2, title: "Прочитай: Сегодня день знаний." },
    ],
  },
  homework: { ref: "5-bet · 3-mashq", task: "«Maktab» so'zini ruschada yozing.", accept: ["школа", "shkola"], hint: "Masalan: ш…", help: "Sahifadagi so'zlar ro'yxatida 🏫 belgisi yonidagi so'zni top — u «ш» harfi bilan boshlanadi." },
  questions: [
    { type: "grid", prompt: "«книга» qaysi biri?", say: "книга", lang: "ru", options: [{ v: "book", e: "📕" }, { v: "pen", e: "✏️" }, { v: "bag", e: "🎒" }, { v: "school", e: "🏫" }], answer: "book" },
    { type: "choice", prompt: "«Maktab» ruschada qanday bo'ladi?", options: ["Школа", "Класс", "Урок", "Учитель"], answer: "Школа" },
    { type: "words", prompt: "Tarjima qiling: «Bugun bilimlar kuni»", bank: ["знаний", "день", "Сегодня", "урок"], answer: ["Сегодня", "день", "знаний"] },
  ],
};

const NAT_1 = {
  page: {
    no: 8, section: "Tirik tabiat", color: "#7A5AF8",
    blocks: [
      { type: "rule", title: "Tirik va jonsiz tabiat", text: "Tirik organizmlar nafas oladi, oziqlanadi, o'sadi va ko'payadi. Tosh, suv, havo — jonsiz tabiat." },
      { type: "ex", n: 1, title: "Tirik organizmlarni toping.", grid: ["🌳", "🪨", "🐈", "🚗", "🌻", "⚽"] },
    ],
  },
  homework: { ref: "9-bet · 1-mashq", task: "Uyingizdagi 3 ta tirik organizmni yozing.", accept: [""], hint: "Masalan: mushuk, gul, …" },
  questions: [
    { type: "grid", prompt: "Qaysi biri tirik organizm?", options: [{ v: "stone", e: "🪨", l: "Tosh" }, { v: "tree", e: "🌳", l: "Daraxt" }, { v: "car", e: "🚗", l: "Mashina" }, { v: "ball", e: "⚽", l: "To'p" }], answer: "tree" },
    { type: "choice", prompt: "O'simliklar qaysi gazni chiqaradi?", media: "🌱", options: ["Kislorod", "Karbonat angidrid", "Azot"], answer: "Kislorod" },
  ],
};

const step = (id, kind, title, extra = {}) => ({ id, kind, title, mins: kind === "test" ? 5 : 15, ...extra });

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
        step("m1", "lesson", "Natural sonlar", { content: MATH_1 }),
        step("m2", "lesson", "Sonlarni taqqoslash"),
        step("m4", "lesson", "Qo'shish va ayirish"),
      ] },
      { title: "2-bo'lim · Kasrlar", steps: [
        step("m6", "lesson", "Oddiy kasrlar"),
        step("m7", "lesson", "Kasrlarni qo'shish"),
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
        step("e1", "lesson", "Countries & flags", { content: ENG_1 }),
        step("e2", "lesson", "Nationalities"),
      ] },
      { title: "Unit 2 · My family", steps: [
        step("e5", "lesson", "Family members"),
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
        step("r1", "lesson", "Школа", { content: RUS_1 }),
        step("r2", "lesson", "Мой класс"),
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
      ] },
    ],
  },
];

export const bookById = (id) => BOOKS.find((b) => b.id === id) || BOOKS[0];
export const stepsOf = (book) => book.units.flatMap((u) => u.steps);

// Kontenti yo'q qadam uchun — darslikning 1-darsidagi sahifa, savollar va uy vazifasi (demo).
export const contentFor = (book, s) => s.content || stepsOf(book).find((x) => x.content)?.content || MATH_1;

// Test qismi: faqat savollar (bo'lim testida aralashtiriladi).
export const testOf = (book, s) => {
  const c = contentFor(book, s);
  return { theory: [], questions: s.kind === "test" ? [...c.questions].sort(() => Math.random() - 0.5) : c.questions };
};

export const CHALLENGE = { theory: [], questions: [MATH_1.questions[1], ENG_1.questions[0], RUS_1.questions[1], MATH_1.questions[4], ENG_1.questions[2]] };

export const HOMEWORK = [
  { id: "hw1", bookId: "math", stepId: "m1", title: "6-bet · 4-mashq", due: "Ertaga", coins: 10 },
  { id: "hw2", bookId: "eng", stepId: "e1", title: "6-bet · 2-mashq", due: "2 kun", coins: 10 },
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

// Viloyat → tuman → maktab (demo ro'yxat).
export const REGIONS = [
  { name: "Toshkent shahri", districts: [
    { name: "Yunusobod tumani", schools: ["110-maktab", "274-maktab", "Prezident maktabi"] },
    { name: "Chilonzor tumani", schools: ["2-maktab", "56-maktab", "150-maktab"] },
    { name: "Mirzo Ulug'bek tumani", schools: ["45-maktab", "64-maktab"] },
  ] },
  { name: "Toshkent viloyati", districts: [
    { name: "Chirchiq shahri", schools: ["3-maktab", "11-maktab"] },
    { name: "Zangiota tumani", schools: ["8-maktab", "21-maktab"] },
  ] },
  { name: "Samarqand viloyati", districts: [
    { name: "Samarqand shahri", schools: ["12-maktab", "37-maktab"] },
    { name: "Urgut tumani", schools: ["5-maktab", "19-maktab"] },
  ] },
  { name: "Namangan viloyati", districts: [
    { name: "Namangan shahri", schools: ["7-maktab", "24-maktab"] },
  ] },
];

export const LETTERS = ["A", "B", "V", "G", "D"];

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
