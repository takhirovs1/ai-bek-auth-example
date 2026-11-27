import { Box, Text } from "@chakra-ui/react";
import { AnimatePresence, motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import { useEffect } from "react";
import ErrorBoundary from "components/ErrorBoundary";
import { HomeIndicator, StatusBar } from "components/PhoneChrome";
import appStore from "store/app.store";
import onboard from "store/onboard.store";

const MotionBox = motion.create(Box);

// Yagona toast: yuqorida, markazda. Bir vaqtda faqat bittasi ko'rinadi.
const Toast = observer(() => (
  <Box position="absolute" top="calc(var(--sat) + 8px)" left="0" right="0" h="40px" zIndex={600} display="flex" justifyContent="center" px="48px" pointerEvents="none">
    <AnimatePresence mode="wait" initial={false}>
      {appStore.toast && (
        <MotionBox
          key={appStore.toast.id}
          initial={{ opacity: 0, y: -10, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.98 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          bg="app.invert"
          color="app.invertText"
          px="4"
          h="40px"
          display="flex"
          alignItems="center"
          rounded="full"
          fontSize="14px"
          fontWeight="600"
          boxShadow="0 8px 28px rgba(0,0,0,0.14)"
          maxW="full"
          role="status"
        >
          <Text truncate>{appStore.toast.text}</Text>
        </MotionBox>
      )}
    </AnimatePresence>
  </Box>
));

// Ilova "qobig'i": status bar, xato chegarasi va global overlay'lar (toast).
const AppLayout = observer(({ children }) => {
  useEffect(() => {
    document.documentElement.classList.add("app-mode");
    document.documentElement.classList.toggle("android", onboard.isAndroid);
    return () => document.documentElement.classList.remove("app-mode");
  }, []);
  return (
    <Box id="app-root" position="relative" h="100dvh" w="full" overflow="hidden" bg="app.bg" color="app.text">
      <StatusBar />
      <ErrorBoundary>{children}</ErrorBoundary>
      <Toast />
      <HomeIndicator />
    </Box>
  );
});

export default AppLayout;
