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

  xp = 0;
  coins = 0;
  streak = 0;
  done = []; // o'tilgan qadam id'lari
  aiUsed = 0;
  chat = [];

  session = null; // ochiq dars: { key, id, title, content, color }
  login = null; // { reason } — mehmon chegarasi oynasi
  auth = false; // telefon → SMS kod ekrani
  schoolSheet = false;
  school = null;

  notifAsked = false;
  notifOn = false;
  micAsked = false;
  micOn = false;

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
    if (t === this.tab && this.bookId) this.bookId = null; // iOS: faol tabni qayta bosish — ildizga qaytish
    this.tab = t;
    if (t === "rating" && !this.school) setTimeout(() => this.openSchools(true), 400);
  }

  openBook(id) { this.bookId = id; }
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
      stage: "splash", mode: "guest", phone: "", name: "", grade: 5, tab: "home", aiOpen: false, bookId: null, xp: 0, coins: 0, streak: 0, done: [], aiUsed: 0, chat: [],
      session: null, login: null, auth: false, schoolSheet: false, school: null, micAsked: false, micOn: false,
    });
  }
}

export default new LearnStore();
