import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import Button from "components/Button";
import Icon, { Img } from "components/Icon";
import { GroupLabel } from "components/List";
import learn from "store/learn.store";

const MotionBox = motion.create(Box);

// Splash: ilova ikonkasi va logo, 1.6 s.
export function Splash() {
  useEffect(() => {
    const t = setTimeout(() => learn.finishSplash(), 1600);
    return () => clearTimeout(t);
  }, []);
  return (
    <VStack position="absolute" inset="0" justify="center" gap="5" bg="ab.primary" bgImage="linear-gradient(160deg, #6F8DFF 0%, #4065F4 55%, #2F51DB 100%)">
      <MotionBox initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", damping: 12 }}>
        <Img src="app_icon.png" size={112} rounded="26px" boxShadow="0 20px 50px rgba(10,20,90,0.35)" />
      </MotionBox>
      <MotionBox initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <img src="/aibek/icons/logo.svg" alt="AI-BEK" style={{ height: 30, filter: "brightness(0) invert(1)" }} />
      </MotionBox>
    </VStack>
  );
}

const GRADES = Array.from({ length: 11 }, (_, i) => i + 1);

// Onboarding — bitta ekran: ism va sinf. Keyin mehmon rejimi ochiladi.
// Viloyat → tuman → maktab va sinf harfi — reyting birinchi ochilganda so'raladi.
export const Onboarding = observer(() => {
  const [name, setName] = useState("");
  const [grade, setGrade] = useState(null);
  const ok = name.trim().length >= 2 && grade;

  return (
    <Box position="absolute" inset="0" display="flex" flexDirection="column" bg="ab.bg"
      bgImage="linear-gradient(180deg, var(--chakra-colors-ab-wash) 0%, var(--chakra-colors-ab-bg) 45%)">
      <Box flex="1" minH="0" overflowY="auto" className="no-scrollbar" pt="calc(var(--sat) + 16px)" pb="4">
        <HStack px="5" align="flex-end" gap="3">
          <Img src="child_hello.webp" size={96} css={{ animation: "bob 3s var(--ease-steady) infinite" }} />
          <Box className="liquid" rounded="22px" roundedBottomLeft="6px" px="4" py="3" mb="5" flex="1">
            <Text fontSize="16px" fontWeight="600" lineHeight="1.35">Salom! Men AI-Bek 👋 Ismingni va nechanchi sinfda o'qishingni ayt.</Text>
          </Box>
        </HStack>

        <GroupLabel>Ism</GroupLabel>
        <Box mx="4">
          <Box as="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ismingiz" w="full" h="56px" px="4" rounded="16px" bg="ab.surface"
            borderWidth="2px" borderColor={name.trim().length >= 2 ? "ab.primary" : "transparent"} fontSize="17px" color="ab.text" outline="0"
            css={{ "&::placeholder": { color: "var(--chakra-colors-ab-text3)" } }} />
        </Box>

        <GroupLabel>Sinf</GroupLabel>
        <Box mx="4" display="grid" gridTemplateColumns="repeat(4, 1fr)" gap="2.5">
          {GRADES.map((g) => (
            <Box as="button" key={g} onClick={() => setGrade(g)} h="64px" rounded="18px" cursor="pointer" display="flex" flexDirection="column" alignItems="center" justifyContent="center"
              bg={grade === g ? "ab.primary" : "ab.surface"} color={grade === g ? "white" : "ab.text"} transition="all 120ms" _active={{ transform: "scale(0.95)" }}>
              <Text fontSize="22px" fontWeight="700" lineHeight="1">{g}</Text>
              <Text fontSize="11px" fontWeight="600" opacity={0.8}>sinf</Text>
            </Box>
          ))}
        </Box>
      </Box>

      <Box px="5" pt="3" pb="calc(var(--sab) + 16px)">
        <Button disabled={!ok} onClick={() => learn.finishOnboarding({ name, grade })}>Boshladik!</Button>
      </Box>
    </Box>
  );
});
