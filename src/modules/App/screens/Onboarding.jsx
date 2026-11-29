import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import Button from "components/Button";
import Icon, { Img } from "components/Icon";
import { Bar } from "components/Progress";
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

// Onboarding: faqat ism va sinf. Keyin darrov mehmon rejimi ochiladi.
export function Onboarding() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [grade, setGrade] = useState(null);
  const ok = step === 0 ? name.trim().length >= 2 : grade != null;

  const next = () => (step === 0 ? setStep(1) : learn.finishOnboarding({ name, grade }));

  return (
    <Box position="absolute" inset="0" display="flex" flexDirection="column" bg="ab.bg" bgImage="linear-gradient(180deg, var(--chakra-colors-ab-wash) 0%, var(--chakra-colors-ab-bg) 45%)">
      <HStack px="2" pt="var(--sat)" h="calc(var(--sat) + 52px)" gap="2">
        <Box as="button" onClick={() => setStep(0)} aria-label="Orqaga" w="44px" h="44px" display="grid" placeItems="center" rounded="full" cursor="pointer"
          className={step ? "liquid" : undefined} visibility={step ? "visible" : "hidden"} color="ab.text">
          <Icon name="arrow_back" size={22} />
        </Box>
        <Bar flex="1" value={(step + 1) / 2} h={8} track="rgba(255,255,255,0.7)" />
        <Box w="44px" />
      </HStack>

      <AnimatePresence mode="wait">
        <MotionBox key={step} flex="1" minH="0" px="5" pt="4" display="flex" flexDirection="column"
          initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }} transition={{ duration: 0.22 }}>
          <HStack align="flex-end" gap="3">
            <Img src={step ? "ai_bek_good.webp" : "child_hello.webp"} size={104} css={{ animation: "bob 3s var(--ease-steady) infinite" }} />
            <Box className="liquid" rounded="22px" roundedBottomLeft="6px" px="4" py="3" mb="6" flex="1">
              <Text fontSize="17px" fontWeight="600" lineHeight="1.35">
                {step ? `Tanishganimdan xursandman, ${name.trim()}! Nechanchi sinfda o'qiysan?` : "Salom! Men AI-Bek 👋 Ismingni bilsam bo'ladimi?"}
              </Text>
            </Box>
          </HStack>

          {step === 0 ? (
            <Box mt="6">
              <Box as="input" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && ok && next()} autoFocus
                placeholder="Ismingiz" w="full" h="60px" px="5" rounded="18px" bg="ab.surface" borderWidth="2px" borderColor={ok ? "ab.primary" : "ab.stroke"}
                fontSize="20px" fontWeight="600" color="ab.text" outline="0" css={{ "&::placeholder": { color: "var(--chakra-colors-ab-text3)" } }} />
              <Text mt="2" px="1" fontSize="13px" color="ab.text2">Faqat ism — familiya shart emas</Text>
            </Box>
          ) : (
            <Box mt="6" display="grid" gridTemplateColumns="repeat(4, 1fr)" gap="2.5">
              {GRADES.map((g) => {
                const on = grade === g;
                return (
                  <Box as="button" key={g} onClick={() => setGrade(g)} h="68px" rounded="18px" cursor="pointer" display="flex" flexDirection="column" alignItems="center" justifyContent="center"
                    bg={on ? "ab.primary" : "ab.surface"} color={on ? "white" : "ab.text"} boxShadow={on ? "0 8px 18px rgba(64,101,244,0.35)" : "0 1px 2px rgba(16,24,40,0.06)"}
                    transition="all 140ms" _active={{ transform: "scale(0.95)" }}>
                    <Text fontSize="24px" fontWeight="700" lineHeight="1">{g}</Text>
                    <Text fontSize="11px" fontWeight="600" opacity={0.8}>sinf</Text>
                  </Box>
                );
              })}
            </Box>
          )}
        </MotionBox>
      </AnimatePresence>

      <Box px="5" pt="3" pb="calc(var(--sab) + 16px)">
        <Button disabled={!ok} onClick={next}>{step ? "Boshladik!" : "Davom etish"}</Button>
      </Box>
    </Box>
  );
}
