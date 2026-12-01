import { Box } from "@chakra-ui/react";
import { AnimatePresence, motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import { useEffect } from "react";
import SystemDialog from "components/SystemDialog";
import device from "store/device.store";
import family from "store/family.store";
import learn from "store/learn.store";
import Auth from "./components/Auth";
import { AppLockScreen, ChildFamilyBridge, ParentLinkScreen, RoleCurtain } from "./components/Family";
import Session from "./components/Session";
import { LoginSheet, SchoolSheet } from "./components/Sheets";
import TabBar from "./components/TabBar";
import Ai from "./screens/Ai";
import Book from "./screens/Book";
import { Onboarding, Splash } from "./screens/Onboarding";
import Home from "./screens/Home";
import Lesson from "./screens/Lesson";
import Profile from "./screens/Profile";
import Rating from "./screens/Rating";
import { AboutScreen, DocScreen, FaqScreen, MarketScreen, MyDataScreen, NotificationScreen, NotificationsScreen, PermissionsScreen } from "./screens/Pages";
import { ChatSettingsScreen, LanguageScreen, SettingsHomeScreen, ThemeScreen } from "./screens/Settings";
import { AchievementsScreen, AnalysisScreen, BekCoinScreen, PaymentScreen, StreakSheet, SubjectScreen, SubscriptionScreen } from "./screens/More";
import Tasks from "./screens/Tasks";
import ParentApp from "./parent/ParentApp";

const MotionBox = motion.create(Box);
const TABS = { home: Home, tasks: Tasks, rating: Rating, profile: Profile };
// Push qilinadigan sahifalar (iOS navigation stack): istalgan tabdan ochiladi.
const PAGES = {
  settings: SettingsHomeScreen, language: LanguageScreen, theme: ThemeScreen, chatsettings: ChatSettingsScreen, mydata: MyDataScreen, permissions: PermissionsScreen,
  faq: FaqScreen, doc: DocScreen, notifications: NotificationsScreen, notification: NotificationScreen, market: MarketScreen, about: AboutScreen,
  family: ParentLinkScreen, applock: AppLockScreen,
  achievements: AchievementsScreen, bekcoin: BekCoinScreen, analysis: AnalysisScreen, subject: SubjectScreen, subscription: SubscriptionScreen, payment: PaymentScreen,
};

// Ilova ochilganda — faqat bitta native oyna (bildirishnoma), oldidan tushuntirish ekranisiz.
const askNotificationsOnce = async () => {
  if (learn.notifAsked) return;
  learn.setFlag("notifAsked", true);
  learn.setFlag("notifOn", await device.askPermission("notifications"));
};

// Bola ilovasi: splash → ism va sinf → mehmon rejimida "Darslik". Rol / til / maktab so'ralmaydi.
const App = observer(() => {
  // Bitta native oyna — onboarding tugab, ilova ochilgandan keyin.
  useEffect(() => {
    if (learn.stage !== "app" || family.isParent) return undefined;
    const t = setTimeout(askNotificationsOnce, 900);
    return () => clearTimeout(t);
  }, [learn.stage, family.role]);

  // Bitta ilova, ikki rol: ota-ona rejimi o'z tablari bilan.
  if (family.isParent) {
    return (
      <Box position="absolute" inset="0" overflow="hidden" bg="ab.bg">
        <ParentApp />
        <SystemDialog />
        <RoleCurtain />
      </Box>
    );
  }

  if (learn.stage !== "app") {
    return (
      <Box position="absolute" inset="0" overflow="hidden" bg="ab.bg">
        <AnimatePresence mode="wait">
          <MotionBox key={learn.stage} position="absolute" inset="0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            {learn.stage === "splash" ? <Splash /> : <Onboarding />}
          </MotionBox>
        </AnimatePresence>
        <RoleCurtain />
      </Box>
    );
  }

  const Tab = TABS[learn.tab] || Home;
  const pushed = learn.tab === "home" && learn.bookId;

  return (
    <Box position="absolute" inset="0" overflow="hidden" bg="ab.bg" color="ab.text">
      <Tab />
      {/* iOS push: darslik ichi o'ngdan kiradi, tab bar joyida qoladi */}
      <AnimatePresence>
        {pushed && (
          <MotionBox key={learn.bookId} position="absolute" inset="0" zIndex={10} boxShadow="-8px 0 24px rgba(0,0,0,0.08)"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 38, stiffness: 380 }}>
            <Book />
          </MotionBox>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {learn.stack.map((p, i) => {
          const Page = PAGES[p.id];
          return (
            <MotionBox key={p.key} position="absolute" inset="0" zIndex={11 + i} boxShadow="-8px 0 24px rgba(0,0,0,0.08)"
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 38, stiffness: 380 }}>
              <Page params={p.params} />
            </MotionBox>
          );
        })}
      </AnimatePresence>
      <TabBar />
      {/* Dars qadami — to'liq ekran (kitob, test, uy vazifasi), tab bar yopiladi */}
      <AnimatePresence>
        {learn.lessonId && (
          <MotionBox key={learn.lessonId} position="absolute" inset="0" zIndex={120} boxShadow="-8px 0 24px rgba(0,0,0,0.08)"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 38, stiffness: 380 }}>
            <Lesson />
          </MotionBox>
        )}
      </AnimatePresence>
      {/* AI-Bek — to'liq ekran (tab bar yopiladi) */}
      <AnimatePresence>
        {learn.aiOpen && (
          <MotionBox key="ai" position="absolute" inset="0" zIndex={260}
            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 36, stiffness: 340 }}>
            <Ai />
          </MotionBox>
        )}
      </AnimatePresence>
      <SchoolSheet />
      <StreakSheet />
      <LoginSheet />
      <AnimatePresence>
        {learn.session && <Session key={learn.session.key} session={learn.session} />}
        {learn.auth && <Auth key="auth" />}
      </AnimatePresence>
      <SystemDialog />
      <ChildFamilyBridge />
      <RoleCurtain />
    </Box>
  );
});

export default App;
