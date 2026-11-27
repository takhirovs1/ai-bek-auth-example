// Brauzer ovozi (speechSynthesis). Real ilovada — AI-Bek neyron TTS ovozi.
// O'zbek ovozi bo'lmasa turk → qozoq → rus ovozi tanlanadi (o'zbek lotin matnini eng yaqin o'qiydi).
let VOICES = [];
const load = () => {
  try {
    VOICES = window.speechSynthesis?.getVoices() || [];
  } catch {
    VOICES = [];
  }
};
if (typeof window !== "undefined" && window.speechSynthesis) {
  load();
  window.speechSynthesis.addEventListener?.("voiceschanged", load);
}

const pickVoice = () => {
  if (!VOICES.length) load();
  for (const lang of ["uz", "tr", "kk", "ru"]) {
    const list = VOICES.filter((v) => v.lang?.toLowerCase().startsWith(lang));
    if (list.length) return list.find((v) => /yelda|female|ayol|milena/i.test(v.name)) || list[0];
  }
  return null;
};

// Emoji va belgilarni olib tashlaymiz — ovoz ularni o'qimasin.
const clean = (text) =>
  text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "")
    .replace(/[«»"*•]/g, "")
    .replace(/\s+/g, " ")
    .trim();

// Gapiradi; tugaganda (yoki to'xtatilganda/xatoda) resolve bo'ladi.
export const speak = (text) =>
  new Promise((resolve) => {
    const ss = typeof window !== "undefined" ? window.speechSynthesis : null;
    const said = clean(text);
    if (!ss || !said) return resolve();
    try {
      const u = new SpeechSynthesisUtterance(said);
      const v = pickVoice();
      if (v) {
        u.voice = v;
        u.lang = v.lang;
      } else u.lang = "tr-TR";
      u.rate = 1.04;
      u.pitch = 1.12;
      u.onend = () => resolve();
      u.onerror = () => resolve();
      ss.cancel();
      ss.speak(u);
    } catch {
      resolve();
    }
  });

export const stopSpeaking = () => {
  try {
    window.speechSynthesis?.cancel();
  } catch {
    /* brauzer qo'llamaydi */
  }
};
