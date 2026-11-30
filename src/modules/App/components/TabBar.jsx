import { Box, HStack, Text } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import Icon from "components/Icon";
import learn from "store/learn.store";

const MotionBox = motion.create(Box);

// AI-Bek ilovasi ikonkalari (assets/icons). AI — o'rtada, boshqa tablar bilan bir xil uslubda; bosilsa to'liq ekran ochiladi.
const TABS = [
  { id: "home", label: "Asosiy", icon: "home" },
  { id: "tasks", label: "Vazifalar", icon: "calendar2" },
  { id: "ai", label: "AI-Bek", icon: "star", action: () => learn.openAi(true) },
  { id: "rating", label: "Reyting", icon: "graph" },
  { id: "profile", label: "Profil", icon: "person2" },
];

// iOS 26 Liquid Glass tab bar: bitta suzib turuvchi shisha kapsula, 5 ta bir xil tugma.
const TabBar = observer(() => (
  <HStack as="nav" className="liquid" position="absolute" left="3" right="3" bottom="calc(var(--sab) + 10px)" zIndex={100} h="64px" p="1" rounded="full" gap="0">
    {TABS.map((t) => {
      const active = t.id === "ai" ? learn.aiOpen : learn.tab === t.id;
      return (
        <Box as="button" key={t.id} onClick={t.action || (() => learn.setTab(t.id))} aria-current={active ? "page" : undefined} aria-label={t.label}
          position="relative" flex="1" h="full" rounded="full" display="flex" flexDirection="column" alignItems="center" justifyContent="center" gap="3px"
          cursor="pointer" color={active ? "ab.primary" : "ab.text"} _active={{ transform: "scale(0.94)" }} transition="transform 120ms">
          {active && t.id !== "ai" && (
            <MotionBox layoutId="tab-pill" className="liquid-tint" position="absolute" inset="0" rounded="full" zIndex={-1}
              transition={{ type: "spring", damping: 26, stiffness: 340 }} />
          )}
          <Icon name={t.icon} size={24} />
          <Text fontSize="10.5px" fontWeight="600" lineHeight="1">{t.label}</Text>
        </Box>
      );
    })}
  </HStack>
));

export default TabBar;
