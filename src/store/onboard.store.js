import { configure, makeAutoObservable } from "mobx";
import { sleep, uid } from "utils";
import { speak, stopSpeaking } from "utils/tts";

// Chat-ssenariy async funksiya: har bosqichda await qilinadi, shuning uchun MobX qat'iy rejimi o'chiq.
configure({ enforceActions: "never" });

class Cancelled extends Error {}

const readQuery = () => {
  const q = new URLSearchParams(window.location.search);
  return {
    platform: q.get("device") === "android" ? "android" : "ios",
    brand: ["samsung", "xiaomi", "other"].includes(q.get("brand")) ? q.get("brand") : "samsung",
    existing: q.get("user") === "existing",
    autoRole: ["parent", "child"].includes(q.get("role")) ? q.get("role") : null,
    muted: q.get("voice") === "off",
  };
};

// Ovozli chat-onboarding "dvigateli": xabarlar, joriy kiritish turi, tizim oynalari (overlay) va ovoz holati.
class OnboardStore {
  stage = "welcome"; // welcome | chat | home
  messages = [];
  input = null; // joriy savol: { type: 'choices' | 'phone' | 'otp' | 'text' | 'pin' | 'action' | 'school', ... }
  overlay = null; // tizim oynasi / sozlamalar / skaner simulyatsiyasi
  speaking = false;
  listening = false;
  muted = false;
  micAllowed = false; // chat boshida so'raladi; berilmasa ovozli javob tugmalari ko'rinmaydi
  progress = null; // { label, done, total }
  data = {};

  platform = "ios";
  brand = "samsung";
  existing = false;
  autoRole = null;
  language = "uz";

  runId = 0;
  _answer = null;
  _overlayDone = null;
  _skipSpeech = null;

  constructor() {
    makeAutoObservable(this, { _answer: false, _overlayDone: false, _skipSpeech: false });
    Object.assign(this, readQuery());
  }

  get isAndroid() {
    return this.platform === "android";
  }

  // ---------- Hayot sikli ----------
  start(flow) {
    this.runId += 1;
    this.messages = [];
    this.input = null;
    this.overlay = null;
    this.progress = null;
    this.data = {};
    this.micAllowed = false;
    this.stage = "chat";
    const ctx = this.ctx(this.runId);
    flow(ctx).catch((e) => {
      if (!(e instanceof Cancelled)) console.error(e); // eslint-disable-line no-console
    });
  }

  reset() {
    this.runId += 1;
    stopSpeaking();
    this.speaking = false;
    this.listening = false;
    this.stage = "welcome";
    this.messages = [];
    this.input = null;
    this.overlay = null;
    this.progress = null;
  }

  finish() {
    stopSpeaking();
    this.speaking = false;
    this.stage = "home";
  }

  setLanguage(l) {
    this.language = l;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) this.skipSpeech();
  }

  skipSpeech() {
    stopSpeaking();
    this._skipSpeech?.();
  }

  // ---------- UI → ssenariy ----------
  answer(value, label) {
    if (!this.input) return;
    if (label) this.messages.push({ id: uid("m"), from: "user", text: label });
    this.input = null;
    const done = this._answer;
    this._answer = null;
    done?.(value);
  }

  // Ovozli javob simulyatsiyasi: "tinglash" animatsiyasi, so'ng savolning tayyor ovozli javobi.
  async listen() {
    const spec = this.input;
    if (!spec?.voice || this.listening || !this.micAllowed) return;
    this.skipSpeech();
    this.listening = true;
    await sleep(1700);
    this.listening = false;
    if (this.input !== spec) return;
    this.answer(spec.voice.value, spec.voice.label);
  }

  closeOverlay(result) {
    const done = this._overlayDone;
    this._overlayDone = null;
    this.overlay = null;
    done?.(result);
  }

  // ---------- Ssenariy yordamchilari ----------
  ctx(id) {
    const check = () => {
      if (id !== this.runId) throw new Cancelled();
    };
    const self = this;

    return {
      get platform() { return self.platform; },
      get brand() { return self.brand; },
      get existing() { return self.existing; },
      get autoRole() { return self.autoRole; },
      data: this.data,
      check,
      wait: async (ms) => {
        await sleep(ms);
        check();
      },

      // AI xabari: matn so'zma-so'z chiqadi, bir vaqtda ovoz bilan o'qiladi.
      say: async (text, extra = {}) => {
        check();
        self.messages.push({ id: uid("m"), from: "ai", text: "", full: text, done: false, ...extra });
        const msg = self.messages[self.messages.length - 1];
        const voiced = !self.muted;
        let skipped = false;
        const skip = new Promise((r) => {
          self._skipSpeech = () => {
            skipped = true;
            r();
          };
        });
        self.speaking = voiced;
        const words = text.split(/(\s+)/);
        const perWord = voiced ? 70 : 32;
        const streaming = (async () => {
          for (const w of words) {
            if (skipped) break;
            await sleep(w.trim() ? perWord : 0);
            check();
            msg.text += w;
          }
          msg.text = text;
          msg.done = true;
        })();
        if (voiced) {
          const cap = sleep(Math.max(2500, text.length * 85));
          await Promise.race([Promise.all([speak(text), streaming]), skip, cap]);
        }
        await streaming;
        self._skipSpeech = null;
        self.speaking = false;
        check();
        await sleep(voiced ? 260 : 380);
        check();
      },

      user: (text) => {
        check();
        self.messages.push({ id: uid("m"), from: "user", text });
      },

      card: (card) => {
        check();
        const mid = uid("c");
        self.messages.push({ id: mid, from: "card", ...card });
        return mid;
      },

      updateCard: (mid, patch) => {
        const m = self.messages.find((x) => x.id === mid);
        if (m) Object.assign(m, patch);
      },

      ask: async (spec) => {
        check();
        const value = await new Promise((resolve) => {
          self._answer = resolve;
          self.input = { id: uid("q"), ...spec };
        });
        check();
        return value;
      },

      overlay: async (spec) => {
        check();
        const result = await new Promise((resolve) => {
          self._overlayDone = resolve;
          self.overlay = { id: uid("o"), ...spec };
        });
        check();
        return result;
      },

      setMic: (on) => {
        self.micAllowed = !!on;
      },

      setProgress: (p) => {
        self.progress = p;
      },

      typing: async (ms = 700) => {
        check();
        self.messages.push({ id: uid("t"), from: "typing" });
        await sleep(ms);
        self.messages = self.messages.filter((m) => m.from !== "typing");
        check();
      },
    };
  }
}

export default new OnboardStore();
