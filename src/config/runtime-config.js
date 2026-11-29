// Env qiymatlari faqat shu fayl orqali o'qiladi.
// Tartib: window.__ENV__ (Docker/runtime) → import.meta.env (Vite build).
const runtime = (typeof window !== "undefined" && window.__ENV__) || {};
const pick = (key, fallback) => runtime[key] ?? import.meta.env[key] ?? fallback;

export const VITE_APP_NAME = pick("VITE_APP_NAME", "AI-Bek");
export const VITE_API_URL = pick("VITE_API_URL", "");
export const VITE_USE_MOCK = String(pick("VITE_USE_MOCK", "true")) === "true";
export const DEMO_OTP = "123456";
