import { Box } from "@chakra-ui/react";
import { AnimatePresence, motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import family from "store/family.store";
import learn from "store/learn.store";
import { GlassTabBar } from "../components/TabBar";
import { AboutScreen, FaqScreen, PermissionsScreen } from "../screens/Pages";
import { PaymentScreen } from "../screens/More";
import { ChatSettingsScreen, LanguageScreen, SettingsHomeScreen, ThemeScreen } from "../screens/Settings";
import ParentAi from "./Ai";
import { ParentBookScreen, ParentBooks, ParentPageScreen, ParentSubjectScreen } from "./Books";
import ParentHome from "./Home";
import ParentMap from "./Map";
import { AppsScreen, ChildEditScreen, ChildrenScreen, ParentDataScreen, ParentNotifsScreen, ParentPasswordScreen, ParentProfile, ParentSubScreen } from "./Profile";

const MotionBox = motion.create(Box);
const TABS = { home: ParentHome, books: ParentBooks, map: ParentMap, profile: ParentProfile };
const PAGES = {
  pbook: ParentBookScreen, ppage: ParentPageScreen, psubject: ParentSubjectScreen, children: ChildrenScreen, childedit: ChildEditScreen, apps: AppsScreen,
  ppassword: ParentPasswordScreen, pmydata: ParentDataScreen, pnotifs: ParentNotifsScreen, psub: ParentSubScreen, payment: PaymentScreen,
  settings: SettingsHomeScreen, language: LanguageScreen, theme: ThemeScreen, chatsettings: ChatSettingsScreen, about: AboutScreen, faq: FaqScreen, permissions: PermissionsScreen,
};

// Ota-ona rejimi: Asosiy · Darslik · AI-Bek · Kuzatuv · Profil. Navigatsiya steki bola rejimi bilan umumiy (learn.stack).
const ParentApp = observer(() => {
  const Tab = TABS[family.tab] || ParentHome;
  return (
    <Box position="absolute" inset="0" overflow="hidden" bg="ab.bg" color="ab.text">
      <Tab />
      <AnimatePresence>
        {learn.stack.map((p, i) => {
          const Page = PAGES[p.id];
          if (!Page) return null;
          return (
            <MotionBox key={p.key} position="absolute" inset="0" zIndex={11 + i} boxShadow="-8px 0 24px rgba(0,0,0,0.08)"
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 38, stiffness: 380 }}>
              <Page params={p.params} />
            </MotionBox>
          );
        })}
      </AnimatePresence>
      <GlassTabBar active={family.tab} items={[
        { id: "home", label: "Asosiy", icon: "home", onClick: () => family.setTab("home") },
        { id: "books", label: "Darslik", icon: "book-opened", onClick: () => family.setTab("books") },
        { id: "ai", label: "AI-Bek", icon: "star", action: true, active: family.aiOpen, onClick: () => family.openAi(true) },
        { id: "map", label: "Kuzatuv", icon: "map-pin", onClick: () => family.setTab("map") },
        { id: "profile", label: "Profil", icon: "person2", onClick: () => family.setTab("profile") },
      ]} />
      <AnimatePresence>
        {family.aiOpen && (
          <MotionBox key="pai" position="absolute" inset="0" zIndex={260}
            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 36, stiffness: 340 }}>
            <ParentAi />
          </MotionBox>
        )}
      </AnimatePresence>
    </Box>
  );
});

export default ParentApp;
