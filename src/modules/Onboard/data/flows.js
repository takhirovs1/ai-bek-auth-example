import { brandName, childPerms, COMMON, parentPerms } from "./perms";

// Ovozli chat ko'rinishidagi soddalashtirilgan kirish ssenariysi.
// Eski mobil oqim: Til → Rol → 3 ta story → Telefon → SMS → Ism/Familiya/Jins → Tabrik → Bola formasi (8 maydon) → QR → PIN.
// Yangi oqim: bitta chat. Har savol bitta qadam, ovoz bilan javob berish mumkin, ruxsatlarni AI ko'rsatib beradi.

const IMG = "/aibek/images";
const DEMO = {
  phone: "+998 90 123 45 67",
  name: "Siroj Karimov",
  child: "Ali",
};

const firstName = (full) => (full || "").trim().split(/\s+/)[0] || "";

// Bitta ruxsat: AI izohlaydi → karta (qadamlar oldindan) → tugma → tizim oynasi / Sozlamalar → ilovaga qaytish.
// Tizim oynasi rad etilsa, uni qayta ko'rsatib bo'lmaydi — ikkinchi urinish telefon Sozlamalari orqali.
async function grant(c, perm, { index, total } = {}) {
  await c.say(perm.voice);
  const card = c.card({ type: "perm", perm, status: "pending", index, total });
  const action = await c.ask({
    type: "action",
    primary: perm.cta,
    secondary: perm.consent ? perm.deny : perm.required ? null : "Keyinroq",
    voice: { value: "go", label: "Ha, qani" },
  });
  if (action !== "go") {
    c.updateCard(card, { status: "skipped" });
    if (perm.consent) await c.say("Mayli, ro'yxat yuborilmaydi. Keyinroq Sozlamalardan yoqish mumkin.");
    else await c.say("Mayli, keyinroq Profil › Ruxsatlar bo'limidan yoqishingiz mumkin.");
    return false;
  }
  if (perm.consent) {
    c.updateCard(card, { status: "granted" });
    await c.say(perm.ack);
    return true;
  }

  let steps = null; // null — birinchi urinish (perm.sim), keyin Sozlamalar sahifasi
  for (;;) {
    c.updateCard(card, { status: "open" });
    const ok = await c.overlay({ type: "sim", perm, steps });
    if (ok) {
      c.updateCard(card, { status: "granted", retrying: false });
      await c.say(perm.ack);
      return true;
    }
    c.updateCard(card, { status: "denied" });
    const wasSettings = steps || (perm.sim || []).some((x) => x.type === "page");
    if (wasSettings) {
      await c.say(perm.required
        ? "Sozlamada hali yoqilmagan ko'rinadi. Hech qisi yo'q — yana bir bor ochaman, qadamlar kartada turibdi."
        : "Sozlamada yoqilmadi. Xohlasangiz yana urinib ko'ramiz.");
    } else if (perm.retry) {
      steps = perm.retry;
      c.updateCard(card, { retrying: true });
      await c.say(perm.required
        ? "Bu ruxsatsiz davom eta olmaymiz. Telefon bu oynani qayta ko'rsatmaydi — Sozlamalardan yoqamiz. Qadamlar kartada."
        : "Tushunarli. Fikringiz o'zgarsa, telefon Sozlamalaridan yoqsa bo'ladi — qadamlarni kartaga yozdim.");
    } else {
      await c.say("Bu ruxsatsiz ota-ona nazorati ishlamaydi. Keling, yana bir bor urinib ko'ramiz.");
    }
    c.updateCard(card, { status: "pending" });
    const again = await c.ask({
      type: "action",
      primary: steps || wasSettings ? "Sozlamalarni ochish" : "Qayta urinish",
      secondary: perm.required ? null : "Keyinroq",
      voice: { value: "go", label: "Ha, ochamiz" },
    });
    if (again !== "go") {
      c.updateCard(card, { status: "skipped" });
      await c.say("Mayli, keyinroq Profil › Ruxsatlar bo'limidan yoqishingiz mumkin.");
      return false;
    }
  }
}

// ---------- Umumiy boshlanish ----------
export async function mainFlow(c) {
  await c.wait(300);
  await c.say("Assalomu alaykum! Men AI-Bek 👋 Kirishni birga, suhbat orqali qilamiz — har qadamni o'zim tushuntirib boraman.");
  // Ovozli suhbat shu yerdan boshlanadi — mikrofon birinchi so'raladi.
  const mic = await grant(c, COMMON.microphone(c.platform));
  c.setMic(mic);
  if (!mic) await c.say("Unda tugmalarni bosib yoki yozib javob berasiz — men baribir ovoz bilan gapiraman.");
  const role = await askRole(c);
  c.data.role = role;
  if (role === "child") return childFlow(c);
  return parentFlow(c);
}

async function askRole(c) {
  const spec = {
    type: "choices",
    layout: "cards",
    options: [
      { value: "parent", label: "Ota-onaman", sub: "Farzandimni qo'shaman", img: `${IMG}/woman.jpg` },
      { value: "child", label: "O'quvchiman", sub: "QR kod bilan kiraman", img: `${IMG}/child_boy_avatar.png` },
    ],
    voice: { value: "parent", label: "Ota-onaman" },
  };
  await c.say("Kim bo'lib kiryapsiz?");
  if (c.autoRole) {
    await c.wait(700);
    const o = spec.options.find((x) => x.value === c.autoRole);
    c.user(o.label);
    return o.value;
  }
  return c.ask(spec).then((v) => v);
}

// ---------- OTA-ONA ----------
async function parentFlow(c) {
  const d = c.data;
  c.setProgress({ label: "Kirish", done: 1, total: 5 });

  await c.say("Ajoyib! Telefon raqamingizni yozing — SMS kod yuboraman.");
  d.phone = await c.ask({ type: "phone", voice: { value: DEMO.phone, label: DEMO.phone } });

  const masked = d.phone.replace(/(\+998 \d{2}) \d{3} \d{2} (\d{2})/, "$1 *** ** $2");
  await c.say(`Kodni ${masked} raqamiga yubordim. SMS kelishi bilan o'zim to'ldiraman 😉`);
  await c.ask({ type: "otp", phone: d.phone });
  await c.typing(600);

  if (c.existing) {
    d.name = DEMO.name;
    d.child = { name: DEMO.child, gender: "boy", grade: 5 };
    c.setProgress({ label: "Ruxsatlar", done: 4, total: 5 });
    c.card({ type: "image", src: `${IMG}/welcome.webp`, title: "Xush kelibsiz, Siroj!", text: "Ali profili va barcha sozlamalar joyida." });
    await c.say("Kod to'g'ri ✅ Qaytganingizdan xursandman, Siroj! Ali profili joyida. Bu telefon yangi bo'lgani uchun faqat bildirishnomaga ruxsat so'rayman.");
    await grant(c, COMMON.notifications(c.platform), { index: 1, total: 1 });
    return parentDone(c);
  }

  c.setProgress({ label: "Tanishuv", done: 2, total: 5 });
  await c.say("Kod to'g'ri ✅ Endi tanishib olaylik. Ism va familiyangiz?");
  d.name = await c.ask({ type: "text", placeholder: "Masalan: Siroj Karimov", min: 3, voice: { value: DEMO.name, label: DEMO.name } });
  const fn = firstName(d.name);

  await c.say(`Yoqimli tanishuv, ${fn}! Siz farzandning…`);
  d.parentType = await c.ask({
    type: "choices",
    layout: "chips",
    options: [
      { value: "father", label: "Otasiman", emoji: "👨" },
      { value: "mother", label: "Onasiman", emoji: "👩" },
      { value: "guardian", label: "Vasiyman", emoji: "🧑" },
    ],
    voice: { value: "father", label: "Otasiman" },
  });

  c.card({ type: "image", src: `${IMG}/hello.webp`, title: "Profil yaratildi 🎉", text: `${d.name} · ${d.phone}` });
  await c.wait(300);

  // Farzand qo'shish: 8 maydonli forma o'rniga 3 ta savol, maktab — ixtiyoriy.
  c.setProgress({ label: "Farzand", done: 3, total: 5 });
  await c.say("Endi farzandingizni qo'shamiz. Uning ismi nima?");
  const childName = await c.ask({ type: "text", placeholder: "Farzandingiz ismi", min: 2, voice: { value: DEMO.child, label: DEMO.child } });
  const cn = firstName(childName);
  await c.say(`${cn} o'g'il bolami yoki qiz bola?`);
  const gender = await c.ask({
    type: "choices",
    layout: "cards",
    options: [
      { value: "boy", label: "O'g'il bola", img: `${IMG}/child_boy_avatar.png` },
      { value: "girl", label: "Qiz bola", img: `${IMG}/child_girl_avatar.png` },
    ],
    voice: { value: "boy", label: "O'g'il bola" },
  });
  await c.say(`${cn} nechanchi sinfda o'qiydi?`);
  const grade = await c.ask({
    type: "choices",
    layout: "grid",
    options: Array.from({ length: 11 }, (_, i) => ({ value: i + 1, label: `${i + 1}` })),
    labelFor: (v) => `${v}-sinf`,
    voice: { value: 5, label: "5-sinf" },
  });
  await c.say("Maktabini ham tanlaysizmi? Bu ixtiyoriy — reytinglar va sinfdoshlar uchun kerak.");
  const school = await c.ask({ type: "school", voice: { value: null, label: "Keyinroq" } });
  d.child = { name: cn, gender, grade, school };

  await c.typing(700);
  await c.say(`Tayyor! ${cn} profili yaratildi. Endi ${cn}ning telefonida AI-Bek'ni ochib, shu QR kodni skanerlasin.`);
  c.card({ type: "qr", child: d.child });
  await c.ask({
    type: "action",
    primary: "Davom etish",
    secondary: null,
    hint: "QR kod bosh sahifada ham turadi — keyinroq ulasangiz bo'ladi",
    voice: { value: "go", label: "Davom etamiz" },
  });

  // Ruxsatlar: ota-ona telefoni uchun faqat 2 ta, ikkalasi ham tushuntirish bilan.
  c.setProgress({ label: "Ruxsatlar", done: 4, total: 5 });
  const perms = parentPerms(c.platform);
  for (let i = 0; i < perms.length; i++) {
    await grant(c, perms[i], { index: i + 1, total: perms.length });
  }

  // PIN-kod: alohida ekran va bosh sahifadagi taklif o'rniga — shu yerda, ixtiyoriy.
  await c.say("Oxirgi savol: farzandingiz sozlamalarni o'zgartira olmasligi uchun ilovaga 6 xonali parol qo'yamizmi?");
  const wantPin = await c.ask({
    type: "choices",
    layout: "chips",
    options: [
      { value: true, label: "Parol qo'yish", primary: true },
      { value: false, label: "Keyinroq" },
    ],
    voice: { value: true, label: "Parol qo'yish" },
  });
  if (wantPin) {
    await c.say("Yangi parolni kiriting.");
    await c.ask({ type: "pin", step: "create" });
    await c.say("Yana bir bor takrorlang.");
    await c.ask({ type: "pin", step: "confirm" });
    d.pin = true;
    await c.say("Parol o'rnatildi 🔒");
  }

  return parentDone(c);
}

async function parentDone(c) {
  const d = c.data;
  c.setProgress({ label: "Tayyor", done: 5, total: 5 });
  await c.typing(500);
  c.card({
    type: "summary",
    img: `${IMG}/new_child.webp`,
    title: `Hammasi tayyor, ${firstName(d.name)}! 🎉`,
    items: [
      "Profil yaratildi",
      `${d.child?.name || "Farzand"} qo'shildi · ${d.child?.grade || 5}-sinf`,
      "Bildirishnomalar sozlandi",
      d.pin ? "Ilova paroli o'rnatildi" : null,
    ].filter(Boolean),
  });
  await c.say(`Bor-yo'g'i bir necha daqiqa! ${d.child?.name || "Farzandingiz"} telefonini ulagach, uning darslari va xavfsizligini shu yerdan kuzatasiz.`);
  await c.ask({ type: "action", primary: "Bosh sahifaga o'tish", secondary: null, done: true, voice: { value: "go", label: "Bosh sahifaga o'tamiz" } });
}

// ---------- BOLA ----------
async function childFlow(c) {
  const d = c.data;
  c.setProgress({ label: "Ulanish", done: 1, total: 4 });
  await c.say("Salom! 🎒 Ota-onangning telefonidagi AI-Bek'da sen uchun QR kod tayyor turibdi. Uni skanerlaymiz.");
  await grant(c, COMMON.camera(c.platform));

  await c.say("Telefonni QR kodga qarat — o'zim topaman.");
  const scanned = await c.overlay({ type: "scanner" });
  d.child = { name: DEMO.child, grade: 5, parent: DEMO.name, via: scanned };
  await c.typing(700);

  c.setProgress({ label: "Profil", done: 2, total: 4 });
  c.card({ type: "profile", child: d.child });
  await c.say(`Topdim! Salom, ${DEMO.child}! 🎉 Sen 5-sinf o'quvchisisan, ota-onang — ${DEMO.name}.`);

  const perms = childPerms(c.platform, c.brand);
  const platformLabel = c.platform === "android" ? `${brandName(c.brand)} telefoningda` : "iPhone'ingda";
  c.setProgress({ label: "Ruxsatlar", done: 3, total: 4, sub: { done: 0, total: perms.length } });
  await c.say(`Endi ${platformLabel} ota-ona nazoratini yoqamiz. Jami ${perms.length} ta qadam, taxminan 2 daqiqa. Har birini o'zim ko'rsatib beraman.`);
  c.card({ type: "plan", perms });
  await c.wait(400);

  for (let i = 0; i < perms.length; i++) {
    c.setProgress({ label: "Ruxsatlar", done: 3, total: 4, sub: { done: i, total: perms.length } });
    await grant(c, perms[i], { index: i + 1, total: perms.length });
  }

  c.setProgress({ label: "Tayyor", done: 4, total: 4, sub: { done: perms.length, total: perms.length } });
  await c.typing(500);
  c.card({
    type: "summary",
    img: `${IMG}/ai_bek_good.webp`,
    title: `Zo'r, ${DEMO.child}! Hammasi tayyor 🚀`,
    items: ["Ota-onang bilan ulandik", "Ota-ona nazorati yoqildi", "Telefoning himoyalangan"],
  });
  await c.say("Ota-onangga xabar yubordim. Endi birga dars qilishni boshlaymiz!");
  await c.ask({ type: "action", primary: "Boshladik!", secondary: null, done: true, voice: { value: "go", label: "Boshladik!" } });
}
