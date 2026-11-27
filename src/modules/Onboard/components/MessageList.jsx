import { Box, HStack, Text } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import Mascot from "components/Mascot";
import onboard from "store/onboard.store";
import { MessageCard } from "./Cards";

const MotionBox = motion.create(Box);
const enter = { initial: { opacity: 0, y: 14, scale: 0.98 }, animate: { opacity: 1, y: 0, scale: 1 }, transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] } };

const AiBubble = observer(({ m, showAvatar, live }) => (
  <HStack align="flex-end" gap="2" maxW="88%">
    <Box w="30px" minW="30px">{showAvatar && <Mascot size={30} ring={false} />}</Box>
    <Box bg="app.bubble" px="3.5" py="2.5" rounded="20px" roundedBottomLeft={showAvatar ? "6px" : "20px"}
      borderWidth="1px" borderColor={live ? "app.primary" : "app.stroke"} boxShadow={live ? "0 6px 18px rgba(64,101,244,0.14)" : "none"}
      transition="border-color 300ms, box-shadow 300ms">
      <Text fontSize="15px" lineHeight="1.45" whiteSpace="pre-wrap">
        {m.text}
        {!m.done && <Box as="span" display="inline-block" w="2px" h="15px" ml="1px" bg="app.primary" verticalAlign="-2px" css={{ animation: "caret 0.9s steps(1) infinite" }} />}
      </Text>
    </Box>
  </HStack>
));

const UserBubble = ({ m }) => (
  <Box alignSelf="flex-end" maxW="80%" bg="app.primary" color="white" px="3.5" py="2.5" rounded="20px" roundedBottomRight="6px">
    <Text fontSize="15px" lineHeight="1.45" fontWeight="500">{m.text}</Text>
  </Box>
);

const Typing = () => (
  <HStack gap="2">
    <Mascot size={30} ring={false} />
    <HStack bg="app.bubble" px="3.5" h="38px" rounded="20px" roundedBottomLeft="6px" gap="1.5" borderWidth="1px" borderColor="app.stroke">
      {[0, 1, 2].map((i) => (
        <Box key={i} w="7px" h="7px" rounded="full" bg="app.hint" css={{ animation: `dot-bounce 1.2s ${i * 0.16}s infinite` }} />
      ))}
    </HStack>
  </HStack>
);

const MessageList = observer(() => {
  const ref = useRef(null);
  const msgs = onboard.messages;
  const last = msgs[msgs.length - 1];
  const tail = last ? `${last.id}:${last.text?.length || 0}:${last.status || ""}` : "";

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const go = () => el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    go();
    // pastki panel balandligi animatsiyadan keyin o'zgaradi — yana bir marta pastga tushamiz
    const t = setTimeout(go, 360);
    return () => clearTimeout(t);
  }, [msgs.length, tail, onboard.input]);

  // Pastki panel o'sganda (yangi savol) ro'yxat kichrayadi — oxirgi xabar ko'rinib tursin.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(() => { el.scrollTop = el.scrollHeight; });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <Box ref={ref} flex="1" minH="0" overflowY="auto" className="no-scrollbar" px="3" pt="4" pb="4" display="flex" flexDirection="column" gap="2">
      {msgs.map((m, i) => {
        const next = msgs[i + 1];
        const content =
          m.from === "ai" ? (
            <AiBubble m={m} showAvatar={!next || next.from !== "ai"} live={onboard.speaking && m === last} />
          ) : m.from === "user" ? (
            <UserBubble m={m} />
          ) : m.from === "typing" ? (
            <Typing />
          ) : (
            <Box w="full" maxW="360px" mx="auto"><MessageCard m={m} /></Box>
          );
        const gap = i > 0 && msgs[i - 1].from !== m.from ? "2" : "0";
        return (
          <MotionBox key={m.id} {...enter} display="flex" flexDirection="column" mt={gap}>
            {content}
          </MotionBox>
        );
      })}
    </Box>
  );
});

export default MessageList;
