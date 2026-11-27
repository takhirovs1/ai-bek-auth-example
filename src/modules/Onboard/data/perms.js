// Ruxsatlar katalogi — AI-Bek mobil ilovasidagi haqiqiy ruxsatlar va matnlar asosida
// (onboarding/on_boarding_permission_screen, parental_permission_how_to_content, intl_uz.arb).
// Har bir ruxsat: chatdagi karta matni, AI ovozli izohi, qadamlar (Sozlamalar ochilishidan OLDIN ko'rsatiladi)
// va tizim oynasi / telefon Sozlamalari simulyatsiyasi (sim). Tizim ekranlarida AI-Bek ko'rinmaydi.

const APP = "AI-BEK";

const BRAND = {
  samsung: {
    name: "Samsung",
    usage: "Sozlamalar › Ilovalar › Maxsus kirish",
    accessibility: "Sozlamalar › Maxsus imkoniyatlar",
    installedSection: "O'rnatilgan ilovalar",
    notif: "Sozlamalar › Bildirishnomalar › Kengaytirilgan",
    admin: "Sozlamalar › Xavfsizlik › Qurilma administratorlari",
    tip: "",
  },
  xiaomi: {
    name: "Xiaomi",
    usage: "Sozlamalar › Ilovalar › Ruxsatlar",
    accessibility: "Sozlamalar › Qo'shimcha sozlamalar › Maxsus imkoniyatlar",
    installedSection: "Yuklab olingan ilovalar",
    notif: "Sozlamalar › Bildirishnomalar › Bildirishnomalarga kirish",
    admin: "Sozlamalar › Parollar va xavfsizlik › Maxfiylik",
    tip: "Xiaomi'da «Avtozapusk» ham yoqilgan bo'lishi kerak — buni ham birga qilamiz.",
  },
  other: {
    name: "Android",
    usage: "Sozlamalar › Ilovalar › Maxsus ruxsatlar",
    accessibility: "Sozlamalar › Maxsus imkoniyatlar",
    installedSection: "Yuklab olingan ilovalar",
    notif: "Sozlamalar › Ilovalar › Maxsus ruxsatlar",
    admin: "Sozlamalar › Xavfsizlik › Qurilma administratorlari",
    tip: "",
  },
};

const RETURN = {
  ios: "Chap yuqoridagi «◀ AI-BEK» ni bosib ilovaga qayting",
  android: "Tayyor bo'lgach «←» (orqaga) bilan ilovaga qayting",
};
const withReturn = (platform, steps) => [...steps, RETURN[platform]];

const otherApps = (icons) => icons.map(([label, color]) => ({ label, color, control: "toggle", on: false }));
const neighbours = otherApps([["Chrome", "#1A73E8"], ["Telegram", "#2AABEE"], ["YouTube", "#FF0000"]]);
const aiRow = (control, extra = {}) => ({ label: APP, app: true, control, target: true, ...extra });

// ---------- Tizim oynalari ----------
const iosAlert = (title, body, deny, allow) => ({
  type: "dialog",
  layout: "row",
  title,
  body,
  buttons: [
    { label: deny, ok: false },
    { label: allow, ok: true, primary: true },
  ],
});
const androidRuntime = (icon, title, options) => ({ type: "dialog", layout: "stack", icon, title, buttons: options });
const androidWhileUsing = (icon, title) =>
  androidRuntime(icon, title, [
    { label: "Ilova ishlatilayotganda", ok: true, primary: true },
    { label: "Faqat shu safar", ok: true },
    { label: "Ruxsat berilmasin", ok: false },
  ]);

// ---------- Rad etilgandan keyin: ilovaning Sozlamalar sahifasi ----------
// Tizim bir marta rad etilgan oynani qayta ko'rsatmaydi — shuning uchun ikkinchi urinish Sozlamalar orqali.
const IOS_ROWS = {
  location: { label: "Joylashuv", sym: "location", color: "#007AFF", control: "link", value: "Hech qachon" },
  microphone: { label: "Mikrofon", sym: "mic", color: "#FF9500", control: "toggle" },
  camera: { label: "Kamera", sym: "camera", color: "#8E8E93", control: "toggle" },
  notifications: { label: "Bildirishnomalar", sym: "bell", color: "#FF3B30", control: "link", value: "O'chiq" },
};
const ANDROID_ROWS = {
  location: { label: "Joylashuv", sym: "location", color: "#3D5AFE", control: "link", value: "Ruxsat berilmagan" },
  microphone: { label: "Mikrofon", sym: "mic", color: "#3D5AFE", control: "link", value: "Ruxsat berilmagan" },
  camera: { label: "Kamera", sym: "camera", color: "#3D5AFE", control: "link", value: "Ruxsat berilmagan" },
  notifications: { label: "Bildirishnomalar", sym: "bell", color: "#3D5AFE", control: "link", value: "O'chiq" },
};

const iosLocationPage = (target = "Har doim") => ({
  type: "page",
  title: "Joylashuv",
  back: APP,
  group: "Joylashuvga ruxsat berish",
  rows: ["Hech qachon", "Keyingi safar so'rash", "Ilovadan foydalanganda", "Har doim"].map((label, k) => ({
    label,
    control: "radio",
    target: label === target,
    on: k === 0,
  })),
  footer: "Ota-onangiz xaritada qayerdaligingizni ko'rishi uchun. Joylashuv faqat bog'langan ota-onaga ko'rinadi.",
});

export function appSettings(key, platform) {
  if (platform === "ios") {
    const rows = Object.entries(IOS_ROWS).map(([k, r]) => ({ ...r, target: k === key, done: k === key ? "Yoqilgan" : undefined }));
    const main = { type: "page", title: APP, back: "Sozlamalar", appHeader: true, group: `${APP} ga ruxsat berish`, rows };
    if (key === "location") return [main, iosLocationPage("Ilovadan foydalanganda")];
    if (key === "notifications")
      return [main, { type: "page", title: "Bildirishnomalar", back: APP, rows: [{ label: "Bildirishnomalarga ruxsat", control: "toggle", target: true }] }];
    return [main];
  }
  const rows = Object.entries(ANDROID_ROWS).map(([k, r]) => ({ ...r, target: k === key }));
  const main = { type: "page", title: "Ilova ruxsatlari", crumb: `Sozlamalar › Ilovalar › ${APP} › Ruxsatlar`, appHeader: true, rows };
  const label = ANDROID_ROWS[key]?.label || "Ruxsat";
  const second =
    key === "notifications"
      ? { type: "page", title: "Bildirishnomalar", crumb: `${APP} › Bildirishnomalar`, rows: [{ label: `Barcha ${APP} bildirishnomalari`, control: "toggle", target: true }] }
      : {
          type: "page",
          title: label,
          crumb: `${APP} › Ruxsatlar › ${label}`,
          intro: `Bu ilova uchun ${label.toLowerCase()}ga kirish`,
          rows: [
            { label: "Ilova ishlatilayotganda ruxsat berish", control: "radio", target: true },
            { label: "Har safar so'rash", control: "radio" },
            { label: "Ruxsat berilmasin", control: "radio", on: true },
          ],
        };
  return [main, second];
}

const retrySteps = (key, platform) => {
  const label = (platform === "ios" ? IOS_ROWS : ANDROID_ROWS)[key]?.label || "Ruxsat";
  return platform === "ios"
    ? withReturn("ios", ["«Sozlamalarni ochish» ni bosing", `«${label}» qatorini toping`, key === "microphone" || key === "camera" ? "Kalitni yoqing" : "Ichiga kirib ruxsat bering"])
    : withReturn("android", ["«Sozlamalarni ochish» ni bosing", `«${label}» ni oching`, key === "notifications" ? "Kalitni yoqing" : "«Ilova ishlatilayotganda» ni tanlang"]);
};

// ---------- Umumiy ruxsatlar ----------
export const COMMON = {
  microphone: (platform) => ({
    key: "microphone",
    icon: "mic",
    title: "Mikrofon",
    why: "Savollarimga yozmasdan, gapirib javob berish uchun. Ovozingiz faqat suhbat paytida eshitiladi.",
    voice: "Men bilan ovozda gaplashishimiz uchun mikrofonga ruxsat bering. Keyin savollarimga shunchaki gapirib javob berasiz.",
    cta: "Mikrofonni yoqish",
    required: false,
    sim: [
      platform === "android"
        ? androidWhileUsing("mic", `${APP} ilovasiga ovoz yozishga ruxsat berilsinmi?`)
        : iosAlert(`«${APP}» mikrofonga kirmoqchi`, "AI-Bek bilan ovozli suhbat va savollarga ovoz bilan javob berish uchun.", "Ruxsat bermaslik", "OK"),
    ],
    retry: appSettings("microphone", platform),
    retrySteps: retrySteps("microphone", platform),
    ack: "Rahmat! Endi eshitaman — mikrofon tugmasini bosib gapiring 🎙",
  }),

  notifications: (platform) => ({
    key: "notifications",
    icon: "bell",
    title: "Bildirishnomalar",
    why: "Farzandingiz uyga yetib kelganini, darsni tugatganini va muhim ogohlantirishlarni darhol bilasiz.",
    voice: "Farzandingiz bilan bog'liq muhim xabarlarni o'tkazib yubormasligingiz uchun bildirishnomalarga ruxsat bering.",
    cta: "Ruxsat berish",
    required: false,
    sim: [
      platform === "android"
        ? androidRuntime("bell", `${APP} ilovasiga bildirishnoma yuborishga ruxsat berilsinmi?`, [
            { label: "Ruxsat berish", ok: true, primary: true },
            { label: "Ruxsat bermaslik", ok: false },
          ])
        : iosAlert(
            `«${APP}» sizga bildirishnoma yubormoqchi`,
            "Bildirishnomalar ogohlantirishlar, tovushlar va belgilarni o'z ichiga olishi mumkin. Ularni Sozlamalarda o'zgartirish mumkin.",
            "Ruxsat bermaslik",
            "Ruxsat berish",
          ),
    ],
    retry: appSettings("notifications", platform),
    retrySteps: retrySteps("notifications", platform),
    ack: "Bildirishnomalar yoqildi.",
  }),

  camera: (platform) => ({
    key: "camera",
    icon: "camera",
    title: "Kamera",
    why: "Ota-onang telefonidagi QR kodni skanerlash uchun.",
    voice: "QR kodni skanerlash uchun kamerani yoqishim kerak. Tugmani bos va ruxsat ber.",
    cta: "Kamerani yoqish",
    required: true,
    sim: [
      platform === "android"
        ? androidRuntime("camera", `${APP} ilovasiga rasm olish va video yozishga ruxsat berilsinmi?`, [
            { label: "Ilova ishlatilayotganda", ok: true, primary: true },
            { label: "Faqat shu safar", ok: true },
            { label: "Ruxsat berilmasin", ok: false },
          ])
        : iosAlert(`«${APP}» kameraga kirmoqchi`, "Ota-onangiz bergan QR kodni skanerlash uchun.", "Ruxsat bermaslik", "OK"),
    ],
    retry: appSettings("camera", platform),
    retrySteps: retrySteps("camera", platform),
    ack: "Kamera yoqildi.",
  }),
};

// ---------- Bola telefoni: iOS ----------
const childIos = () => [
  {
    key: "screenTime",
    icon: "shield",
    title: "Oilaviy nazorat (Ekran vaqti)",
    why: "Ota-onang zararli ilovalarni bloklashi va ekran vaqtini cheklashi uchun Apple Family Controls ruxsati.",
    voice: "Birinchi va eng muhimi — oilaviy nazorat. Bu orqali ota-onang ilovalarni boshqara oladi. Tugmani bos, keyin «Davom etish» ni tanla.",
    steps: ["«Ruxsat berish» ni bosing", "Ochilgan oynada «Davom etish» ni tanlang", "Kerak bo'lsa ota-onaning Apple ID paroli bilan tasdiqlang"],
    cta: "Ruxsat berish",
    required: true,
    sim: [
      iosAlert(
        `«${APP}» Ekran vaqtiga kirmoqchi`,
        `${APP} ga Ekran vaqtiga kirish huquqini berish unga faoliyatingizni ko'rish, kontentni cheklash hamda ilova va saytlardan foydalanishni cheklash imkonini beradi.`,
        "Ruxsat bermaslik",
        "Davom etish",
      ),
      { type: "faceid", title: "Ota-ona tasdig'i", body: "Apple ID orqali tasdiqlandi" },
    ],
    ack: "Oilaviy nazorat yoqildi — eng muhim qadam tayyor! ✅",
  },
  {
    key: "location",
    icon: "location",
    title: "Joylashuv",
    why: "Faqat bog'langan ota-onang xaritada qayerdaligingni ko'radi. Ma'lumot sotilmaydi va reklamaga ishlatilmaydi.",
    voice: "Endi joylashuv. Ota-onang xotirjam bo'lishi uchun sen qayerdaligingni xaritada ko'radi. Oynada «Ilovadan foydalanganda ruxsat berish» ni tanla.",
    disclosure: [
      "Nima yig'iladi: ushbu qurilmaning GPS joylashuvi",
      "Kim ko'radi: faqat bog'langan ota-ona",
      "Qanday to'xtatish: Profil › Ruxsatlar › Lokatsiya",
    ],
    cta: "Ruxsat berish",
    required: false,
    sim: [
      {
        type: "dialog",
        layout: "stack",
        map: true,
        title: `«${APP}» joylashuvingizdan foydalanishiga ruxsat berilsinmi?`,
        body: "Ota-onangiz xaritada qayerdaligingizni ko'rishi uchun.",
        buttons: [
          { label: "Bir marta ruxsat berish", ok: true },
          { label: "Ilovadan foydalanganda ruxsat berish", ok: true, primary: true },
          { label: "Ruxsat bermaslik", ok: false },
        ],
      },
    ],
    retry: appSettings("location", "ios"),
    retrySteps: retrySteps("location", "ios"),
    ack: "Joylashuv ulandi.",
  },
  {
    // iOS'da «Har doim» ruxsati faqat Sozlamalar orqali beriladi.
    key: "locationAlways",
    icon: "location",
    title: "Joylashuv: «Har doim»",
    why: "Ilova yopiq bo'lganda ham ota-onang joylashuvni ko'rishi uchun. iPhone buni faqat Sozlamalarda beradi.",
    voice: "iPhone'da «Har doim» ruxsatini faqat Sozlamalarda berish mumkin. Sozlamalarni ochaman: «Joylashuv» ga kir, «Har doim» ni belgila, keyin chap yuqoridagi «AI-BEK» tugmasi bilan qayt.",
    steps: withReturn("ios", ["«Sozlamalarni ochish» ni bosing", "«Joylashuv» qatorini oching", "«Har doim» ni belgilang"]),
    cta: "Sozlamalarni ochish",
    required: false,
    sim: [
      {
        type: "page",
        title: APP,
        back: "Sozlamalar",
        appHeader: true,
        group: `${APP} ga ruxsat berish`,
        rows: [
          { ...IOS_ROWS.location, value: "Foydalanishda", target: true, done: "Har doim" },
          { ...IOS_ROWS.microphone, on: true },
          { ...IOS_ROWS.camera, on: true },
          { ...IOS_ROWS.notifications, value: "Yoqilgan" },
        ],
      },
      iosLocationPage("Har doim"),
    ],
    ack: "Joylashuv «Har doim» rejimida.",
  },
  {
    ...COMMON.notifications("ios"),
    why: "Ota-onangdan va mendan kelgan xabarlarni ko'rish uchun.",
    voice: "Ota-onangdan va mendan keladigan xabarlarni ko'rishing uchun bildirishnomalarga ruxsat ber.",
  },
];

// ---------- Bola telefoni: Android ----------
const childAndroid = (brand) => {
  const b = BRAND[brand] || BRAND.other;
  return [
    {
      key: "installedApps",
      icon: "apps",
      title: "O'rnatilgan ilovalar ro'yxati",
      why: "Ota-onang qaysi ilovalarni bloklashni tanlashi uchun ilovalar nomi yuboriladi. «Roziman» bosilmaguncha hech narsa yuborilmaydi.",
      voice: "Avval bitta rozilik. Ota-onang qaysi ilovani bloklashni tanlashi uchun telefondagi ilovalar ro'yxatini yuboraman. Xabarlar, rasmlar va parollar hech qachon o'qilmaydi.",
      disclosure: [
        "Nima yig'iladi: o'rnatilgan ilovalar nomi va belgisi",
        "Nima uchun: ota-ona bloklash ro'yxatini boshqarishi uchun",
        "Qanday to'xtatish: keyingi so'rovda «Rozi emasman» yoki akkauntdan chiqish",
      ],
      consent: true,
      cta: "Roziman",
      deny: "Rozi emasman",
      required: false,
      ack: "Rahmat, rozilik qayd etildi.",
    },
    {
      key: "usage",
      icon: "stats",
      title: "Ilovalardan foydalanish statistikasi",
      why: "Ota-onang qaysi ilova qancha vaqt ishlatilganini ko'radi. Faqat statistika uchun.",
      voice: `Endi foydalanish statistikasi. Sozlamalar ochiladi — ro'yxatdan ${APP} ni topib, kalitni yoq, keyin orqaga tugmasi bilan qayt.`,
      steps: withReturn("android", [`«Sozlamalarni ochish» ni bosing — ${b.usage}`, `Ro'yxatdan ${APP} ni toping`, "Kalitni yoqing"]),
      cta: "Sozlamalarni ochish",
      required: true,
      sim: [{ type: "page", title: "Foydalanish ma'lumotlariga ruxsat", crumb: b.usage, rows: [neighbours[0], aiRow("toggle"), neighbours[1], neighbours[2]] }],
      ack: "Statistika ruxsati berildi.",
    },
    {
      key: "accessibility",
      icon: "accessibility",
      title: "Maxsus imkoniyatlar xizmati",
      why: "Ota-ona bloklagan ilova ochilsa, AI-Bek uni darhol yopadi. Busiz bloklash ishlamaydi.",
      voice: `Bu eng muhim ruxsat — busiz ilovalarni bloklab bo'lmaydi. Sozlamalarda «${b.installedSection}» ni och, ${APP} ni tanla, xizmatni yoq va tasdiqla. Keyin orqaga qayt.`,
      disclosure: [
        "Bloklangan ilova ochilganda uni aniqlash va «Bloklangan» oynasini ko'rsatish",
        "Qaysi ilova qancha ishlatilganini aniqlash",
        "Hech qachon: xabarlar, parollar, rasmlar yoki brauzer tarixi o'qilmaydi",
      ],
      steps: withReturn("android", [`«Roziman, ochish» ni bosing — ${b.accessibility}`, `«${b.installedSection}» ni oching`, `${APP} ni tanlab xizmatni yoqing`, "Tizim ogohlantirishida «Ruxsat berish» ni bosing"]),
      note: "Android 13+: «Cheklangan sozlama» chiqsa — Ilova ma'lumotlari › ⋮ › Cheklangan sozlamalarga ruxsat.",
      cta: "Roziman, ochish",
      required: true,
      sim: [
        {
          type: "page",
          title: "Maxsus imkoniyatlar",
          crumb: b.accessibility,
          rows: [
            { label: "Ko'rish yordamchisi", sub: "TalkBack, kattalashtirish", control: "link" },
            { label: "Eshitish yordamchisi", sub: "Subtitrlar, ovoz balansi", control: "link" },
            { label: b.installedSection, sub: `${APP}, Google Assistant`, control: "link", target: true },
          ],
        },
        {
          type: "page",
          title: b.installedSection,
          crumb: `${b.accessibility} › ${b.installedSection}`,
          rows: [{ label: "Google Assistant", color: "#34A853", control: "link" }, aiRow("link", { sub: "O'chiq", done: "Yoqilgan" })],
        },
        {
          type: "page",
          title: APP,
          crumb: `… › ${b.installedSection} › ${APP}`,
          intro: "Bloklangan ilovalar ochilganda AI-BEK uni avtomatik yopishi uchun xizmatni yoqing.",
          rows: [aiRow("toggle", { label: `${APP} dan foydalanish` })],
        },
        {
          type: "dialog",
          layout: "stack",
          icon: "accessibility",
          title: `${APP} ga qurilmangizni to'liq boshqarishga ruxsat berilsinmi?`,
          body: "Ekrandagi oynalarni ko'rish va boshqarish. Bloklangan ilovalarni aniqlash uchun kerak.",
          buttons: [
            { label: "Ruxsat berish", ok: true, primary: true },
            { label: "Rad etish", ok: false },
          ],
        },
      ],
      ack: "Ajoyib, bloklash xizmati ishga tushdi! 💪",
    },
    {
      key: "notifAccess",
      icon: "bellOff",
      title: "Bildirishnomalarga kirish",
      why: "Bloklangan ilovaning bildirishnomalarini yashirish uchun — undan javob yozib bo'lmasin.",
      voice: `Endi bildirishnomalarga kirish. Ro'yxatdan ${APP} ni topib, kalitni yoq, tasdiqla va orqaga qayt.`,
      steps: withReturn("android", [`«Sozlamalarni ochish» ni bosing — ${b.notif}`, `${APP} kalitini yoqing`, "Tasdiqlash oynasida «Ruxsat berish» ni bosing"]),
      cta: "Sozlamalarni ochish",
      required: true,
      sim: [
        { type: "page", title: "Bildirishnomalarga kirish", crumb: b.notif, rows: [neighbours[1], aiRow("toggle"), neighbours[0]] },
        {
          type: "dialog",
          layout: "stack",
          icon: "bell",
          title: `${APP} ga bildirishnomalarga kirishga ruxsat berilsinmi?`,
          body: "Ilova bildirishnomalarni o'qishi va yashirishi mumkin bo'ladi.",
          buttons: [
            { label: "Ruxsat berish", ok: true, primary: true },
            { label: "Rad etish", ok: false },
          ],
        },
      ],
      ack: "Tayyor.",
    },
    {
      key: "deviceAdmin",
      icon: "lock",
      title: "Qurilmani boshqarish",
      why: "Ota-ona buyrug'i bilan telefonni qulflash va ilovani o'chirib tashlashdan himoya.",
      voice: "Deyarli tugadi! Telefonni ota-onang masofadan qulflashi uchun qurilma administratorini faollashtiramiz. Ochilgan sahifada pastdagi tugmani bos va orqaga qayt.",
      steps: withReturn("android", [`«Faollashtirish» ni bosing — ${b.admin}`, "Pastdagi «Ushbu qurilma administratorini faollashtirish» ni bosing"]),
      cta: "Faollashtirish",
      required: true,
      sim: [
        {
          type: "page",
          title: "Qurilma administratori",
          crumb: b.admin,
          appHeader: true,
          intro: "Ushbu administrator ilovasini faollashtirish AI-BEK ga quyidagi amallarni bajarishga ruxsat beradi:",
          bullets: ["Ekranni qulflash", "Ekran qulfi qanday va qachon yoqilishini boshqarish", "Ilovani ruxsatsiz o'chirishdan himoya"],
          rows: [{ label: "Ushbu qurilma administratorini faollashtirish", control: "button", target: true }],
        },
      ],
      ack: "Qurilma himoyasi yoqildi.",
    },
    {
      key: "battery",
      icon: "battery",
      title: "Batareya cheklovini o'chirish",
      why: "Telefon AI-Bek'ni fonda o'chirib qo'ymasligi uchun.",
      voice: brand === "xiaomi"
        ? "Xiaomi telefonlari fondagi ilovalarni tez o'chiradi. Avval oynada ruxsat ber, keyin ochilgan «Avtozapusk» sahifasida AI-BEK ni yoq va orqaga qayt."
        : "Telefon meni fonda o'chirib qo'ymasligi uchun batareya cheklovini olib tashlaymiz. Oynada «Ruxsat berish» ni bos.",
      steps: brand === "xiaomi"
        ? withReturn("android", ["«Ruxsat berish» ni bosing", "Oynada «Ruxsat berish» ni tanlang", "«Avtozapusk» sahifasida AI-BEK kalitini yoqing"])
        : ["«Ruxsat berish» ni bosing", "Tizim oynasida «Ruxsat berish» ni tanlang"],
      note: b.tip,
      cta: "Ruxsat berish",
      required: true,
      sim: [
        {
          type: "dialog",
          layout: "stack",
          icon: "battery",
          title: "Ilova fonda doimiy ishlashiga ruxsat berilsinmi?",
          body: `${APP} ga fonda doimiy ishlashga ruxsat berish batareya sarfini biroz oshirishi mumkin.`,
          buttons: [
            { label: "Ruxsat berish", ok: true, primary: true },
            { label: "Rad etish", ok: false },
          ],
        },
        ...(brand === "xiaomi"
          ? [{ type: "page", title: "Avtozapusk", crumb: "Xavfsizlik › Ruxsatlar › Avtozapusk", rows: [neighbours[1], aiRow("toggle"), neighbours[2]] }]
          : []),
      ],
      ack: "Batareya cheklovi olib tashlandi.",
    },
    {
      key: "location",
      icon: "location",
      title: "Joylashuv",
      why: "Faqat bog'langan ota-onang xaritada qayerdaligingni ko'radi. Ma'lumot sotilmaydi.",
      voice: "Endi joylashuv. Oynada «Ilova ishlatilayotganda» ni tanla.",
      disclosure: [
        "Nima yig'iladi: ushbu qurilmaning GPS joylashuvi",
        "Kim ko'radi: faqat bog'langan ota-ona",
        "Qanday to'xtatish: Profil › Ruxsatlar › Lokatsiya",
      ],
      cta: "Roziman, davom etish",
      required: false,
      sim: [androidWhileUsing("location", `${APP} ilovasiga qurilma joylashuvidan foydalanishga ruxsat berilsinmi?`)],
      retry: appSettings("location", "android"),
      retrySteps: retrySteps("location", "android"),
      ack: "Joylashuv ulandi.",
    },
    {
      // Android 11+: fon rejimidagi joylashuv faqat Sozlamalar orqali.
      key: "locationBg",
      icon: "location",
      title: "Joylashuv: fon rejimida",
      why: "Ilova yopiq bo'lganda ham ota-onang joylashuvni ko'rishi uchun. Android buni faqat Sozlamalarda beradi.",
      voice: "Oxirgi qadam. Android'da «Har doim ruxsat berish» faqat Sozlamalarda bor. Sahifa ochilgach, shu bandni tanla va orqaga qayt.",
      steps: withReturn("android", ["«Sozlamalarni ochish» ni bosing", "«Har doim ruxsat berish» ni tanlang"]),
      cta: "Sozlamalarni ochish",
      required: false,
      sim: [
        {
          type: "page",
          title: "Joylashuv ruxsati",
          crumb: `Ilovalar › ${APP} › Ruxsatlar › Joylashuv`,
          intro: "Bu ilova uchun joylashuvga kirish",
          rows: [
            { label: "Har doim ruxsat berish", control: "radio", target: true },
            { label: "Faqat ilova ishlatilayotganda", control: "radio", on: true },
            { label: "Har safar so'rash", control: "radio" },
            { label: "Ruxsat berilmasin", control: "radio" },
          ],
        },
      ],
      ack: "Joylashuv fon rejimida ham ishlaydi.",
    },
  ];
};

export const childPerms = (platform, brand) => (platform === "android" ? childAndroid(brand) : childIos());

// Mikrofon chat boshida so'raladi, shuning uchun bu yerda yo'q.
export const parentPerms = (platform) => [COMMON.notifications(platform)];

export const brandName = (brand) => (BRAND[brand] || BRAND.other).name;

// Sozlamalar sahifasiga olib boradigan ruxsat (qadamlar oldindan ochiq ko'rsatiladi).
export const opensSettings = (perm) => (perm.sim || []).some((s) => s.type === "page");
