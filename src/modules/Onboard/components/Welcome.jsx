import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import { IoMic } from "react-icons/io5";
import appStore from "store/app.store";
import onboard from "store/onboard.store";

const MotionBox = motion.create(Box);
const ease = [0.16, 1, 0.3, 1];

const LANGS = [
  { id: "uz", label: "O'zbek", flag: "/aibek/icons/flag_uz.svg" },
  { id: "ru", label: "Русский", flag: "/aibek/icons/flag_ru.svg" },
  { id: "en", label: "English", flag: "/aibek/icons/flag_us.svg" },
];

// Birinchi ekran: til tanlash + "Boshlash". Mobil ilovadagi til ekrani, rol ekrani va 3 ta story
// bitta ekranga yig'ildi; rol endi chat ichida so'raladi.
const Welcome = observer(({ onStart }) => {
  const pickLang = (id) => {
    onboard.setLanguage(id);
    if (id !== "uz") appStore.showToast("Mockupda matnlar o'zbek tilida");
  };
  return (
    <Box h="full" position="relative" overflow="hidden" color="white"
      bgImage="linear-gradient(180deg, #4065F4 0%, #4065F4 45%, rgba(64,101,244,0.85) 75%, rgba(64,101,244,0.75) 100%)">
      <Box position="absolute" w="420px" h="420px" rounded="full" top="-120px" right="-160px" bg="whiteAlpha.200" filter="blur(40px)" />
      <Box position="absolute" w="320px" h="320px" rounded="full" bottom="120px" left="-160px" bg="whiteAlpha.100" filter="blur(30px)" />

      <VStack h="full" pt="calc(var(--sat) + 18px)" pb="calc(var(--sab) + 20px)" px="5" gap="0" position="relative">
        <MotionBox initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
          <img src="/aibek/icons/logo.svg" alt="AI-BEK" style={{ height: 26 }} />
        </MotionBox>

        <MotionBox flex="1" display="flex" alignItems="center" justifyContent="center" w="full" minH="0"
          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease }}>
          <Box as="img" src="/aibek/images/hello.webp" alt="" maxH="100%" maxW="78%" objectFit="contain"
            css={{ animation: "float-y 4s var(--ease-steady) infinite" }} draggable={false} />
        </MotionBox>

        <MotionBox w="full" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15, ease }}>
          <Text textAlign="center" fontSize="30px" fontWeight="700" letterSpacing="-0.6px" lineHeight="1.15">
            Salom! Men AI-Bek
          </Text>
          <Text textAlign="center" mt="2" fontSize="15px" fontWeight="500" color="whiteAlpha.800" px="3">
            Kirishni suhbat orqali qilamiz: savol beraman, siz ovoz yoki bitta bosish bilan javob berasiz.
          </Text>

          <HStack mt="6" gap="2" justify="center">
            {LANGS.map((l) => {
              const on = onboard.language === l.id;
              return (
                <HStack key={l.id} as="button" onClick={() => pickLang(l.id)} h="40px" px="3" gap="2" rounded="full" cursor="pointer"
                  bg={on ? "white" : "whiteAlpha.200"} color={on ? "app.primary" : "white"} fontSize="14px" fontWeight="600"
                  transition="background 160ms, color 160ms" aria-pressed={on}>
                  <img src={l.flag} alt="" style={{ width: 20, height: 20, borderRadius: 10, objectFit: "cover" }} />
                  {l.label}
                </HStack>
              );
            })}
          </HStack>

          <Box as="button" onClick={onStart} mt="5" w="full" h="44px" rounded="16px" bg="white" color="app.primary" fontSize="16px" fontWeight="600"
            cursor="pointer" boxShadow="0 12px 28px rgba(14,30,110,0.28)" transition="transform 120ms var(--ease-dolly)"
            _active={{ transform: "scale(0.98)" }} display="flex" alignItems="center" justifyContent="center" gap="2">
            <IoMic size={20} /> Boshlash
          </Box>
          <Text mt="3" textAlign="center" fontSize="12.5px" color="whiteAlpha.700" fontWeight="500">
            ~2 daqiqa · ovoz yoqiladi, istalgan vaqt o'chirish mumkin
          </Text>
        </MotionBox>
      </VStack>
    </Box>
  );
});

export default Welcome;
