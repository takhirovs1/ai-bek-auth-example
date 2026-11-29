import { Box, HStack, Text } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import Icon from "components/Icon";
import learn from "store/learn.store";

const MotionBox = motion.create(Box);

// AI-Bek ilovasi ikonkalari (assets/icons).
const TABS = [
  { id: "home", label: "Darslik", icon: "book-open-outline" },
  { id: "tasks", label: "Vazifalar", icon: "calendar2" },
  { id: "rating", label: "Reyting", icon: "graph" },
  { id: "profile", label: "Profil", icon: "person2" },
];

// iOS 26 Liquid Glass tab bar: suzib turuvchi shisha kapsula + alohida AI tugmasi (to'liq ekran AI-Bek'ni ochadi).
const TabBar = observer(() => (
  <HStack position="absolute" left="3" right="3" bottom="calc(var(--sab) + 10px)" zIndex={100} gap="2.5" align="stretch">
    <HStack as="nav" className="liquid" flex="1" h="64px" p="1" rounded="full" gap="0">
      {TABS.map((t) => {
        const active = learn.tab === t.id;
        return (
          <Box as="button" key={t.id} onClick={() => learn.setTab(t.id)} aria-current={active ? "page" : undefined} aria-label={t.label}
            position="relative" flex="1" h="full" rounded="full" display="flex" flexDirection="column" alignItems="center" justifyContent="center" gap="3px"
            cursor="pointer" color={active ? "ab.primary" : "ab.text"} _active={{ transform: "scale(0.94)" }} transition="transform 120ms">
            {active && (
              <MotionBox layoutId="tab-pill" className="liquid-tint" position="absolute" inset="0" rounded="full" zIndex={-1}
                transition={{ type: "spring", damping: 26, stiffness: 340 }} />
            )}
            <Icon name={t.icon} size={24} />
            <Text fontSize="10.5px" fontWeight="600" lineHeight="1">{t.label}</Text>
          </Box>
        );
      })}
    </HStack>
    <Box as="button" onClick={() => learn.openAi(true)} aria-label="AI-Bek" className="liquid" w="64px" h="64px" rounded="full" display="grid" placeItems="center"
      cursor="pointer" _active={{ transform: "scale(0.94)" }} transition="transform 120ms">
      <Box w="48px" h="48px" rounded="full" bg="ab.primary" bgImage="linear-gradient(140deg, #6F8DFF, #4065F4)" color="white" display="grid" placeItems="center"
        boxShadow="0 6px 16px rgba(64,101,244,0.45), inset 0 1px 1px rgba(255,255,255,0.5)">
        <Icon name="star" size={26} />
      </Box>
    </Box>
  </HStack>
));

export default TabBar;
