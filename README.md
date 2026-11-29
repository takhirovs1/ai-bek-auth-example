# AI-Bek Redesign (mockup)

Bolalar uchun darslik-birinchi ilova (React 19 + Vite + Chakra v3 + MobX). Rang va ikonkalar AI-Bek mobil ilovasidan (`ThemeColors`, `assets/icons`).

- Splash → ism va sinf → darrov mehmon rejimi. Rol, til, maktab so'ralmaydi.
- Faqat bitta native ruxsat oynasi (bildirishnoma); mikrofon — AI'da birinchi bosilganda.
- Darslik → darsliklar ro'yxati → o'quv yo'li → dars: kitobdan ko'rish (darslik sahifasi), test, uy vazifasi.
- Mehmon: har darslikdan 1 ta bepul dars (jami 3) va AI-Bek'ga 3 ta savol, keyin kirish.
- Kirish Telegram kabi: telefon → SMS kod. Progress saqlanadi.
- iOS 26 Liquid Glass tab bar: Darslik · Vazifalar · Reyting · Profil + alohida AI-Bek tugmasi (to'liq ekran). Reyting ochilganda maktab so'raladi.

| Qayerda | Nima |
|---|---|
| `src/modules/App` | Ilova: tablar, ekranlar, dars sessiyasi, kirish, sheet'lar |
| `src/modules/App/data/course.js` | Darsliklar, qadamlar, savollar, reyting, AI javoblari |
| `src/components/*` | Yagona komponentlar: Screen (qotib turuvchi nav bar), Button, List, Sheet, Icon, Progress, SystemDialog |
| `src/store/learn.store.js` | Mehmon chegaralari, XP / tanga / streak, navigatsiya |
| `src/store/device.store.js` | Platforma va native ruxsat oynasi |
| `src/components/ui/provider.jsx` | `ab.*` tokenlari — AI-Bek ThemeColors (light / dark) |

`/` — taqdimot (telefon mockup), `/app` — ilova. `/app?device=android` — Android ko'rinishi.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```
