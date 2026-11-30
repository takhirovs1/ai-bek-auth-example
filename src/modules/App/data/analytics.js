import learn from "store/learn.store";
import { BOOKS, stepsOf } from "./course";

// Fanlar bo'yicha tahlil: test va uy vazifasi natijalari (har dars uchun 2 ta: test + uy vazifasi).
export const subjectScore = (book) => {
  const steps = stepsOf(book);
  const ok = steps.reduce((a, s) => a + (learn.tests[s.id] ? 1 : 0) + (learn.hw[s.id]?.ok ? 1 : 0), 0);
  return ok / (steps.length * 2);
};

export const overallScore = () => BOOKS.reduce((a, b) => a + subjectScore(b), 0) / BOOKS.length;

export const scoreLabel = (v) => (v >= 0.8 ? "A'lo" : v >= 0.5 ? "Yaxshi" : v > 0 ? "Yaxshilash kerak" : "Boshlanmagan");

// Dars bo'yicha batafsil: test natijasi va uy vazifasi urinishlari.
export const lessonStats = (step) => {
  const t = learn.tests[step.id];
  const h = learn.hw[step.id];
  return {
    test: t ? { correct: t.correct, total: t.total, mistakes: t.mistakes } : null,
    hw: h ? { ok: !!h.ok, firstTry: !!h.firstTry, ai: !!h.ai, attempts: h.attempts } : null,
  };
};
