import { Box, Text } from "@chakra-ui/react";
import { AnimatePresence, motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import device from "store/device.store";

const MotionBox = motion.create(Box);

// Faqat tizim oynasi (iOS UIAlert / Android runtime permission) — oldidan maxsus tushuntirish ekrani yo'q.
const TEXT = {
  notifications: {
    ios: { title: "«AI-BEK» sizga bildirishnoma yubormoqchi", body: "Bildirishnomalar ogohlantirishlar, tovushlar va belgilarni o'z ichiga olishi mumkin.", deny: "Ruxsat bermaslik", ok: "Ruxsat berish" },
    android: { title: "AI-BEK ilovasiga bildirishnoma yuborishga ruxsat berilsinmi?", buttons: [["Ruxsat berish", true], ["Ruxsat bermaslik", false]] },
  },
  location: {
    ios: { title: "«AI-BEK» joylashuvingizdan foydalanishiga ruxsat berilsinmi?", body: "Ota-onang qayerdaligingni ko'rishni so'radi. Joylashuving faqat ularga ko'rinadi.",
      buttons: [["Bir marta ruxsat berish", true], ["Ilova ishlatilayotganda ruxsat berish", true], ["Ruxsat bermaslik", false]] },
    android: { title: "AI-BEK ilovasiga qurilma joylashuvini aniqlashga ruxsat berilsinmi?", buttons: [["Ilova ishlatilayotganda", true], ["Faqat shu safar", true], ["Ruxsat berilmasin", false]] },
  },
  microphone: {
    ios: { title: "«AI-BEK» mikrofonga kirmoqchi", body: "AI-Bek'ga savolni ovoz bilan berish uchun.", deny: "Ruxsat bermaslik", ok: "OK" },
    android: { title: "AI-BEK ilovasiga ovoz yozishga ruxsat berilsinmi?", buttons: [["Ilova ishlatilayotganda", true], ["Faqat shu safar", true], ["Ruxsat berilmasin", false]] },
  },
};

const SystemDialog = observer(() => {
  const d = device.dialog;
  const t = d && TEXT[d.kind]?.[device.isAndroid ? "android" : "ios"];
  return (
    <AnimatePresence>
      {d && (
        <MotionBox key={d.id} position="absolute" inset="0" zIndex={900} bg="ab.scrim" display="grid" placeItems="center"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
          {device.isAndroid ? (
            <MotionBox w="300px" rounded="28px" bg="ab.sysAndroid" p="6" pb="3" color="ab.text" initial={{ scale: 0.92 }} animate={{ scale: 1 }}>
              <Text fontSize="19px" textAlign="center" lineHeight="1.35" mb="4">{t.title}</Text>
              {t.buttons.map(([label, ok]) => (
                <Box as="button" key={label} onClick={() => device.answer(ok)} w="full" h="48px" fontSize="15px" fontWeight="600" color="ab.sysAndroidAccent" cursor="pointer">
                  {label}
                </Box>
              ))}
            </MotionBox>
          ) : (
            <MotionBox w="270px" rounded="14px" overflow="hidden" bg="ab.sysDialog" backdropFilter="blur(30px) saturate(180%)" color="ab.text"
              initial={{ scale: 1.12, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.22 }}>
              <Box px="4" pt="5" pb="4" textAlign="center">
                <Text fontSize="17px" fontWeight="600" lineHeight="1.3">{t.title}</Text>
                <Text mt="1.5" fontSize="13px" lineHeight="1.4">{t.body}</Text>
              </Box>
              {t.buttons ? t.buttons.map(([label, ok]) => (
                <Box as="button" key={label} onClick={() => device.answer(ok)} w="full" minH="44px" py="2" px="3" fontSize="17px" color="ab.sysBlue" cursor="pointer"
                  fontWeight={ok ? "400" : "600"} borderTopWidth="0.5px" borderColor="ab.separator" display="block" lineHeight="1.25">{label}</Box>
              )) : (
              <Box display="flex" borderTopWidth="0.5px" borderColor="ab.separator">
                <Box as="button" onClick={() => device.answer(false)} flex="1" h="44px" fontSize="17px" color="ab.sysBlue" cursor="pointer">{t.deny}</Box>
                <Box as="button" onClick={() => device.answer(true)} flex="1" h="44px" fontSize="17px" fontWeight="600" color="ab.sysBlue" cursor="pointer"
                  borderLeftWidth="0.5px" borderColor="ab.separator">{t.ok}</Box>
              </Box>
              )}
            </MotionBox>
          )}
        </MotionBox>
      )}
    </AnimatePresence>
  );
});

export default SystemDialog;
