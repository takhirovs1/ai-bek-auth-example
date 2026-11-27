import { Box } from "@chakra-ui/react";
import { AnimatePresence, motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import Home from "modules/Home";
import onboard from "store/onboard.store";
import ChatHeader from "./components/ChatHeader";
import InputDock from "./components/InputDock";
import MessageList from "./components/MessageList";
import Scanner from "./components/Scanner";
import SystemSim from "./components/SystemSim";
import Welcome from "./components/Welcome";
import { mainFlow } from "./data/flows";

const MotionBox = motion.create(Box);

const run = async (c) => {
  await mainFlow(c);
  onboard.finish();
};

// Yagona ekran: Welcome → ovozli chat (butun kirish oqimi) → bosh sahifa.
const Onboard = observer(() => {
  const ov = onboard.overlay;
  return (
    <Box h="full" position="relative" overflow="hidden" bg="app.scaffold">
      <AnimatePresence mode="wait" initial={false}>
        {onboard.stage === "welcome" && (
          <MotionBox key="welcome" h="full" exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 0.3 }}>
            <Welcome onStart={() => onboard.start(run)} />
          </MotionBox>
        )}
        {onboard.stage === "chat" && (
          <MotionBox key="chat" h="full" display="flex" flexDirection="column"
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
            <ChatHeader />
            <MessageList />
            <InputDock />
          </MotionBox>
        )}
        {onboard.stage === "home" && (
          <MotionBox key="home" h="full" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>
            <Home />
          </MotionBox>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {ov?.type === "sim" && <SystemSim key={ov.id} spec={ov} />}
        {ov?.type === "scanner" && <Scanner key={ov.id} />}
      </AnimatePresence>
    </Box>
  );
});

export default Onboard;
