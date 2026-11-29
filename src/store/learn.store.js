import { makeAutoObservable } from "mobx";
import { uid } from "utils";

export const GUEST_LESSON_LIMIT = 3;
export const GUEST_AI_LIMIT = 3;

// Ilova holati: mehmon rejimi, tablar va navigatsiya steki, dars sessiyasi, XP / tanga / streak.
// Demo uchun persist qilinmaydi — iframe qayta yuklansa hammasi boshidan boshlanadi.
class LearnStore {
  stage = "splash"; // splash | onboarding | app
  mode = "guest"; // guest | user
  phone = "";
  name = "";
  grade = 5;

  tab = "home"; // home | tasks | rating | profile
  aiOpen = false; // AI-Bek — to'liq ekran
  bookId = null; // ochiq darslik (Darslik tabida push qilingan ekran)
  stack = []; // push qilingan sahifalar: [{ id, params }] — til, mavzu, bildirishnomalar, market, …
  viewGrade = null; // boshqa (pastki) sinf darsliklarini ko'rish
  lessonId = null; // ochiq dars qadami: 3 qism — kitob, test, uy vazifasi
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
  get lessonsLeft() { return Math.max(0, GUEST_LESSON_LIMIT - this.done.length); }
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
    this.purchases.push({ ...item, at: "Bugun" });
    return true;
  }

  openLesson(step) {
    if (this.isGuest && !step.free) return this.askLogin("locked");
    if (this.isGuest && !this.isDone(step.id) && this.lessonsLeft === 0) return this.askLogin("lessons");
    this.lessonId = step.id;
    this.lessonView = null;
    return true;
  }

  addCoins(n) { this.coins += n; }

  closeLesson() { this.lessonId = null; this.lessonView = null; }
  setLessonView(v) { this.lessonView = v; }
  part(id, key) { return !!this.parts[id]?.[key]; }

  markPart(id, key) {
    this.parts[id] = { ...(this.parts[id] || {}), [key]: true };
  }
  closeBook() { this.bookId = null; }

  startSession(s) {
    if (this.isGuest && !s.free) return this.askLogin("locked");
    if (this.isGuest && !this.isDone(s.id) && this.lessonsLeft === 0) return this.askLogin("lessons");
    this.session = { ...s, key: uid("s") };
    return true;
  }

  closeSession() { this.session = null; }

  // Natija ekranidan keyin: mukofot, streak. Mehmon 3-darsni tugatsa — kirish taklifi.
  finishSession({ xp, coins }) {
    const id = this.session?.id;
    const first = id && !this.isDone(id);
    if (first) this.done.push(id);
    if (id) this.markPart(id, "test");
    this.xp += xp;
    this.coins += coins;
    if (this.streak === 0) this.streak = 1;
    this.session = null;
    if (this.isGuest && first && this.lessonsLeft === 0) setTimeout(() => this.askLogin("lessons"), 600);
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

  setSchool(s) {
    this.school = s;
    this.schoolSheet = false;
  }

  // Telefon + SMS koddan keyin. Mehmonda yig'ilgan progress saqlanadi; ism va maktab — keyin, ixtiyoriy.
  signIn(phone) {
    this.mode = "user";
    this.phone = phone;
    this.auth = false;
    this.login = null;
    if (this.streak === 0) this.streak = 1;
    this.coins += 50;
  }

  reset() {
    Object.assign(this, {
      stage: "splash", mode: "guest", phone: "", name: "", grade: 5, tab: "home", aiOpen: false, bookId: null, stack: [], viewGrade: null, chatId: null, aiDrawer: false, liveVoice: false, readNotifs: [], purchases: [], lessonId: null, lessonView: null, parts: {}, xp: 0, coins: 0, streak: 0, done: [], aiUsed: 0, chat: [],
      session: null, login: null, auth: false, schoolSheet: false, school: null, micAsked: false, micOn: false,
    });
  }
}

export default new LearnStore();
