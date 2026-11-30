import { Box, HStack, Text } from "@chakra-ui/react";
import { AnimatePresence, motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import Button from "components/Button";
import Icon from "components/Icon";
import learn from "store/learn.store";

const MotionBox = motion.create(Box);

// Savol turiga qarab AI-Bek maslahati (javobni aytmaydi — yo'l ko'rsatadi).
export const hintFor = (q) => {
  if (q.hint) return q.hint;
  if (q.type === "words") return "Avval gapning egasini (kim?) top, keyin fe'lni qo'y. So'zlarni bittadan tanlab, ovoz chiqarib o'qib ko'r.";
  if (q.type === "grid") return "Har bir rasmni diqqat bilan ko'r va savoldagi so'z bilan solishtir. Bitta-bitta chiqarib tashlash usulini sinab ko'r.";
  if (q.type === "homework") return "Darslik sahifasidagi qoida va misollarni qayta o'qi — javob shu yerda. Bosqichma-bosqich yoz.";
  return "Variantlarni birma-bir tekshir: qaysi biri savol shartiga to'liq mos keladi? Avval aniq noto'g'rilarini chiqarib tashla.";
};

// Uy vazifasidagi AI-Bek maslahati (testda AI yo'q). `used` — maslahat olingan, karta darrov ochiq.
// Pastda "Chatda davom ettirish".
const AiHint = observer(({ question, hint, compact, used, label = "AI-Bek'dan maslahat" }) => {
  const [state, setState] = useState(used ? "shown" : "idle"); // idle | typing | shown
  useEffect(() => setState(used ? "shown" : "idle"), [question]); // eslint-disable-line react-hooks/exhaustive-deps

  const open = () => {
    if (!learn.canAskAi()) return;
    learn.countAi();
    setState("typing");
    setTimeout(() => setState("shown"), 900);
  };

  return (
    <AnimatePresence mode="wait">
      {state === "idle" ? (
        <MotionBox key="btn" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <HStack as="button" onClick={open} h="44px" px="3.5" gap="2" rounded="full" bg="ab.primarySoft" color="ab.primary" fontSize="15px" fontWeight="600" cursor="pointer"
            _active={{ opacity: 0.8 }} mx={compact ? 0 : "auto"} w="fit-content">
            <Icon name="star" size={18} /> {label}
          </HStack>
        </MotionBox>
      ) : (
        <MotionBox key="card" p="3.5" rounded="20px" bg="ab.surface" borderWidth="1px" borderColor="ab.primaryTint"
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <HStack align="flex-start" gap="2.5">
            <Box w="32px" h="32px" minW="32px" rounded="full" bg="ab.primary" color="white" display="grid" placeItems="center"><Icon name="star" size={18} /></Box>
            <Box flex="1">
              <Text fontSize="13px" fontWeight="600" color="ab.primary">AI-Bek maslahati</Text>
              {state === "typing" ? (
                <HStack mt="2" gap="1.5" h="18px">{[0, 1, 2].map((i) => <Box key={i} w="7px" h="7px" rounded="full" bg="ab.text3" css={{ animation: `dot-bounce 1.2s ${i * 0.16}s infinite` }} />)}</HStack>
              ) : (
                <Text mt="0.5" fontSize="15px" lineHeight="1.45">{hint}</Text>
              )}
            </Box>
          </HStack>
          {state === "shown" && (
            <Button mt="3" size="md" w="full" variant="secondary" onClick={() => learn.continueInChat(question, hint)}>
              <Icon name="message-question" size={18} /> Chatda davom ettirish
            </Button>
          )}
        </MotionBox>
      )}
    </AnimatePresence>
  );
});

export default AiHint;
