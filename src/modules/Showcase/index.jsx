import { Box, Grid, HStack, Text, VStack } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router";
import { IoExpand, IoLogoAndroid, IoLogoApple, IoRefresh, IoVolumeHigh, IoVolumeMute } from "react-icons/io5";
import useIsMobile from "hooks/useIsMobile";

const MotionBox = motion.create(Box);
const ease = [0.16, 1, 0.3, 1];

const DEVICES = {
  ios: { w: 393, h: 852, bezel: 12, radius: 68, inner: 56 },
  android: { w: 384, h: 832, bezel: 10, radius: 46, inner: 38 },
};

const SCENARIOS = [
  { id: "parent", label: "Ota-ona · yangi", role: "parent", user: "new" },
  { id: "existing", label: "Ota-ona · mavjud", role: "parent", user: "existing" },
  { id: "child", label: "O'quvchi", role: "child", user: "new" },
];

const STEPS = {
  parent: [
    "Til va «Boshlash» — bitta ekran (til, rol va 3 ta story o'rniga)",
    "Chatda: «Ota-onaman» → telefon → SMS kod o'zi to'ladi",
    "Ism + «Otasiman/Onasiman» — jins alohida so'ralmaydi",
    "Farzand: ism → jins → sinf, maktab ixtiyoriy",
    "QR kod chat ichida + Telegram havola",
    "Bildirishnoma va mikrofon — AI izohlaydi, tizim oynasi ochiladi",
    "PIN-kod ixtiyoriy, shu yerning o'zida",
  ],
  existing: [
    "Telefon → SMS kod",
    "Profil va farzand topiladi — qayta so'ralmaydi",
    "Faqat yangi telefonga kerakli ruxsat",
    "Bosh sahifa",
  ],
  child: [
    "«O'quvchiman» → kamera ruxsati → QR skaner",
    "Profil o'zi topiladi: ism, sinf, ota-ona",
    "Qurilmaga qarab ruxsatlar rejasi (iOS: 4, Android: 7)",
    "Har ruxsat: AI ovozda tushuntiradi → tugma → sozlamalar simulyatsiyasi → qaytish",
    "Rad etilsa — sabab aytiladi va yana ko'rsatiladi",
  ],
};

const COMPARE = [
  { k: "Ota-ona ekranlari", was: "11", now: "1 chat" },
  { k: "Bola ekranlari", was: "10+", now: "1 chat" },
  { k: "Forma maydonlari", was: "14", now: "5" },
];

const Seg = ({ options, value, onChange }) => (
  <HStack p="1" rounded="full" bg="app.surface3" gap="1" w="fit-content" flexWrap="wrap">
    {options.map((o) => {
      const on = o.id === value;
      return (
        <HStack key={o.id} as="button" onClick={() => onChange(o.id)} h="34px" px="3.5" gap="1.5" rounded="full" cursor="pointer" fontSize="13px" fontWeight="600"
          bg={on ? "app.bubble" : "transparent"} color={on ? "app.text" : "app.hint"} boxShadow={on ? "0 1px 3px rgba(16,24,40,0.12)" : "none"} transition="all 140ms">
          {o.icon}{o.label}
        </HStack>
      );
    })}
  </HStack>
);

const Label = ({ children }) => (
  <Text fontSize="11.5px" fontWeight="700" color="app.hint" textTransform="uppercase" letterSpacing="0.6px" mb="2">{children}</Text>
);

// Taqdimot sahifasi: chapda tavsif va boshqaruv, o'ngda telefon mockup ichida ilova (/app).
export default function Showcase() {
  const isMobile = useIsMobile();
  const [device, setDevice] = useState("ios");
  const [brand, setBrand] = useState("samsung");
  const [scenario, setScenario] = useState("parent");
  const [voice, setVoice] = useState(true);
  const [nonce, setNonce] = useState(0);
  const [scale, setScale] = useState(1);
  const d = DEVICES[device];

  useEffect(() => {
    const fit = () => setScale(Math.min(1, (window.innerHeight - 64) / (d.h + d.bezel * 2)));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [d]);

  const sc = SCENARIOS.find((s) => s.id === scenario);
  const src = useMemo(() => {
    const q = new URLSearchParams({ device, brand, role: sc.role, user: sc.user, voice: voice ? "on" : "off" });
    return `/app?${q}`;
  }, [device, brand, sc, voice]);

  if (isMobile) return <Navigate to="/app" replace />;

  const fw = (d.w + d.bezel * 2) * scale;
  const fh = (d.h + d.bezel * 2) * scale;

  return (
    <Box h="100dvh" bg="app.scaffold" color="app.text" position="relative" overflow="clip">
      <Box position="absolute" w="640px" h="640px" rounded="full" top="-220px" right="6%" filter="blur(100px)" opacity={0.28} bg="app.primary"
        css={{ animation: "handheld 14s var(--ease-steady) infinite alternate" }} pointerEvents="none" />
      <Box position="absolute" w="520px" h="520px" rounded="full" bottom="-240px" left="-140px" filter="blur(100px)" opacity={0.18} bg="brand.300"
        css={{ animation: "handheld 18s var(--ease-steady) infinite alternate-reverse" }} pointerEvents="none" />

      <Grid templateColumns="minmax(340px, 480px) auto" gap="clamp(40px, 7vw, 120px)" alignItems="center" justifyContent="center" h="full" px="8" py="5" position="relative" overflowY="auto" className="no-scrollbar">
        <VStack align="stretch" gap="0" maxW="480px">
          <MotionBox initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
            <HStack gap="3" mb="5">
              <Box as="img" src="/aibek/images/icon.png" alt="" w="52px" h="52px" rounded="16px" bg="app.primarySoft" />
              <Box>
                <Text fontSize="26px" fontWeight="700" letterSpacing="-0.6px" lineHeight="1">AI-Bek · Kirish 2.0</Text>
                <HStack gap="1.5" mt="1.5">
                  <Text fontSize="12px" color="app.hint" fontWeight="600">mockup by</Text>
                  <img src="/aibek/images/udevs.png" alt="udevs" style={{ height: 13, width: "auto" }} />
                </HStack>
              </Box>
            </HStack>
            <Text fontSize="15.5px" color="app.hint" lineHeight="1.6">
              Ota-ona va o'quvchi uchun butun ro'yxatdan o'tish — <b>bitta ovozli chat</b>. AI-Bek har qadamni gapirib tushuntiradi, javob bitta bosish yoki ovoz bilan.
              Ruxsatlarni qurilmaga qarab (iPhone / Samsung / Xiaomi) ko'rsatib beradi, tugma bosilsa sozlama ochiladi va ilovaga qaytiladi.
            </Text>
          </MotionBox>

          <MotionBox mt="5" display="grid" gridTemplateColumns="repeat(3, 1fr)" gap="2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08, duration: 0.5, ease }}>
            {COMPARE.map((c) => (
              <Box key={c.k} bg="app.bubble" rounded="16px" p="3" borderWidth="1px" borderColor="app.stroke">
                <Text fontSize="11.5px" color="app.hint" fontWeight="600">{c.k}</Text>
                <HStack gap="1.5" mt="1" align="baseline">
                  <Text fontSize="14px" color="app.subtle" textDecoration="line-through" fontWeight="600">{c.was}</Text>
                  <Text fontSize="17px" color="app.primary" fontWeight="700">{c.now}</Text>
                </HStack>
              </Box>
            ))}
          </MotionBox>

          <MotionBox mt="6" display="flex" flexDirection="column" gap="4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14, duration: 0.5, ease }}>
            <Box>
              <Label>Ssenariy</Label>
              <Seg value={scenario} onChange={setScenario} options={SCENARIOS} />
            </Box>
            <HStack gap="6" align="flex-start" flexWrap="wrap">
              <Box>
                <Label>Qurilma</Label>
                <Seg value={device} onChange={setDevice} options={[
                  { id: "ios", label: "iPhone", icon: <IoLogoApple size={15} /> },
                  { id: "android", label: "Android", icon: <IoLogoAndroid size={15} /> },
                ]} />
              </Box>
              {device === "android" && (
                <Box>
                  <Label>Brend</Label>
                  <Seg value={brand} onChange={setBrand} options={[{ id: "samsung", label: "Samsung" }, { id: "xiaomi", label: "Xiaomi" }, { id: "other", label: "Boshqa" }]} />
                </Box>
              )}
            </HStack>
          </MotionBox>

          <MotionBox as="ol" mt="5" display="flex" flexDirection="column" gap="2" key={scenario} initial="h" animate="s"
            variants={{ s: { transition: { staggerChildren: 0.05 } } }}>
            {STEPS[scenario].map((s, i) => (
              <MotionBox as="li" key={s} display="flex" gap="3" alignItems="flex-start" fontSize="14px" lineHeight="1.45"
                variants={{ h: { opacity: 0, y: 14 }, s: { opacity: 1, y: 0, transition: { duration: 0.4, ease } } }}>
                <Box w="22px" h="22px" minW="22px" rounded="full" bg="app.primary" color="white" fontSize="11.5px" fontWeight="700" display="grid" placeItems="center">{i + 1}</Box>
                <Text pt="1px">{s}</Text>
              </MotionBox>
            ))}
          </MotionBox>

          <HStack mt="6" gap="2.5" flexWrap="wrap">
            <HStack as="button" onClick={() => setNonce((n) => n + 1)} h="46px" px="5" gap="2" rounded="full" bg="app.primary" color="white" fontWeight="600" fontSize="14.5px"
              cursor="pointer" boxShadow="0 10px 26px rgba(64,101,244,0.35)" _hover={{ transform: "translateY(-1px)" }} transition="transform 120ms">
              <IoRefresh /> Qayta boshlash
            </HStack>
            <HStack as="button" onClick={() => setVoice((v) => !v)} h="46px" px="4" gap="2" rounded="full" bg="app.bubble" borderWidth="1px" borderColor="app.stroke" fontWeight="600" fontSize="14px" cursor="pointer">
              {voice ? <IoVolumeHigh /> : <IoVolumeMute />} {voice ? "Ovoz yoqilgan" : "Ovozsiz"}
            </HStack>
            <HStack as="a" href={src} target="_blank" h="46px" px="4" gap="2" rounded="full" bg="app.bubble" borderWidth="1px" borderColor="app.stroke" fontWeight="600" fontSize="14px">
              <IoExpand /> To'liq ekran
            </HStack>
          </HStack>
          <Text mt="3" fontSize="12px" color="app.hint">Demo: istalgan raqam, SMS kod avtomatik to'ladi. Mikrofon tugmasi ovozli javobni simulyatsiya qiladi.</Text>
        </VStack>

        {/* Telefon mockup */}
        <MotionBox key={device} w={`${fw}px`} h={`${fh}px`} initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
          <Box w={`${d.w + d.bezel * 2}px`} h={`${d.h + d.bezel * 2}px`} transform={`scale(${scale})`} transformOrigin="top left"
            rounded={`${d.radius}px`} bg="#0B0B0F" p={`${d.bezel}px`} position="relative"
            boxShadow="0 0 0 2px #2A2A33, 0 0 0 5px #0B0B0F, 0 50px 100px -20px rgba(20,28,92,0.45), 0 30px 60px -30px rgba(0,0,0,0.5)">
            {device === "ios" ? (
              <>
                <Box position="absolute" left="-8px" top="170px" w="4px" h="34px" bg="#1A1A20" rounded="2px" />
                <Box position="absolute" left="-8px" top="225px" w="4px" h="62px" bg="#1A1A20" rounded="2px" />
                <Box position="absolute" left="-8px" top="300px" w="4px" h="62px" bg="#1A1A20" rounded="2px" />
                <Box position="absolute" right="-8px" top="250px" w="4px" h="96px" bg="#1A1A20" rounded="2px" />
              </>
            ) : (
              <>
                <Box position="absolute" right="-7px" top="190px" w="4px" h="90px" bg="#1A1A20" rounded="2px" />
                <Box position="absolute" right="-7px" top="300px" w="4px" h="50px" bg="#1A1A20" rounded="2px" />
              </>
            )}
            <Box w="full" h="full" rounded={`${d.inner}px`} overflow="hidden" position="relative" bg="#fff">
              <iframe key={`${src}#${nonce}`} title="AI-Bek ilovasi" src={src} allow="microphone; camera; clipboard-write; autoplay"
                style={{ width: "100%", height: "100%", border: 0, display: "block" }} />
              {device === "ios" ? (
                <Box position="absolute" top="11px" left="50%" transform="translateX(-50%)" w="124px" h="36px" rounded="full" bg="#000" pointerEvents="none" zIndex={2} />
              ) : (
                <Box position="absolute" top="10px" left="50%" transform="translateX(-50%)" w="18px" h="18px" rounded="full" bg="#000" pointerEvents="none" zIndex={2} />
              )}
            </Box>
          </Box>
        </MotionBox>
      </Grid>
    </Box>
  );
}
