import { Box, HStack, Text } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { IoClose, IoFlash, IoKeypad } from "react-icons/io5";
import onboard from "store/onboard.store";
import { QrSvg } from "./Cards";

const MotionBox = motion.create(Box);
const FRAME = 236;

// QR skaner simulyatsiyasi (mobil ilovadagi child_login_scanner_view): kamera ko'rinishi,
// ota-ona telefoni kadrga kiradi, kod topilgach ramka yashil bo'ladi.
export default function Scanner() {
  const [found, setFound] = useState(false);
  useEffect(() => {
    const a = setTimeout(() => setFound(true), 3000);
    const b = setTimeout(() => onboard.closeOverlay("qr"), 3900);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  const corner = (pos) => ({
    position: "absolute", w: "34px", h: "34px", borderColor: found ? "#17B26A" : "white", transition: "border-color 200ms",
    ...pos,
  });
  return (
    <MotionBox position="absolute" inset="0" zIndex={300} overflow="hidden" color="white"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
      bgImage="radial-gradient(120% 80% at 30% 20%, #5b5146 0%, #2f2a25 45%, #141210 100%)">
      {/* "xona" — xira kamera foni */}
      <Box position="absolute" inset="0" filter="blur(18px)" opacity={0.7}>
        <Box position="absolute" w="200px" h="260px" rounded="30px" bg="#7a6a58" top="12%" left="-40px" />
        <Box position="absolute" w="260px" h="120px" rounded="20px" bg="#3c4a5c" bottom="8%" right="-60px" />
      </Box>
      {/* ota-ona telefoni QR bilan kadrga kiradi */}
      <MotionBox position="absolute" top="50%" left="50%" w="200px" p="4" rounded="28px" bg="#0B0B0F" boxShadow="0 30px 60px rgba(0,0,0,0.5)"
        initial={{ x: "-10%", y: "-30%", rotate: -14, scale: 0.7, opacity: 0 }} animate={{ x: "-50%", y: "-52%", rotate: -3, scale: 1, opacity: 1 }}
        transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1], delay: 0.3 }} filter={found ? "none" : "blur(0.6px)"}>
        <Box bg="white" rounded="16px" p="2.5"><QrSvg size={148} /></Box>
      </MotionBox>
      <Box position="absolute" top="50%" left="50%" w={`${FRAME}px`} h={`${FRAME}px`} transform="translate(-50%,-52%)" rounded="22px"
        boxShadow="0 0 0 2000px rgba(0,0,0,0.5)" pointerEvents="none" />

      <Box position="absolute" top="50%" left="50%" w={`${FRAME}px`} h={`${FRAME}px`} transform="translate(-50%,-52%)">
        <Box {...corner({ top: 0, left: 0, borderTopWidth: "4px", borderLeftWidth: "4px", roundedTopLeft: "22px" })} />
        <Box {...corner({ top: 0, right: 0, borderTopWidth: "4px", borderRightWidth: "4px", roundedTopRight: "22px" })} />
        <Box {...corner({ bottom: 0, left: 0, borderBottomWidth: "4px", borderLeftWidth: "4px", roundedBottomLeft: "22px" })} />
        <Box {...corner({ bottom: 0, right: 0, borderBottomWidth: "4px", borderRightWidth: "4px", roundedBottomRight: "22px" })} />
        {!found && (
          <Box position="absolute" left="4" right="4" top="4" h="2px" bg="#7C95FF" boxShadow="0 0 14px 3px rgba(124,149,255,0.8)"
            css={{ animation: "scan-line 1.6s var(--ease-steady) infinite alternate" }} />
        )}
      </Box>

      <HStack position="absolute" top="calc(var(--sat) + 10px)" left="4" right="4" justify="space-between">
        <Box as="button" aria-label="Yopish" onClick={() => onboard.closeOverlay("qr")} w="42px" h="42px" rounded="full" bg="blackAlpha.500" display="grid" placeItems="center" cursor="pointer"><IoClose size={22} /></Box>
        <Text fontWeight="600" fontSize="16px">QR kodni skanerlang</Text>
        <Box w="42px" h="42px" rounded="full" bg="blackAlpha.500" display="grid" placeItems="center"><IoFlash size={18} /></Box>
      </HStack>

      <Box position="absolute" left="5" right="5" bottom="calc(var(--sab) + 26px)" textAlign="center">
        <Box display="inline-flex" px="3.5" py="2" rounded="full" bg={found ? "#17B26A" : "blackAlpha.600"} fontSize="14px" fontWeight="600" transition="background 200ms">
          {found ? "✓ Kod topildi — Ali profili" : "Ota-onangiz telefonidagi QR kodni ramkaga joylang"}
        </Box>
        <Box as="button" onClick={() => onboard.closeOverlay("code")} mt="4" mx="auto" display="flex" alignItems="center" gap="2" h="46px" px="5" rounded="full" bg="whiteAlpha.200"
          fontWeight="600" fontSize="14.5px" cursor="pointer">
          <IoKeypad /> Taklif kodi bilan kirish
        </Box>
      </Box>
    </MotionBox>
  );
}
