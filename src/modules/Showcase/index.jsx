import { Box, Grid, HStack, Text, VStack } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router";
import { IoExpand, IoLogoAndroid, IoLogoApple, IoRefresh } from "react-icons/io5";
import useIsMobile from "hooks/useIsMobile";

const MotionBox = motion.create(Box);
const ease = [0.16, 1, 0.3, 1];

const DEVICES = {
  ios: { w: 393, h: 852, bezel: 12, radius: 68, inner: 56 },
  android: { w: 384, h: 832, bezel: 10, radius: 46, inner: 38 },
};

const STEPS = [
  "Bola: splash → ism va sinf → mehmon rejimi, 3 ta bepul dars",
  "Bola dars qilsa — ota-ona telefonida natija darhol ko'rinadi",
  "Ota-ona → Kuzatuv → «So'rash»: bolada joylashuv ruxsati chiqadi",
  "Ota-ona → Profil → Ilovalarni bloklash (Android — masofadan, iOS — kod bilan)",
  "Ota-ona → Obuna: bolalarni tanlab to'laydi — bolada Pro ochiladi",
  "Bitta ilova: bola Profil → «Ota-ona rejimiga o'tish» (parol 1234), ota-ona → «Akkauntni almashtirish»",
];

const COMPARE = [
  { k: "Darsgacha ekranlar", was: "10+", now: "2" },
  { k: "Kirish maydonlari", was: "14", now: "2" },
  { k: "Ilovalar", was: "2", now: "1" },
];

const Seg = ({ options, value, onChange }) => (
  <HStack p="1" rounded="full" bg="ab.surface2" gap="1" w="fit-content">
    {options.map((o) => (
      <HStack key={o.id} as="button" onClick={() => onChange(o.id)} h="36px" px="4" gap="1.5" rounded="full" cursor="pointer" fontSize="14px" fontWeight="600"
        bg={o.id === value ? "ab.surface" : "transparent"} boxShadow={o.id === value ? "0 1px 4px rgba(0,0,0,0.1)" : "none"}>
        {o.icon}{o.label}
      </HStack>
    ))}
  </HStack>
);

// Taqdimot sahifasi: chapda tavsif, o'ngda telefon mockup ichida ilova (/app).
export default function Showcase() {
  const isMobile = useIsMobile();
  const [device, setDevice] = useState("ios");
  const [nonce, setNonce] = useState(0);
  const [scale, setScale] = useState(1);
  const d = DEVICES[device];

  useEffect(() => {
    // Ikki telefon + tavsif ustuni ekranga sig'sin.
    const fit = () => setScale(Math.min(1, (window.innerHeight - 110) / (d.h + d.bezel * 2), (window.innerWidth - 520) / (2 * (d.w + d.bezel * 2) + 40)));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [d]);

  const src = useMemo(() => `/app?device=${device}`, [device]);
  const parentSrc = `${src}&role=parent`;
  if (isMobile) return <Navigate to="/app" replace />;

  const fw = (d.w + d.bezel * 2) * scale;
  const fh = (d.h + d.bezel * 2) * scale;

  return (
    <Box h="100dvh" bg="ab.bg" color="ab.text" position="relative" overflow="clip">
      <Box position="absolute" w="640px" h="640px" rounded="full" top="-220px" right="6%" filter="blur(100px)" opacity={0.22} bg="ab.primary" pointerEvents="none" />
      <Grid templateColumns="minmax(300px, 400px) auto" gap="clamp(28px, 4vw, 72px)" alignItems="center" justifyContent="center" h="full" px="8" py="5"
        position="relative" overflowY="auto" className="no-scrollbar">
        <MotionBox maxW="400px" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
          <HStack gap="3" mb="5">
            <Box as="img" src="/aibek/images/app_icon.png" alt="" w="56px" h="56px" rounded="14px" boxShadow="0 8px 20px rgba(64,101,244,0.3)" />
            <Box>
              <Text fontSize="26px" fontWeight="700" letterSpacing="-0.6px" lineHeight="1">AI-Bek · Redizayn</Text>
              <HStack gap="1.5" mt="1.5">
                <Text fontSize="12px" color="ab.text2" fontWeight="600">mockup by</Text>
                <img src="/aibek/images/udevs.png" alt="udevs" style={{ height: 13, width: "auto" }} />
              </HStack>
            </Box>
          </HStack>
          <Text fontSize="15.5px" color="ab.text2" lineHeight="1.6">
            <b>Bitta ilova, ikki rol.</b> Chapda — bola: darslik, test, uy vazifasi. O'ngda — ota-ona: bolalar natijasi, darslik (faqat ko'rish),
            AI, xaritada kuzatuv, ilovalar nazorati va oilaviy obuna. Telefonlar jonli bog'langan.
          </Text>

          <Box mt="5" display="grid" gridTemplateColumns="repeat(3, 1fr)" gap="2">
            {COMPARE.map((c) => (
              <Box key={c.k} bg="ab.surface" rounded="16px" p="3">
                <Text fontSize="11.5px" color="ab.text2" fontWeight="600">{c.k}</Text>
                <HStack gap="1.5" mt="1" align="baseline">
                  <Text fontSize="14px" color="ab.text3" textDecoration="line-through" fontWeight="600">{c.was}</Text>
                  <Text fontSize="17px" color="ab.primary" fontWeight="700">{c.now}</Text>
                </HStack>
              </Box>
            ))}
          </Box>

          <Box mt="6">
            <Seg value={device} onChange={setDevice} options={[
              { id: "ios", label: "iPhone", icon: <IoLogoApple size={15} /> },
              { id: "android", label: "Android", icon: <IoLogoAndroid size={15} /> },
            ]} />
          </Box>

          <VStack as="ol" mt="5" align="stretch" gap="2">
            {STEPS.map((s, i) => (
              <HStack as="li" key={s} gap="3" align="flex-start" fontSize="14px" lineHeight="1.45">
                <Box w="22px" h="22px" minW="22px" rounded="full" bg="ab.primary" color="white" fontSize="11.5px" fontWeight="700" display="grid" placeItems="center">{i + 1}</Box>
                <Text pt="1px">{s}</Text>
              </HStack>
            ))}
          </VStack>

          <HStack mt="6" gap="2.5">
            <HStack as="button" onClick={() => setNonce((n) => n + 1)} h="46px" px="5" gap="2" rounded="full" bg="ab.primary" color="white" fontWeight="600" fontSize="14.5px" cursor="pointer">
              <IoRefresh /> Qayta boshlash
            </HStack>
            <HStack as="a" href={src} target="_blank" h="46px" px="4" gap="2" rounded="full" bg="ab.surface" fontWeight="600" fontSize="14px">
              <IoExpand /> To'liq ekran
            </HStack>
          </HStack>
          <Text mt="3" fontSize="12px" color="ab.text2">Demo: istalgan raqam, SMS kod avtomatik. Ota-ona paroli — 1234.</Text>
        </MotionBox>

        <HStack gap="40px" align="flex-start">
          {[{ id: "child", label: "Bola", src }, { id: "parent", label: "Ota-ona", src: parentSrc }].map((ph, i) => (
            <VStack key={ph.id} gap="3">
              <HStack gap="2" h="30px" px="3.5" rounded="full" bg="ab.surface" fontSize="14px" fontWeight="700">
                <Box w="8px" h="8px" rounded="full" bg={ph.id === "child" ? "ab.primary" : "ab.success"} />{ph.label}
              </HStack>
              <MotionBox key={`${device}-${ph.id}`} w={`${fw}px`} h={`${fh}px`} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, ease, delay: i * 0.12 }}>
                <Box w={`${d.w + d.bezel * 2}px`} h={`${d.h + d.bezel * 2}px`} transform={`scale(${scale})`} transformOrigin="top left" rounded={`${d.radius}px`}
                  bg="#0B0B0F" p={`${d.bezel}px`} position="relative" boxShadow="0 0 0 2px #2A2A33, 0 0 0 5px #0B0B0F, 0 50px 100px -20px rgba(20,28,92,0.35)">
                  <Box w="full" h="full" rounded={`${d.inner}px`} overflow="hidden" position="relative" bg="#fff">
                    <iframe key={`${ph.src}#${nonce}`} title={`AI-Bek · ${ph.label}`} src={ph.src} allow="microphone; clipboard-write; autoplay; geolocation"
                      style={{ width: "100%", height: "100%", border: 0, display: "block" }} />
                    <Box position="absolute" top={device === "ios" ? "11px" : "10px"} left="50%" transform="translateX(-50%)" w={device === "ios" ? "124px" : "18px"}
                      h={device === "ios" ? "36px" : "18px"} rounded="full" bg="#000" pointerEvents="none" zIndex={2} />
                  </Box>
                </Box>
              </MotionBox>
            </VStack>
          ))}
        </HStack>
      </Grid>
    </Box>
  );
}
