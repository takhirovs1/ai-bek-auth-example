# AI-Bek — Kirish 2.0 (mockup)

Ota-ona va o'quvchi uchun butun ro'yxatdan o'tish oqimi **bitta ovozli chat** ko'rinishida — mijozga ko'rsatish uchun bosiladigan prototip.
Desktopda chapda tavsif va boshqaruv (ssenariy, iPhone/Android, brend, ovoz), o'ngda telefon mockup ichida ilova; telefonda `/app` to'liq ekranda ochiladi.
Stek va tuzilma `u_mind/docs/umind-ai-example` (U-Mind AI prototipi) bilan bir xil. Rasm, ikonka, shrift va ranglar AI-Bek mobil ilovasidan olingan (`public/aibek/`).

| Qayerda | Nima |
|---|---|
| `src/modules/Showcase` | Taqdimot sahifasi (`/`) |
| `src/modules/Onboard` | Welcome → ovozli chat → bosh sahifa (`/app`) |
| `src/modules/Onboard/data/flows.js` | Ota-ona va bola ssenariylari |
| `src/modules/Onboard/data/perms.js` | Ruxsatlar katalogi (iOS / Android, Samsung / Xiaomi) va tizim oynalari simulyatsiyasi |
| `src/store/onboard.store.js` | Chat "dvigateli": xabarlar, savollar, overlay, ovoz |
| `src/utils/tts.js` | Brauzer ovozi (speechSynthesis) |

`/app` parametrlari: `device=ios|android`, `brand=samsung|xiaomi|other`, `role=parent|child`, `user=new|existing`, `voice=on|off`.

## Ishga tushirish

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/ — Netlify uchun
```

Demo kirish: istalgan `+998` raqam, SMS kod avtomatik to'ladi. Mikrofon tugmasi ovozli javobni simulyatsiya qiladi.

`.env.example` ni `.env` ga nusxalang (ixtiyoriy). Env faqat `src/config/runtime-config.js` orqali o'qiladi.

## Netlify

`netlify.toml` tayyor: build `npm run build`, publish `dist`, SPA redirect.

```bash
npx netlify deploy --prod --dir=dist
```

## Arxitektura

`ARCHITECTURE.md` qoidalari bo'yicha: Vite + React 19, Chakra UI v3, MobX (persist), React Query, React Router 7, path alias'lar.

| Nima | Qayerda |
|---|---|
| Provayderlar (React Query, Chakra, Router) | `src/main.jsx` |
| Chakra tizimi (tokenlar, light/dark) | `src/components/ui/provider.jsx` |
| Marshrutlar (auth guard) | `src/router/index.jsx` |
| MobX store'lar | `src/store/*.store.js` |
| API servislar + React Query hook'lari | `src/api/services/*.service.js`, `src/api/queryClient.js` |
| Ekranlar | `src/modules/*` |
| Qobiqlar | `src/layouts/*` |
