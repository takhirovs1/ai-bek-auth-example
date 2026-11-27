import { ChakraProvider, createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";
import { useEffect } from "react";
import { observer } from "mobx-react-lite";
import appStore from "store/app.store";

const config = defineConfig({
  globalCss: {
    "html, body": {
      bg: "app.bg",
      color: "app.text",
      fontFamily: "body",
      WebkitFontSmoothing: "antialiased",
    },
  },
  theme: {
    tokens: {
      fonts: {
        // AI-Bek mobil ilovasidagi shrift (assets/fonts/inter)
        heading: { value: "'Inter', -apple-system, BlinkMacSystemFont, system-ui, sans-serif" },
        body: { value: "'Inter', -apple-system, BlinkMacSystemFont, system-ui, sans-serif" },
        mono: { value: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace" },
      },
      colors: {
        // AI-Bek brend — mobil ilovadagi ThemeColors.primaryColor (#4065F4)
        brand: {
          50: { value: "#F0F3FF" }, 100: { value: "#E9ECF9" }, 200: { value: "#C9D3FC" },
          300: { value: "#9DB0FA" }, 400: { value: "#6A86F7" }, 500: { value: "#4065F4" },
          600: { value: "#2F51DB" }, 700: { value: "#2440B4" }, 800: { value: "#1B318A" }, 900: { value: "#141C5C" },
        },
        mint: { 400: { value: "#5EE0FF" }, 500: { value: "#22C3F0" }, 600: { value: "#0EA5D4" } },
      },
      easings: {
        dolly: { value: "cubic-bezier(0.22, 1, 0.36, 1)" },
        crane: { value: "cubic-bezier(0.16, 1, 0.3, 1)" },
      },
      durations: { cut: { value: "120ms" }, quick: { value: "240ms" }, shot: { value: "600ms" } },
    },
    semanticTokens: {
      colors: {
        app: {
          // Apple HIG tizim ranglari (iOS 26): label / secondaryLabel / systemGroupedBackground / fill
          bg: { value: { base: "#FFFFFF", _dark: "#000000" } },
          surface: { value: { base: "#FFFFFF", _dark: "#1C1C1E" } },
          surface2: { value: { base: "#F2F2F7", _dark: "#1C1C1E" } },
          surface3: { value: { base: "#E5E5EA", _dark: "#2C2C2E" } },
          text: { value: { base: "#000000", _dark: "#FFFFFF" } },
          muted: { value: { base: "#8A8A8E", _dark: "#98989F" } },
          subtle: { value: { base: "#C4C4C7", _dark: "#5A5A5F" } },
          border: { value: { base: "rgba(60,60,67,0.18)", _dark: "rgba(84,84,88,0.55)" } },
          separator: { value: { base: "rgba(60,60,67,0.29)", _dark: "rgba(84,84,88,0.65)" } },
          grouped: { value: { base: "#F2F2F7", _dark: "#000000" } },
          card: { value: { base: "#FFFFFF", _dark: "#1C1C1E" } },
          segThumb: { value: { base: "#FFFFFF", _dark: "#636366" } },
          fill: { value: { base: "rgba(120,120,128,0.16)", _dark: "rgba(120,120,128,0.36)" } },
          accent: { value: { base: "#000000", _dark: "#FFFFFF" } },
          accentSoft: { value: { base: "#F2F2F7", _dark: "rgba(255,255,255,0.1)" } },
          link: { value: { base: "#007AFF", _dark: "#0A84FF" } },
          danger: { value: { base: "#FF3B30", _dark: "#FF453A" } },
          success: { value: { base: "#34C759", _dark: "#30D158" } },
          warning: { value: { base: "#FF9500", _dark: "#FF9F0A" } },
          code: { value: { base: "#0E0E12", _dark: "#0A0A0D" } },
          glass: { value: { base: "rgba(255,255,255,0.58)", _dark: "rgba(40,40,48,0.42)" } },
          glassStrong: { value: { base: "rgba(255,255,255,0.8)", _dark: "rgba(30,30,36,0.72)" } },
          glassBorder: { value: { base: "rgba(255,255,255,0.85)", _dark: "rgba(255,255,255,0.13)" } },
          invert: { value: { base: "#000000", _dark: "#FFFFFF" } },
          invertText: { value: { base: "#FFFFFF", _dark: "#000000" } },
          // AI-Bek mobil ilova tokenlari (core/theme/theme_colors.dart)
          primary: { value: { base: "#4065F4", _dark: "#5B7BFF" } },
          primarySoft: { value: { base: "#E9ECF9", _dark: "rgba(64,101,244,0.18)" } },
          primaryGhost: { value: { base: "#F0F3FF", _dark: "rgba(64,101,244,0.10)" } },
          onPrimary: { value: { base: "#FFFFFF", _dark: "#FFFFFF" } },
          scaffold: { value: { base: "#F2F4F8", _dark: "#171818" } },
          bubble: { value: { base: "#FFFFFF", _dark: "#232425" } },
          stroke: { value: { base: "#EAECF0", _dark: "#2E3032" } },
          hint: { value: { base: "#667085", _dark: "#98A2B3" } },
          ok: { value: { base: "#17B26A", _dark: "#47CD89" } },
          okSoft: { value: { base: "#ECFDF3", _dark: "rgba(23,178,106,0.16)" } },
          warn: { value: { base: "#F79009", _dark: "#F79009" } },
          gold: { value: { base: "#FFCE1B", _dark: "#FFCE1B" } },
          // Simulyatsiya qilingan tizim oynalari (iOS / Android)
          sysSheet: { value: { base: "rgba(242,242,247,0.92)", _dark: "rgba(44,44,46,0.92)" } },
          sysScrim: { value: { base: "rgba(0,0,0,0.36)", _dark: "rgba(0,0,0,0.55)" } },
          sysIosBlue: { value: { base: "#007AFF", _dark: "#0A84FF" } },
          sysAndroid: { value: { base: "#EEF0FA", _dark: "#2A2C33" } },
          sysAndroidAccent: { value: { base: "#3D5AFE", _dark: "#AAB8FF" } },
        },
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);

const ThemeSync = observer(() => {
  const theme = appStore.theme;
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && mq.matches);
      document.documentElement.classList.toggle("dark", dark);
      document.documentElement.style.colorScheme = dark ? "dark" : "light";
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);
  return null;
});

export function Provider({ children }) {
  return (
    <ChakraProvider value={system}>
      <ThemeSync />
      {children}
    </ChakraProvider>
  );
}
