# AI-Bek web — architecture

Same stack and layout as the U-Mind AI web prototype (`u_mind/docs/umind-ai-example`).

## Stack

| Concern | Choice |
|---|---|
| Build | Vite 7, `@vitejs/plugin-react-swc`, plain JS/JSX |
| UI | React 19, Chakra UI v3 (`createSystem` + semantic tokens) |
| Motion | framer-motion (`motion.create(Box)`), only `transform`/`opacity` |
| Client state | MobX + `mobx-react-lite` (`observer`) + `mobx-persist-store` |
| Server state | TanStack React Query 5 (one `queryClient` in `api/queryClient.js`) |
| Routing | `react-router` 7 (`BrowserRouter` + `<Routes>`) |
| Icons | `react-icons` |
| Styles | Chakra style props first; `scss/main.scss` only for reset, CSS vars, keyframes, `.glass*` utilities |
| Deploy | Netlify (`netlify.toml`, SPA redirect) |

## Folders (`src/`)

```
api/          queryClient.js, services/<name>.service.js (service object + useXxxQuery/useXxxMutation hooks)
components/   reusable UI; one folder per component with index.jsx; components/ui/provider.jsx = Chakra system
config/       runtime-config.js — the ONLY place that reads env
hooks/        generic React hooks (useXxx.js)
layouts/      route shells rendering <Outlet /> (AppLayout, AuthLayout, MainLayout)
modules/      screens, one folder per screen/feature (modules/Auth/Login/index.jsx)
router/       index.jsx — all routes, auth guard via authStore.isAuthorized
scss/         main.scss
store/        <name>.store.js — MobX class singletons (export default new XStore())
utils/        pure helpers
```

## Rules

1. **Imports use path aliases** (`api/…`, `components/…`, `config/…`, `hooks/…`, `layouts/…`, `modules/…`, `router`, `store/…`, `utils/…`, `scss/…`) — defined in both `vite.config.js` and `jsconfig.json`. Keep them in sync. No deep `../../` across top-level folders.
2. **Env only via `config/runtime-config.js`** (`window.__ENV__` → `import.meta.env` → fallback). Never read `import.meta.env` elsewhere. New key → add to `.env.example` with an empty value.
3. **Server data goes through React Query.** Each service exposes plain async functions plus hooks (`useSendOtpMutation(o)` = `useMutation({ mutationFn, ...o })`). No `useEffect + fetch` in screens.
4. **Global client state lives in MobX stores.** `makeAutoObservable(this)` + `makePersistable` with a `name: "AIBek.<Store>"` and an explicit `properties` whitelist; transient UI state is not persisted. Components that read stores are wrapped in `observer`.
5. **Colors come from Chakra semantic tokens** (`app.bg`, `app.text`, `app.muted`, `app.fill`, `app.danger`, …) defined in `provider.jsx` with `base`/`_dark` values. Add a token there instead of hardcoding a color in a screen. Dark mode is the `dark` class on `<html>`, driven by `appStore.theme`.
6. **Screens** are `modules/<Name>/index.jsx` default exports; sub-components go in `modules/<Name>/components/`. Shared UI goes to `components/`.
7. **Motion**: animate only `transform`/`opacity`; respect `prefers-reduced-motion` (handled globally in `main.scss`).
8. **Errors**: route content is wrapped in `components/ErrorBoundary` by `AppLayout`; mutations surface `error.message` in the UI.
9. User-facing copy is Uzbek (Latin) by default.
10. Never commit `.env`, `dist/`, `build/`, `.netlify/`.
