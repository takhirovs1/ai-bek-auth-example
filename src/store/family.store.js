import { comparer, makeAutoObservable, reaction } from "mobx";
import appStore from "store/app.store";
import { listen, send } from "store/bus";
import learn from "store/learn.store";
import { uid } from "utils";

const APP_NAMES = { youtube: "YouTube", tiktok: "TikTok", instagram: "Instagram", roblox: "Roblox", brawl: "Brawl Stars", telegram: "Telegram", minecraft: "Minecraft", snapchat: "Snapchat", netflix: "Netflix", chrome: "Chrome", whatsapp: "WhatsApp", camera: "Kamera", calc: "Kalkulyator" };
const code5 = () => String(Math.floor(10000 + Math.random() * 90000));

// Demo bolalar: "me" — shu ilovadagi bola (haqiqiy progress), qolganlari namunaviy.
const MOCK_CHILDREN = [
  { id: "me", real: true, gender: "boy", avatar: "child_boy_avatar.png", avatarBg: "ab.avatarBoy" },
  {
    id: "c2", name: "Madina", grade: 3, letter: "A", school: "110-maktab", gender: "girl", avatar: "child_girl_avatar.png", avatarBg: "ab.avatarGirl", os: "android",
    xp: 540, coinsToday: 180, coinsYesterday: 240, streak: 6, rank: 2, minutesToday: 47, week: [30, 52, 41, 65, 47, 20, 47],
    scores: { math: 0.62, eng: 0.48, rus: 0.3, nat: 0.7 }, done: { math: 3, eng: 2, rus: 1, nat: 2 },
    events: [
      { icon: "check", tone: "success", text: "Matematika · «Qo'shish va ayirish» testi", sub: "5/5 to'g'ri", when: "Bugun, 16:20" },
      { icon: "pencil-outline", tone: "warning", text: "Ingliz tili · uy vazifasi", sub: "Xato · 2 urinish", when: "Bugun, 15:48" },
      { icon: "location", tone: "info", text: "Uyga yetib keldi", sub: "Yunusobod 4-kvartal", when: "Bugun, 13:05" },
    ],
  },
  {
    id: "c3", name: "Sardor", grade: 8, letter: "B", school: "45-maktab", gender: "boy", avatar: "child_boy_avatar.png", avatarBg: "ab.avatarBoy", os: "ios",
    xp: 1210, coinsToday: 0, coinsYesterday: 320, streak: 0, rank: 4, minutesToday: 12, week: [55, 61, 40, 72, 38, 0, 12],
    scores: { math: 0.81, eng: 0.66, rus: 0.12, nat: 0.4 }, done: { math: 5, eng: 3, rus: 1, nat: 1 },
    events: [
      { icon: "bolt2", tone: "info", text: "Kunlik challenge", sub: "4/5 · +40 BekCoin", when: "Kecha, 19:10" },
      { icon: "check", tone: "warning", text: "Rus tili · «Мой класс» testi", sub: "3/5 to'g'ri", when: "Kecha, 18:42" },
    ],
  },
];

// Oila: rol (bola / ota-ona), bog'langan bolalar, joylashuv, ilovalar nazorati, oilaviy obuna.
// Bitta ilova — rol ichida almashadi. Showcase'da ikki telefon BroadcastChannel orqali "server" kabi bog'lanadi.
class FamilyStore {
  role = new URLSearchParams(window.location.search).get("role") === "parent" ? "parent" : "child";
  switching = null; // rol almashish pardasi: "parent" | "child"

  parent = { first: "Kamron", last: "Yokubjonov", phone: "+998 90 123 45 67", gender: "m" };
  pin = "1234"; // ota-ona paroli: bola ilovasidan ota-ona rejimiga o'tishda so'raladi
  pinOn = true;

  tab = "home"; // home | books | map | profile
  aiOpen = false;
  childId = "me"; // tanlangan bola (bosh sahifa, darslik, AI)
  children = MOCK_CHILDREN;
  parents = [{ id: "p1", name: "Kamron Yokubjonov", role: "Oila administratori" }];

  location = { me: { status: "off" }, c2: { status: "on", at: "2 daqiqa oldin" }, c3: { status: "off" } }; // off | pending | on | denied
  locReq = false; // bola tomonida: ota-onadan kelgan so'rov
  alertEvery = 30; // daqiqa

  blocked = { me: [], c2: ["tiktok", "roblox"], c3: [] }; // Android: masofadan bloklash
  iosCode = null; // { code, until } — iOS: bola telefonida kiritiladigan kod
  iosLinked = { me: null, c3: ["tiktok", "instagram", "roblox"] }; // iOS: bola telefonida tanlangan ilovalar

  pro = { me: null, c2: "06.12.2026", c3: null }; // Pro muddati (ota-ona sotib olgan)
  chat = [];
  notifsRead = [];
  peer = false; // boshqa oynada bola ilovasi ochiq (showcase)

  constructor() {
    makeAutoObservable(this);
    if (this.role === "parent") learn.bootAsParent();
    listen((m) => this.receive(m));
    // Bola ilovasi o'z holatini ota-onaga yuboradi (haqiqiy ilovada — server orqali).
    reaction(
      () => (this.role === "child" && learn.stage === "app" ? learn.snapshot() : null),
      (s) => s && send("child:snapshot", s),
      { fireImmediately: true, delay: 120, equals: comparer.structural },
    );
    if (this.role === "parent") send("parent:hello");
  }

  get isParent() { return this.role === "parent"; }

  // ---------- Rol almashish ----------
  setRole(role) {
    if (role === this.role) return;
    this.switching = role;
    setTimeout(() => this.applyRole(role), 380);
    setTimeout(() => this.endSwitch(), 1100);
  }

  applyRole(role) {
    learn.resetNav();
    if (role === "parent") learn.bootAsParent();
    this.role = role;
    this.tab = "home";
    this.aiOpen = false;
    if (role === "parent") send("parent:hello");
  }

  endSwitch() { this.switching = null; }
  checkPin(p) { return !this.pinOn || p === this.pin; }
  setPin(p) { this.pin = p; this.pinOn = true; }
  setPinOn(v) { this.pinOn = v; }

  // ---------- Navigatsiya (ota-ona) ----------
  setTab(t) {
    if (t === this.tab) learn.resetNav();
    this.tab = t;
    learn.stack = [];
  }

  openAi(v = true) { this.aiOpen = v; }
  selectChild(id) { this.childId = id; }

  // ---------- Bolalar ----------
  saveChild(id, patch) {
    if (id === "me") {
      if (patch.name) learn.setFlag("name", patch.name);
      if (patch.grade) learn.setFlag("grade", patch.grade);
      send("child:patch", patch);
      return;
    }
    const c = this.children.find((x) => x.id === id);
    if (c) Object.assign(c, patch);
    else this.children.push({ ...MOCK_CHILDREN[1], id: uid("c"), events: [], xp: 0, coinsToday: 0, coinsYesterday: 0, streak: 0, rank: null, minutesToday: 0, week: [0, 0, 0, 0, 0, 0, 0], scores: {}, done: {}, ...patch });
  }

  removeChild(id) {
    if (id === "me") return;
    this.children = this.children.filter((c) => c.id !== id);
    if (this.childId === id) this.childId = "me";
  }

  // ---------- Joylashuv: ota-ona so'raydi → bolada ruxsat oynasi → qabul qilsa xaritada ----------
  requestLocation(id) {
    this.location[id] = { status: "pending" };
    if (id === "me") {
      this.locReq = true;
      send("loc:request");
      return;
    }
    setTimeout(() => this.setLocation(id, "on"), 2400); // demo bola darhol qabul qiladi
  }

  setLocation(id, status) { this.location[id] = { status, at: "hozir" }; }

  answerLocation(ok) {
    this.locReq = false;
    this.setLocation("me", ok ? "on" : "denied");
    send("loc:answer", { ok });
  }

  stopSharing() {
    this.setLocation("me", "off");
    send("loc:answer", { ok: false, stopped: true });
  }

  setAlert(m) { this.alertEvery = m; }

  // ---------- Ilovalar nazorati ----------
  toggleApp(id, app) {
    const list = this.blocked[id] || [];
    const on = !list.includes(app);
    this.blocked[id] = on ? [...list, app] : list.filter((a) => a !== app);
    if (id === "me") send("apps:block", { apps: this.blocked.me, app, on });
  }

  newIosCode() {
    this.iosCode = { code: code5(), until: Date.now() + 60_000 };
    send("ios:code", this.iosCode);
  }

  linkIos(code, apps) {
    if (!this.iosCode || code !== this.iosCode.code) return false;
    this.iosLinked.me = apps;
    this.iosCode = null;
    send("ios:linked", { apps });
    return true;
  }

  resetIos(id) { this.iosLinked[id] = null; }

  // ---------- Oilaviy obuna: ota-ona sotib oladi → bolalarda Pro ----------
  buyPro(ids, months) {
    const d = new Date();
    d.setMonth(d.getMonth() + months);
    const until = d.toLocaleDateString("ru-RU");
    ids.forEach((id) => { this.pro[id] = until; });
    if (ids.includes("me")) {
      learn.activatePlan({ months }, "parent");
      send("sub:activate", { months, until });
    }
  }

  // ---------- AI-Bek (ota-ona) ----------
  pushChat(msg) {
    const m = { id: uid("m"), ...msg };
    this.chat.push(m);
    return m;
  }

  patchChat(id, patch) {
    const m = this.chat.find((x) => x.id === id);
    if (m) Object.assign(m, patch);
  }

  clearChat() { this.chat = []; }
  readNotif(id) { if (!this.notifsRead.includes(id)) this.notifsRead.push(id); }

  // ---------- Boshqa oynadan kelgan xabarlar ----------
  receive({ type, data }) {
    switch (type) {
      case "parent:hello":
        if (this.role === "child" && learn.stage === "app") send("child:snapshot", learn.snapshot());
        break;
      case "child:snapshot":
        if (this.role === "parent") { learn.applySnapshot(data); this.peer = true; }
        break;
      case "child:patch":
        Object.entries(data).forEach(([k, v]) => learn.setFlag(k, v));
        break;
      case "loc:request":
        this.locReq = true;
        this.location.me = { status: "pending" };
        break;
      case "loc:answer":
        this.setLocation("me", data.ok ? "on" : data.stopped ? "off" : "denied");
        if (this.role === "parent") appStore.showToast(data.ok ? `${learn.name || "Bola"} joylashuvni ulashdi 📍` : data.stopped ? "Bola joylashuvni o'chirdi" : "Bola so'rovni rad etdi");
        break;
      case "apps:block":
        this.blocked.me = data.apps;
        if (this.role === "child") appStore.showToast(`${APP_NAMES[data.app]} ota-onang tomonidan ${data.on ? "bloklandi 🔒" : "ochildi"}`);
        break;
      case "ios:code":
        this.iosCode = data;
        break;
      case "ios:linked":
        this.iosLinked.me = data.apps;
        this.iosCode = null;
        if (this.role === "parent") appStore.showToast(`iPhone'da ${data.apps.length} ta ilova bloklandi`);
        break;
      case "sub:activate":
        this.pro.me = data.until;
        learn.activatePlan({ months: data.months }, "parent");
        if (this.role === "child") appStore.showToast("Ota-onang senga Pro obuna sovg'a qildi 🎉");
        break;
      default:
    }
  }
}

export default new FamilyStore();
