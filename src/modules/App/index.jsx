import { Box } from "@chakra-ui/react";
import { AnimatePresence, motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import { useEffect } from "react";
import SystemDialog from "components/SystemDialog";
import device from "store/device.store";
import learn from "store/learn.store";
import Auth from "./components/Auth";
import Session from "./components/Session";
import { LoginSheet, SchoolSheet } from "./components/Sheets";
import TabBar from "./components/TabBar";
import Ai from "./screens/Ai";
import Book from "./screens/Book";
import { Onboarding, Splash } from "./screens/Onboarding";
import Home from "./screens/Home";
import Profile from "./screens/Profile";
import Rating from "./screens/Rating";
import Tasks from "./screens/Tasks";

const MotionBox = motion.create(Box);
const TABS = { home: Home, tasks: Tasks, rating: Rating, profile: Profile };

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
    if (learn.stage !== "app") return undefined;
    const t = setTimeout(askNotificationsOnce, 900);
    return () => clearTimeout(t);
  }, [learn.stage]);

  if (learn.stage !== "app") {
    return (
      <Box position="absolute" inset="0" overflow="hidden" bg="ab.bg">
        <AnimatePresence mode="wait">
          <MotionBox key={learn.stage} position="absolute" inset="0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            {learn.stage === "splash" ? <Splash /> : <Onboarding />}
          </MotionBox>
        </AnimatePresence>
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
      <TabBar />
      {/* AI-Bek — to'liq ekran (tab bar yopiladi) */}
      <AnimatePresence>
        {learn.aiOpen && (
          <MotionBox key="ai" position="absolute" inset="0" zIndex={150}
            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 36, stiffness: 340 }}>
            <Ai />
          </MotionBox>
        )}
      </AnimatePresence>
      <SchoolSheet />
      <LoginSheet />
      <AnimatePresence>
        {learn.session && <Session key={learn.session.key} session={learn.session} />}
        {learn.auth && <Auth key="auth" />}
      </AnimatePresence>
      <SystemDialog />
    </Box>
  );
});

export default App;
