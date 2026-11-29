import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { IoArrowUp } from "react-icons/io5";
import Icon, { Img } from "components/Icon";
import { Wave } from "components/Progress";
import { GlassButton } from "components/Screen";
import device from "store/device.store";
import learn from "store/learn.store";
import { sleep } from "utils";
import { AI_SUGGESTIONS, aiReply } from "../data/course";
import { GuestBanner } from "../components/Common";

const ask = async (text) => {
  const q = text.trim();
  if (!q || !learn.canAskAi()) return;
  learn.pushChat({ from: "me", text: q });
  const m = learn.pushChat({ from: "ai", text: "", typing: true });
  await sleep(700);
  const words = aiReply(q).split(/(\s+)/);
  let acc = "";
  learn.patchChat(m.id, { typing: false });
  for (const w of words) {
    acc += w;
    learn.patchChat(m.id, { text: acc });
    await sleep(w.trim() ? 20 : 0); // eslint-disable-line no-await-in-loop
  }
  learn.countAi();
};

// Mikrofon: bitta native oyna, faqat birinchi bosilganda.
const ensureMic = async () => {
  if (learn.micOn) return true;
  if (learn.micAsked) return false;
  learn.setFlag("micAsked", true);
  const ok = await device.askPermission("microphone");
  learn.setFlag("micOn", ok);
  return ok;
};

const Avatar = () => (
  <Box w="32px" h="32px" minW="32px" rounded="full" bg="ab.primary" color="white" display="grid" placeItems="center"><Icon name="star" size={18} /></Box>
);

const Bubble = ({ m }) =>
  m.from === "me" ? (
    <Box alignSelf="flex-end" maxW="80%" px="3.5" py="2" rounded="20px" roundedBottomRight="6px" bg="ab.primary" color="white" fontSize="17px">{m.text}</Box>
  ) : (
    <HStack align="flex-end" gap="2" maxW="88%">
      <Avatar />
      <Box px="3.5" py="2.5" rounded="20px" roundedBottomLeft="6px" bg="ab.surface" fontSize="17px" lineHeight="1.45"
        css={{ "& p": { margin: "0 0 6px" }, "& p:last-child": { marginBottom: 0 }, "& ol": { paddingLeft: "20px", margin: "4px 0 6px" } }}>
        {m.typing ? (
          <HStack gap="1.5" h="22px">{[0, 1, 2].map((i) => <Box key={i} w="8px" h="8px" rounded="full" bg="ab.text3" css={{ animation: `dot-bounce 1.2s ${i * 0.16}s infinite` }} />)}</HStack>
        ) : <ReactMarkdown>{m.text}</ReactMarkdown>}
      </Box>
    </HStack>
  );

// AI-Bek: darslikka qo'shimcha yordamchi. Mehmonga — 3 ta bepul savol.
const Ai = observer(() => {
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const scroller = useRef(null);
  const last = learn.chat[learn.chat.length - 1];

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [learn.chat.length, last?.text]);

  const send = () => {
    ask(text);
    setText("");
  };

  const mic = async () => {
    if (!learn.canAskAi() || !(await ensureMic())) return;
    setListening(true);
    await sleep(1800);
    setListening(false);
    ask(AI_SUGGESTIONS[learn.chat.length % AI_SUGGESTIONS.length].text);
  };

  return (
    <Box position="absolute" inset="0" display="flex" flexDirection="column" bg="ab.bg"
      bgImage="linear-gradient(180deg, var(--chakra-colors-ab-wash) 0px, var(--chakra-colors-ab-bg) 320px)">
      {/* Qotib turuvchi navigatsiya paneli; to'liq ekran — tab bar yo'q */}
      <Box pt="var(--sat)" bg="ab.navBar" backdropFilter="blur(24px) saturate(180%)" borderBottomWidth="0.5px" borderColor="ab.separator" zIndex={20}>
        <HStack h="56px" px="3" gap="2.5" position="relative">
          <GlassButton icon="x-outline" label="Yopish" onClick={() => learn.openAi(false)} />
          <HStack position="absolute" left="50%" transform="translateX(-50%)" gap="2.5">
            <Avatar />
            <Box>
              <Text fontSize="17px" fontWeight="600" lineHeight="1.2">AI-Bek</Text>
              <Text fontSize="12px" color="ab.success" lineHeight="1.2">darsga yordamchi</Text>
            </Box>
          </HStack>
        </HStack>
      </Box>

      <Box ref={scroller} flex="1" minH="0" overflowY="auto" className="no-scrollbar" px="4" pt="3" pb="3">
        <GuestBanner kind="ai" mx="0" mb="3" />
        {learn.chat.length === 0 ? (
          <VStack gap="0" pt="2">
            <Img src="child_hello.webp" size={140} css={{ animation: "float-y 4s var(--ease-steady) infinite" }} />
            <Text mt="3" fontSize="22px" fontWeight="700" textAlign="center">Darsda nima tushunarsiz bo'ldi?</Text>
            <Text mt="1" mb="5" fontSize="17px" color="ab.text2" textAlign="center">Yozib so'ra yoki mikrofonni bos</Text>
            <VStack align="stretch" w="full" gap="2">
              {AI_SUGGESTIONS.map((s) => (
                <HStack as="button" key={s.text} onClick={() => ask(s.text)} minH="56px" px="4" gap="3" rounded="16px" bg="ab.surface" textAlign="left" cursor="pointer"
                  _active={{ bg: "ab.surface2" }}>
                  <Text fontSize="22px">{s.emoji}</Text><Text fontSize="16px" flex="1">{s.text}</Text>
                </HStack>
              ))}
            </VStack>
          </VStack>
        ) : (
          <VStack align="stretch" gap="2.5">{learn.chat.map((m) => <Bubble key={m.id} m={m} />)}</VStack>
        )}
      </Box>

      {/* Kiritish paneli — pastki barmoq zonasida */}
      <Box px="3" pt="2" pb="calc(var(--sab) + 12px)" bg="ab.bg">
        {listening ? (
          <HStack h="52px" rounded="26px" bg="ab.surface" justify="center" gap="3"><Wave /><Text fontWeight="600" color="ab.primary">Tinglayapman…</Text></HStack>
        ) : (
          <HStack className="liquid" h="56px" pl="4" pr="1.5" gap="2" rounded="28px">
            <Box as="input" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Savolingni yoz…"
              flex="1" minW="0" bg="transparent" border="0" outline="0" color="ab.text" fontSize="17px" />
            <Box as="button" onClick={text.trim() ? send : mic} aria-label={text.trim() ? "Yuborish" : "Ovoz bilan so'rash"} w="44px" h="44px" rounded="full"
              bg="ab.primary" color="white" display="grid" placeItems="center" cursor="pointer" _active={{ opacity: 0.8 }}>
              {text.trim() ? <IoArrowUp size={22} /> : <Icon name="mic-outline" size={22} />}
            </Box>
          </HStack>
        )}
      </Box>
    </Box>
  );
});

export default Ai;
