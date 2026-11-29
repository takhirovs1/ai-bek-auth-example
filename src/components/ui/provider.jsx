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
          bg: { value: { base: "#FFFFFF", _dark: "#0B1026" } },
          surface: { value: { base: "#FFFFFF", _dark: "#161D3D" } },
          surface2: { value: { base: "#F2F2F7", _dark: "#212A52" } },
          surface3: { value: { base: "#E5E5EA", _dark: "#2C2C2E" } },
          text: { value: { base: "#000000", _dark: "#F4F6FF" } },
          muted: { value: { base: "#8A8A8E", _dark: "#98989F" } },
          subtle: { value: { base: "#C4C4C7", _dark: "#5A5A5F" } },
          border: { value: { base: "rgba(60,60,67,0.18)", _dark: "rgba(84,84,88,0.55)" } },
          separator: { value: { base: "rgba(60,60,67,0.29)", _dark: "rgba(140,160,230,0.18)" } },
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
          primarySoft: { value: { base: "#E9ECF9", _dark: "rgba(91,123,255,0.20)" } },
          primaryGhost: { value: { base: "#F0F3FF", _dark: "rgba(64,101,244,0.10)" } },
          onPrimary: { value: { base: "#FFFFFF", _dark: "#FFFFFF" } },
          scaffold: { value: { base: "#F2F4F8", _dark: "#171818" } },
          bubble: { value: { base: "#FFFFFF", _dark: "#232425" } },
          stroke: { value: { base: "#EAECF0", _dark: "#27305A" } },
          hint: { value: { base: "#667085", _dark: "#98A2B3" } },
          ok: { value: { base: "#17B26A", _dark: "#47CD89" } },
          okSoft: { value: { base: "#ECFDF3", _dark: "rgba(23,178,106,0.16)" } },
          warn: { value: { base: "#F79009", _dark: "#F79009" } },
          gold: { value: { base: "#FFCE1B", _dark: "#FFCE1B" } },
          // Simulyatsiya qilingan tizim oynalari (iOS / Android)
          sysSheet: { value: { base: "rgba(242,242,247,0.92)", _dark: "rgba(44,44,46,0.92)" } },
          sysScrim: { value: { base: "rgba(0,0,0,0.36)", _dark: "rgba(0,0,0,0.55)" } },
          sysIosBlue: { value: { base: "#007AFF", _dark: "#0A84FF" } },
          sysAndroid: { value: { base: "#EEF0FA", _dark: "#1E2548" } },
          sysAndroidAccent: { value: { base: "#3D5AFE", _dark: "#AAB8FF" } },
        },
        // AI-Bek mobil ilovasi ranglari (lib/src/core/theme/theme_colors.dart: ThemeColors.light / .dark).
        ab: {
          primary: { value: { base: "#4065F4", _dark: "#4065F4" } },
          primaryPressed: { value: { base: "#2F51DB", _dark: "#5B7BFF" } },
          primarySoft: { value: { base: "#E9ECF9", _dark: "rgba(91,123,255,0.20)" } }, // softBlue
          primaryTint: { value: { base: "rgba(64,101,244,0.12)", _dark: "rgba(91,123,255,0.26)" } }, // statusInfoFill
          onPrimary: { value: "#FFFFFF" },
          bg: { value: { base: "#F2F4F8", _dark: "#0B1026" } }, // scaffoldBackground
          surface: { value: { base: "#FFFFFF", _dark: "#161D3D" } },
          surface2: { value: { base: "#EEF0F5", _dark: "#212A52" } }, // surfaceSecondary
          row: { value: { base: "#F4F5F8", _dark: "#1A2246" } }, // ratingRowFill
          text: { value: { base: "#101828", _dark: "#F4F6FF" } },
          text2: { value: { base: "#475467", _dark: "#A9B3DA" } }, // gray600
          text3: { value: { base: "#98A2B3", _dark: "#6E79A8" } }, // gray400
          stroke: { value: { base: "#EAECF0", _dark: "#27305A" } }, // gray200
          stroke2: { value: { base: "#D0D5DD", _dark: "#36406E" } }, // gray300
          separator: { value: { base: "rgba(60,60,67,0.18)", _dark: "rgba(140,160,230,0.18)" } },
          success: { value: { base: "#17B26A", _dark: "#47CD89" } },
          successSoft: { value: { base: "#ECFDF3", _dark: "rgba(71,205,137,0.16)" } },
          successText: { value: { base: "#067647", _dark: "#47CD89" } },
          error: { value: { base: "#F04438", _dark: "#F97066" } },
          errorSoft: { value: { base: "#FEF3F2", _dark: "rgba(249,112,102,0.16)" } },
          errorText: { value: { base: "#B42318", _dark: "#F97066" } },
          warning: { value: { base: "#F79009", _dark: "#FDB022" } },
          warningSoft: { value: { base: "#FFFAEB", _dark: "rgba(253,176,34,0.16)" } },
          warningText: { value: { base: "#B54708", _dark: "#F5B544" } },
          gold: { value: "#FFCE1B" }, // mustardYellow
          goldMedal: { value: "#FFB800" },
          silver: { value: "#B2B2B2" },
          bronze: { value: "#AB8F62" },
          onGold: { value: "#4A2C00" },
          purple: { value: "#7A5AF8" }, // voicePurple
          purpleSoft: { value: { base: "#F4F3FF", _dark: "rgba(155,138,251,0.18)" } },
          purpleText: { value: { base: "#5925DC", _dark: "#9B8AFB" } },
          lavender: { value: { base: "#D3D3FF", _dark: "#1E2858" } }, // brandGradientStart
          streakEnd: { value: "#6F8DFF" },
          road: { value: "#2671DD" }, // lessonRoadGradientBlue
          mint: { value: "#ADEBB3" },
          wash: { value: { base: "#E3E8FF", _dark: "#18214F" } }, // lavender → fon gradienti (brandGradientStart ga yaqin)
          avatarBoy: { value: { base: "#D4E4FF", _dark: "#2A3870" } },
          avatarGirl: { value: { base: "#FFD4E4", _dark: "#5A2A4A" } },
          skyBg: { value: { base: "#F0F9FF", _dark: "rgba(91,123,255,0.14)" } }, // blueLight50
          tabBar: { value: { base: "rgba(250,250,252,0.92)", _dark: "rgba(22,29,61,0.78)" } }, // iOS UITabBar material
          navBar: { value: { base: "rgba(242,244,248,0.88)", _dark: "rgba(11,16,38,0.74)" } },
          tabInactive: { value: { base: "#8E8E93", _dark: "#8A93BD" } }, // iOS systemGray
          scrim: { value: { base: "rgba(0,0,0,0.36)", _dark: "rgba(3,6,20,0.62)" } },
          sysDialog: { value: { base: "rgba(242,242,247,0.96)", _dark: "rgba(30,37,72,0.96)" } },
          sysBlue: { value: { base: "#007AFF", _dark: "#0A84FF" } },
          sysAndroid: { value: { base: "#EEF0FA", _dark: "#1E2548" } },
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
