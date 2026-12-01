import { makeAutoObservable } from "mobx";
import { uid } from "utils";

export const GUEST_AI_LIMIT = 3;
export const GUEST_LESSON_LIMIT = 3; // mehmon: istalgan 3 ta dars bepul, keyin ro'yxatdan o'tish
export const DAILY_COIN_LIMIT = 600; // bir kunda yig'iladigan BekCoin chegarasi
export const HW_REWARD = 20; // uy vazifasi topshirig'i uchun BekCoin (kvotadan)
export const AI_PENALTY = 0.05; // uy vazifasida AI yordami — −5%

// Ilova holati: mehmon rejimi, tablar va navigatsiya steki, dars sessiyasi, XP / tanga / streak.
// Demo uchun persist qilinmaydi — iframe qayta yuklansa hammasi boshidan boshlanadi.
class LearnStore {
  stage = "splash"; // splash | onboarding | app
  mode = "guest"; // guest | user
  phone = "";
  name = "";
  grade = 5;
  letter = "A";

  tab = "home"; // home | tasks | rating | profile
  aiOpen = false; // AI-Bek — to'liq ekran
  bookId = null; // ochiq darslik (Darslik tabida push qilingan ekran)
  stack = []; // push qilingan sahifalar: [{ id, params }] — til, mavzu, bildirishnomalar, market, …
  viewGrade = null; // boshqa (pastki) sinf darsliklarini ko'rish
  lessonId = null; // ochiq dars qadami: 3 qism — kitob, test, uy vazifasi
  lessonBook = null; // ochiq dars qaysi darslikdan (Vazifalar tabidan ham ochiladi)
  guestLessons = []; // mehmon ochgan bepul darslar
  lessonView = null; // null | "page" | "homework"
  parts = {}; // { [stepId]: { page, test, homework } }

  xp = 0;
  coins = 0;
  streak = 0;
  done = []; // o'tilgan qadam id'lari
  aiUsed = 0;
  chat = [];
  chatId = null;
  history = [ // AI chat tarixi (demo)
    { id: "h1", title: "Kasrlarni qo'shish", date: "Kecha", messages: [{ id: "a", from: "me", text: "Kasrlarni qanday qo'shaman?" }, { id: "b", from: "ai", text: "Maxrajlari bir xil bo'lsa, faqat suratlarni qo'shamiz: **1/5 + 2/5 = 3/5**." }] },
    { id: "h2", title: "Look at the flag. Which country…", date: "28-noyabr", messages: [{ id: "c", from: "me", text: "Look at the flag 🇫🇷. Which country is it?" }, { id: "d", from: "ai", text: "Bu **France** — Fransiya bayrog'i! 🇫🇷" }] },
    { id: "h3", title: "Bugungi o'qish rejasi", date: "26-noyabr", messages: [{ id: "e", from: "me", text: "Bugungi darslarim uchun reja tuzib ber" }, { id: "f", from: "ai", text: "1. Matematika — 8 daqiqa\n2. Ingliz tili — 8 daqiqa" }] },
  ];
  aiDrawer = false;
  liveVoice = false;

  // Chat sozlamalari
  textSize = 2; // 0..4: Juda kichik … Juda katta
  aiVoice = "dilnoza";
  wakeWord = false;

  // Bildirishnomalar va market
  readNotifs = [];
  purchases = [];

  // Uy vazifasi kvotasi (fan bo'yicha, kunlik), natijalar va BekCoin tarixi
  quota = { math: 150, eng: 150, rus: 150, nat: 150 };
  hw = {}; // { [stepId]: { ok, firstTry, ai, attempts, book } }
  tests = {}; // { [stepId]: { correct, total, mistakes, book } }
  coinLog = { homework: {}, challenge: 0, spent: 0 }; // qayerdan yig'ilgan
  coinsToday = 0;
  challengeDone = 0; // bugungi challenge'da to'g'ri javoblar
  streakSheet = false;

  // Obuna: ro'yxatdan o'tgach 7 kun bepul sinov (ai-bek: subscriptionTrial)
  sub = { status: "none", daysLeft: 0, plan: null }; // none | trial | active

  session = null; // ochiq dars: { key, id, title, content, color }
  login = null; // { reason } — mehmon chegarasi oynasi
  auth = false; // telefon → SMS kod ekrani
  schoolSheet = false;
  school = null;

  notifAsked = false;
  notifOn = false;
  micAsked = false;
  micOn = false;
  cameraOn = false;

  constructor() {
    makeAutoObservable(this);
  }

  get isGuest() { return this.mode === "guest"; }
  get lessonsLeft() { return Math.max(0, GUEST_LESSON_LIMIT - this.guestLessons.length); }
  canOpen(id) { return !this.isGuest || this.guestLessons.includes(id) || this.lessonsLeft > 0; }
  get earned() { return Object.values(this.coinLog.homework).reduce((a, b) => a + b, 0) + this.coinLog.challenge; }
  get homeworkToday() { return Object.values(this.hw).some((h) => h.attempts > 0); }
  get aiLeft() { return Math.max(0, GUEST_AI_LIMIT - this.aiUsed); }
  get level() { return 1 + Math.floor(this.xp / 100); }

  isDone(id) { return this.done.includes(id); }

  // Splash → ism va sinf → mehmon rejimi.
  finishSplash() { if (this.stage === "splash") this.stage = "onboarding"; }

  finishOnboarding({ name, grade }) {
    this.name = name.trim();
    this.grade = grade;
    this.stage = "app";
  }

  openAi(v = true) { this.aiOpen = v; }

  setTab(t) {
    if (t === this.tab) { this.bookId = null; this.stack = []; this.lessonId = null; } // iOS: faol tabni qayta bosish — ildizga qaytish
    this.tab = t;
    this.stack = [];
    if (t === "rating" && !this.school) setTimeout(() => this.openSchools(true), 400);
  }

  openBook(id) { this.bookId = id; }
  push(id, params = {}) { this.stack.push({ id, params, key: uid("p") }); }
  pop() { this.stack.pop(); }
  setViewGrade(g) { this.viewGrade = g === this.grade ? null : g; }

  // AI chat tarixi
  newChat() {
    if (this.chat.length) this.saveChat();
    this.chat = [];
    this.chatId = null;
    this.aiDrawer = false;
  }

  saveChat() {
    const title = this.chat.find((m) => m.from === "me")?.text.slice(0, 40) || "Yangi chat";
    const existing = this.history.find((h) => h.id === this.chatId);
    if (existing) existing.messages = [...this.chat];
    else this.history.unshift({ id: this.chatId || uid("h"), title, date: "Bugun", messages: [...this.chat] });
  }

  openChat(id) {
    if (this.chat.length && this.chatId !== id) this.saveChat();
    const h = this.history.find((x) => x.id === id);
    this.chat = h ? [...h.messages] : [];
    this.chatId = id;
    this.aiDrawer = false;
  }

  deleteChat(id) { this.history = this.history.filter((h) => h.id !== id); }
  setAiDrawer(v) { this.aiDrawer = v; }

  // Test yoki uy vazifasidagi savol bo'yicha maslahatni chatda davom ettirish.
  continueInChat(question, hint) {
    if (this.chat.length) this.saveChat();
    this.chatId = uid("h");
    this.chat = [
      { id: uid("m"), from: "me", text: `Shu savolda yordam kerak: ${question.includes("«") ? question : `«${question}»`}` },
      { id: uid("m"), from: "ai", text: `${hint}\n\nKeling, birga yechamiz — qaysi qadami tushunarsiz? 🙂` },
    ];
    this.aiOpen = true;
  }
  setLiveVoice(v) { this.liveVoice = v; }

  readNotif(id) { if (!this.readNotifs.includes(id)) this.readNotifs.push(id); }

  buy(item) {
    if (this.coins < item.price) return false;
    this.coins -= item.price;
    this.coinLog.spent += item.price;
    this.purchases.push({ ...item, at: "Bugun" });
    return true;
  }

  // Mehmon — 3 ta bepul dars, keyin ro'yxatdan o'tish; ro'yxatdan o'tgan — hammasi ochiq.
  openLesson(step, bookId = this.bookId) {
    if (!this.canOpen(step.id)) return this.askLogin("lessons");
    if (this.isGuest && !this.guestLessons.includes(step.id)) this.guestLessons.push(step.id);
    this.lessonId = step.id;
    this.lessonBook = bookId;
    this.lessonView = null;
    return true;
  }

  addCoins(n) { this.coins += n; }

  earnCoins(n, source, bookId) {
    const amount = Math.max(0, Math.min(n, DAILY_COIN_LIMIT - this.coinsToday));
    this.coins += amount;
    this.coinsToday += amount;
    if (source === "homework") this.coinLog.homework[bookId] = (this.coinLog.homework[bookId] || 0) + amount;
    else this.coinLog.challenge += amount;
    return amount;
  }

  // Uy vazifasi: AI yordami −5% (mukofot va kvotadan), to'g'ri javob — kvotadan BekCoin + XP.
  useHomeworkAi(stepId, bookId) {
    const h = this.hw[stepId] || { attempts: 0, book: bookId };
    if (h.ai) return;
    this.hw[stepId] = { ...h, ai: true, book: bookId };
    this.quota[bookId] = Math.round(this.quota[bookId] * (1 - AI_PENALTY));
  }

  submitHomework(stepId, bookId, ok) {
    const h = this.hw[stepId] || { attempts: 0, book: bookId };
    const attempts = h.attempts + 1;
    if (!ok) {
      this.hw[stepId] = { ...h, attempts, book: bookId };
      return 0;
    }
    if (h.ok) return 0;
    const reward = Math.min(this.quota[bookId], Math.round(HW_REWARD * (h.ai ? 1 - AI_PENALTY : 1)));
    this.quota[bookId] -= reward;
    this.hw[stepId] = { ...h, ok: true, attempts, firstTry: attempts === 1, book: bookId };
    this.markPart(stepId, "homework");
    this.xp += 10;
    if (this.streak === 0) this.streak = 1;
    return this.earnCoins(reward, "homework", bookId);
  }

  openStreak(v = true) { this.streakSheet = v; }

  // Obuna (mockup): to'lovdan keyin faollashadi.
  activatePlan(plan, by = "self") { this.sub = { status: "active", daysLeft: plan.months * 30, plan, by }; }

  closeLesson() { this.lessonId = null; this.lessonView = null; this.lessonBook = null; }
  setLessonView(v) { this.lessonView = v; }
  part(id, key) { return !!this.parts[id]?.[key]; }

  markPart(id, key) {
    this.parts[id] = { ...(this.parts[id] || {}), [key]: true };
  }
  closeBook() { this.bookId = null; }

  startSession(s) {
    if (this.isGuest && (s.kind === "challenge" || !this.guestLessons.includes(s.id))) return this.askLogin(s.kind === "challenge" ? "challenge" : "lessons");
    this.session = { ...s, key: uid("s") };
    return true;
  }

  closeSession() { this.session = null; }

  // Natija ekranidan keyin. Testda XP va tanga berilmaydi — faqat natija (tahlil uchun).
  // Kunlik challenge — har to'g'ri javob uchun BekCoin.
  finishSession({ correct, total, mistakes }) {
    const s = this.session;
    if (!s) return;
    if (s.kind === "challenge") {
      this.challengeDone = correct;
      this.earnCoins(correct * 10, "challenge");
    } else {
      if (!this.isDone(s.id)) this.done.push(s.id);
      this.markPart(s.id, "test");
      this.tests[s.id] = { correct, total, mistakes, book: s.bookId };
    }
    if (this.streak === 0) this.streak = 1;
    this.session = null;
  }

  canAskAi() {
    if (!this.isGuest || this.aiLeft > 0) return true;
    this.askLogin("ai");
    return false;
  }

  pushChat(msg) {
    const m = { id: uid("m"), ...msg };
    this.chat.push(m);
    return m;
  }

  patchChat(id, patch) {
    const m = this.chat.find((x) => x.id === id);
    if (m) Object.assign(m, patch);
  }

  countAi() {
    if (!this.isGuest) return;
    this.aiUsed += 1;
    if (this.aiLeft === 0) setTimeout(() => this.askLogin("ai"), 1500);
  }

  askLogin(reason = "generic") {
    this.login = { reason };
    return false;
  }

  closeLogin() { this.login = null; }

  startAuth() {
    this.login = null;
    this.auth = true;
  }

  closeAuth() { this.auth = false; }

  setFlag(key, v) { this[key] = v; } // notifAsked / notifOn / micAsked / micOn / name
  openSchools(v = true) { this.schoolSheet = v; }

  // Reyting birinchi ochilganda: viloyat → tuman → maktab, sinf va harf. Keyin o'zgarmaydi.
  setSchool({ region, district, school, grade, letter }) {
    this.school = { name: school, district: `${region}, ${district}` };
    this.grade = grade;
    this.letter = letter;
    this.schoolSheet = false;
  }

  // Telefon + SMS koddan keyin. Mehmonda yig'ilgan progress saqlanadi; ism va maktab — keyin, ixtiyoriy.
  signIn(phone) {
    this.mode = "user";
    this.sub = { status: "trial", daysLeft: 7, plan: null };
    this.phone = phone;
    this.auth = false;
    this.login = null;
    if (this.streak === 0) this.streak = 1;
  }

  // Ota-ona rejimi uchun: bola ilovasidan kelgan holat (boshqa oyna yoki server).
  static SNAP = ["name", "grade", "letter", "school", "xp", "coins", "streak", "done", "hw", "tests", "coinsToday", "coinLog", "challengeDone", "quota", "sub", "phone"];

  snapshot() {
    return JSON.parse(JSON.stringify(Object.fromEntries(LearnStore.SNAP.map((k) => [k, this[k]]))));
  }

  applySnapshot(s) {
    LearnStore.SNAP.forEach((k) => { if (s[k] !== undefined) this[k] = s[k]; });
  }

  // Ota-ona ilovasi to'g'ridan-to'g'ri ochilganda — bog'langan bola (demo).
  bootAsParent() {
    Object.assign(this, { stage: "app", mode: "user", name: this.name || "Kamronbek", notifAsked: true });
    if (this.sub.status === "none") this.sub = { status: "trial", daysLeft: 7, plan: null };
  }

  // Rol almashganda navigatsiyani tozalash.
  resetNav() {
    Object.assign(this, { stack: [], bookId: null, lessonId: null, lessonView: null, aiOpen: false, session: null, login: null, auth: false, schoolSheet: false, streakSheet: false });
  }

  reset() {
    Object.assign(this, {
      stage: "splash", mode: "guest", phone: "", name: "", grade: 5, tab: "home", aiOpen: false, bookId: null, stack: [], viewGrade: null, chatId: null, aiDrawer: false, liveVoice: false, readNotifs: [], purchases: [], lessonId: null, lessonView: null, lessonBook: null, guestLessons: [], parts: {}, xp: 0, coins: 0, streak: 0, done: [], aiUsed: 0, chat: [],
      session: null, login: null, auth: false, schoolSheet: false, school: null, micAsked: false, micOn: false,
      quota: { math: 150, eng: 150, rus: 150, nat: 150 }, hw: {}, tests: {}, coinLog: { homework: {}, challenge: 0, spent: 0 }, coinsToday: 0,
      challengeDone: 0, streakSheet: false, sub: { status: "none", daysLeft: 0, plan: null },
    });
  }
}

export default new LearnStore();
