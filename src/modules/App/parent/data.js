import learn from "store/learn.store";
import device from "store/device.store";
import family from "store/family.store";
import { lessonStats, subjectScore } from "../data/analytics";
import { BOOKS, stepsOf } from "../data/course";

// Bolaning telefonidagi ilovalar (Android ro'yxati, demo). AI-BEK o'zi bloklanmaydi.
export const APPS = [
  { id: "youtube", name: "YouTube", emoji: "▶️", bg: "#FF0000", mins: 74 },
  { id: "tiktok", name: "TikTok", emoji: "🎵", bg: "#111111", mins: 58 },
  { id: "instagram", name: "Instagram", emoji: "📷", bg: "linear-gradient(135deg,#FEDA75,#D62976 55%,#4F5BD5)", mins: 31 },
  { id: "roblox", name: "Roblox", emoji: "🎮", bg: "#3D3D3D", mins: 42 },
  { id: "brawl", name: "Brawl Stars", emoji: "⭐", bg: "#FFB800", mins: 25 },
  { id: "telegram", name: "Telegram", emoji: "✈️", bg: "#29A9EB", mins: 18 },
  { id: "minecraft", name: "Minecraft", emoji: "⛏️", bg: "#5B8C32", mins: 0 },
  { id: "snapchat", name: "Snapchat", emoji: "👻", bg: "#FFFC00", mins: 0 },
  { id: "netflix", name: "Netflix", emoji: "🎬", bg: "#B20710", mins: 0 },
  { id: "chrome", name: "Chrome", emoji: "🌐", bg: "#4285F4", mins: 12 },
  { id: "whatsapp", name: "WhatsApp", emoji: "💬", bg: "#25D366", mins: 6 },
  { id: "camera", name: "Kamera", emoji: "📸", bg: "#6B7280", mins: 3 },
  { id: "calc", name: "Kalkulyator", emoji: "🧮", bg: "#F97316", mins: 0 },
];
export const appById = (id) => APPS.find((a) => a.id === id);

// Xaritadagi joylar (demo xarita koordinatalari, 900×900).
export const PLACES = {
  me: { x: 430, y: 380, place: "110-maktab", addr: "Amir Temur ko'chasi, 108", poi: "🏫" },
  c2: { x: 250, y: 600, place: "Uyda", addr: "Yunusobod 4-kvartal, 12-uy", poi: "🏠" },
  c3: { x: 650, y: 230, place: "Sport maktabi", addr: "Bodomzor yo'li, 3", poi: "⚽" },
};

// Bog'langan bola ma'lumotlari: "me" — shu qurilmadagi bola (haqiqiy progress), qolganlari — demo.
const mockLesson = (child, book, i) => {
  const done = i < (child.done[book.id] || 0);
  if (!done) return { done: false, test: null, hw: null };
  const mistakes = (i + book.id.length) % 3 === 1 ? 1 : 0;
  const hwErr = (i + child.id.length) % 4 === 2;
  return {
    done: true,
    test: { correct: 5 - mistakes, total: 5, mistakes },
    hw: { ok: !hwErr, firstTry: !hwErr && i % 2 === 0, ai: i % 3 === 2, attempts: hwErr ? 2 : 1 },
  };
};

export const childInfo = (id) => {
  const c = family.children.find((x) => x.id === id) || family.children[0];
  const pro = family.pro[c.id];
  if (c.real) {
    const steps = (b) => stepsOf(b);
    return {
      ...c,
      name: learn.name || "Kamronbek",
      grade: learn.grade,
      letter: learn.letter,
      school: learn.school?.name || "110-maktab",
      os: device.platform,
      pro: learn.sub.status === "active" ? pro || "faol" : null,
      trial: learn.sub.status === "trial",
      xp: learn.xp,
      coinsToday: learn.coinsToday,
      coinsYesterday: 0,
      streak: learn.streak,
      rank: learn.xp > 0 ? 1 : null,
      minutesToday: 8 + learn.done.length * 9 + Object.keys(learn.hw).length * 6,
      week: [22, 35, 18, 41, 30, 12, 8 + learn.done.length * 9],
      score: (b) => subjectScore(b),
      doneCount: (b) => steps(b).filter((s) => learn.isDone(s.id)).length,
      lesson: (b, s) => ({ done: learn.isDone(s.id), ...lessonStats(s) }),
      coinParts: { homework: Object.values(learn.coinLog.homework).reduce((a, x) => a + x, 0), challenge: learn.coinLog.challenge },
    };
  }
  return {
    ...c,
    pro,
    trial: false,
    score: (b) => c.scores[b.id] || 0,
    doneCount: (b) => c.done[b.id] || 0,
    lesson: (b, s) => mockLesson(c, b, stepsOf(b).findIndex((x) => x.id === s.id)),
    coinParts: { homework: Math.round(c.coinsToday * 0.7), challenge: Math.round(c.coinsToday * 0.3) },
  };
};

// "Shu oyda" — fanlar bo'yicha XP (ai-bek: Mantiq, Matematika, Tabiat, Til, …).
export const monthBars = (info) => BOOKS.map((b) => ({ book: b, v: Math.round(info.score(b) * 10 + info.doneCount(b) * 2) }));

// So'nggi faollik (ota-ona bosh sahifasi uchun).
export const activityOf = (info) => {
  if (!info.real) return info.events || [];
  const ev = [];
  BOOKS.forEach((b) => stepsOf(b).forEach((s) => {
    const t = learn.tests[s.id];
    const h = learn.hw[s.id];
    if (t) ev.push({ icon: "check", tone: t.mistakes ? "warning" : "success", text: `${b.title} · «${s.title}» testi`, sub: `${t.correct}/${t.total} to'g'ri`, when: "Bugun" });
    if (h?.attempts) ev.push({ icon: "pencil-outline", tone: h.ok ? "success" : "warning", text: `${b.title} · uy vazifasi`, sub: h.ok ? `Bajarildi${h.ai ? " · AI yordamida" : ""}` : `Xato · ${h.attempts} urinish`, when: "Bugun" });
  }));
  if (learn.challengeDone) ev.push({ icon: "bolt2", tone: "info", text: "Kunlik challenge", sub: `${learn.challengeDone}/5 · +${learn.challengeDone * 10} BekCoin`, when: "Bugun" });
  return ev.reverse();
};

// Ota-ona AI-Bek javoblari (mockup): bolaning haqiqiy ko'rsatkichlariga tayanadi.
export const parentReply = (q, info) => {
  const t = q.toLowerCase();
  const subj = BOOKS.map((b) => ({ b, v: info.score(b), d: info.doneCount(b) })).sort((a, b) => b.v - a.v);
  const best = subj[0];
  const weak = subj[subj.length - 1];
  if (t.includes("qiynal") || t.includes("zaif") || t.includes("qaysi fan"))
    return `**${info.name}** uchun eng qiyin fan hozircha — **${weak.b.title}** (${Math.round(weak.v * 100)}%).\n\nTavsiya:\n1. Kuniga 1 ta dars, 10 daqiqadan.\n2. Testdan keyin xatolarni birga ko'rib chiqing — «Darslik» bo'limida har dars natijasi bor.\n3. Uy vazifasida AI yordamidan kamroq foydalansin (−5% kvota).`;
  if (t.includes("vazifa"))
    return info.real && !Object.keys(learn.hw).length
      ? `Bugun ${info.name} hali uy vazifasini boshlamadi. Kunlik challenge birinchi uy vazifasidan keyin ochiladi — eslatib qo'ysangiz bo'ladi 🙂`
      : `${info.name} bugun uy vazifalari ustida ishladi: **${info.coinParts.homework} BekCoin** uy vazifasidan yig'ildi. Xatolar ro'yxatini «Darslik → fan» ichida ko'rasiz.`;
  if (t.includes("rag'bat") || t.includes("motiv"))
    return `Bir nechta g'oya:\n\n- **Streak** (${info.streak} kun)ni birga kuzating — 7 kunga yetsa kichik sovg'a.\n- BekCoin do'konidagi sovg'ani maqsad qilib qo'ying.\n- ${best.b.title} bo'yicha yutug'ini maqtang — ishonch oshadi.`;
  return `**${info.name}** — ${info.grade}-sinf.\n\n- Shu oyda: **${info.xp} XP**, streak ${info.streak} kun\n- Eng yaxshi fan: **${best.b.title}** (${Math.round(best.v * 100)}%)\n- E'tibor kerak: **${weak.b.title}**\n- Bugun ilovada: ${info.minutesToday} daqiqa\n\nUmuman olganda yaxshi ketyapti. Qaysi fanni batafsil ko'raylik?`;
};

export const PARENT_SUGGESTIONS = [
  { emoji: "📊", text: "Bu hafta qanday o'qidi?" },
  { emoji: "🧩", text: "Qaysi fandan qiynalyapti?" },
  { emoji: "📝", text: "Uy vazifalarini bajardimi?" },
  { emoji: "🎁", text: "Qanday rag'batlantirsam bo'ladi?" },
];
