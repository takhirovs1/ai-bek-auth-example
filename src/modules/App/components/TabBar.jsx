import { Box, HStack, Text } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import Icon from "components/Icon";
import learn from "store/learn.store";

const MotionBox = motion.create(Box);

// iOS 26 Liquid Glass tab bar: bitta suzib turuvchi shisha kapsula, 5 ta bir xil tugma (bola va ota-ona rejimida bir xil).
export const GlassTabBar = observer(({ items, active }) => (
  <HStack as="nav" className="liquid" position="absolute" left="3" right="3" bottom="calc(var(--sab) + 10px)" zIndex={100} h="64px" p="1" rounded="full" gap="0">
    {items.map((t) => {
      const on = t.active ?? t.id === active;
      return (
        <Box as="button" key={t.id} onClick={t.onClick} aria-current={on ? "page" : undefined} aria-label={t.label}
          position="relative" flex="1" h="full" rounded="full" display="flex" flexDirection="column" alignItems="center" justifyContent="center" gap="3px"
          cursor="pointer" color={on ? "ab.primary" : "ab.text"} _active={{ transform: "scale(0.94)" }} transition="transform 120ms">
          {on && !t.action && (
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

// Bola: AI-Bek ilovasi ikonkalari (assets/icons). AI — o'rtada, boshqa tablar bilan bir xil uslubda; bosilsa to'liq ekran ochiladi.
const TabBar = observer(() => (
  <GlassTabBar active={learn.tab} items={[
    { id: "home", label: "Asosiy", icon: "home", onClick: () => learn.setTab("home") },
    { id: "tasks", label: "Vazifalar", icon: "calendar2", onClick: () => learn.setTab("tasks") },
    { id: "ai", label: "AI-Bek", icon: "star", action: true, active: learn.aiOpen, onClick: () => learn.openAi(true) },
    { id: "rating", label: "Reyting", icon: "graph", onClick: () => learn.setTab("rating") },
    { id: "profile", label: "Profil", icon: "person2", onClick: () => learn.setTab("profile") },
  ]} />
));

export default TabBar;
