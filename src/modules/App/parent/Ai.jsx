import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { IoArrowUp } from "react-icons/io5";
import Icon, { Img } from "components/Icon";
import { GlassButton } from "components/Screen";
import family from "store/family.store";
import { sleep } from "utils";
import { ChildPicker } from "./Common";
import { PARENT_SUGGESTIONS, childInfo, parentReply } from "./data";

const ask = async (text) => {
  const q = text.trim();
  if (!q) return;
  const info = childInfo(family.childId);
  family.pushChat({ from: "me", text: q, child: info.name });
  const m = family.pushChat({ from: "ai", text: "", typing: true });
  await sleep(650);
  const words = parentReply(q, info).split(/(\s+)/);
  let acc = "";
  family.patchChat(m.id, { typing: false });
  for (const w of words) {
    acc += w;
    family.patchChat(m.id, { text: acc });
    await sleep(w.trim() ? 18 : 0); // eslint-disable-line no-await-in-loop
  }
};

const Avatar = () => (
  <Box w="32px" h="32px" minW="32px" rounded="full" bg="ab.primary" color="white" display="grid" placeItems="center"><Icon name="star" size={18} /></Box>
);

// AI-Bek (ota-ona): farzand haqida savol — javob uning haqiqiy natijalariga asoslanadi.
const ParentAi = observer(() => {
  const [text, setText] = useState("");
  const scroller = useRef(null);
  const info = childInfo(family.childId);
  useEffect(() => { scroller.current?.scrollTo({ top: 1e6, behavior: "smooth" }); }, [family.chat.length, family.chat[family.chat.length - 1]?.text]);
  const send = () => { ask(text); setText(""); };

  return (
    <Box position="absolute" inset="0" display="flex" flexDirection="column" bg="ab.bg"
      bgImage="linear-gradient(180deg, var(--chakra-colors-ab-wash) 0px, var(--chakra-colors-ab-bg) 320px)">
      <Box pt="var(--sat)" bg="ab.navBar" backdropFilter="blur(24px) saturate(180%)" borderBottomWidth="0.5px" borderColor="ab.separator" zIndex={20}>
        <HStack h="56px" px="3" gap="2.5" justify="space-between">
          <GlassButton icon="new-chat" label="Yangi chat" onClick={() => family.clearChat()} />
          <HStack gap="2.5">
            <Avatar />
            <Box>
              <Text fontSize="17px" fontWeight="600" lineHeight="1.2">AI-Bek</Text>
              <Text fontSize="12px" color="ab.success" lineHeight="1.2">ota-ona yordamchisi</Text>
            </Box>
          </HStack>
          <GlassButton icon="x-outline" label="Yopish" onClick={() => family.openAi(false)} />
        </HStack>
      </Box>

      <Box ref={scroller} flex="1" minH="0" overflowY="auto" className="no-scrollbar" px="4" pt="3" pb="3">
        <HStack justify="center" mb="3"><ChildPicker /></HStack>
        {family.chat.length === 0 ? (
          <VStack gap="0" pt="1">
            <Img src="ai_bek_good.webp" size={120} css={{ animation: "float-y 4s var(--ease-steady) infinite" }} />
            <Text mt="3" fontSize="22px" fontWeight="700" textAlign="center">{info.name} haqida so'rang</Text>
            <Text mt="1" mb="5" fontSize="16px" color="ab.text2" textAlign="center">Javoblar uning darslar, test va uy vazifalari natijalariga asoslanadi</Text>
            <VStack align="stretch" w="full" gap="2">
              {PARENT_SUGGESTIONS.map((s) => (
                <HStack as="button" key={s.text} onClick={() => ask(s.text)} minH="56px" px="4" gap="3" rounded="16px" bg="ab.surface" textAlign="left" cursor="pointer" _active={{ bg: "ab.surface2" }}>
                  <Text fontSize="22px">{s.emoji}</Text><Text fontSize="16px" flex="1">{s.text}</Text>
                </HStack>
              ))}
            </VStack>
          </VStack>
        ) : (
          <VStack align="stretch" gap="2.5">
            {family.chat.map((m) => (m.from === "me" ? (
              <VStack key={m.id} alignSelf="flex-end" align="flex-end" gap="1" maxW="80%">
                <Text fontSize="11.5px" color="ab.text3">{m.child} haqida</Text>
                <Box px="3.5" py="2" rounded="20px" roundedBottomRight="6px" bg="ab.primary" color="white" fontSize="16px">{m.text}</Box>
              </VStack>
            ) : (
              <HStack key={m.id} align="flex-end" gap="2" maxW="90%">
                <Avatar />
                <Box px="3.5" py="2.5" rounded="20px" roundedBottomLeft="6px" bg="ab.surface" fontSize="16px" lineHeight="1.45"
                  css={{ "& p": { margin: "0 0 6px" }, "& p:last-child": { marginBottom: 0 }, "& ol, & ul": { paddingLeft: "20px", margin: "4px 0 6px" }, "& ol": { listStyle: "decimal" }, "& ul": { listStyle: "disc" } }}>
                  {m.typing ? (
                    <HStack gap="1.5" h="22px">{[0, 1, 2].map((i) => <Box key={i} w="8px" h="8px" rounded="full" bg="ab.text3" css={{ animation: `dot-bounce 1.2s ${i * 0.16}s infinite` }} />)}</HStack>
                  ) : <ReactMarkdown>{m.text}</ReactMarkdown>}
                </Box>
              </HStack>
            )))}
          </VStack>
        )}
      </Box>

      <Box px="3" pt="2" pb="calc(var(--sab) + 12px)" bg="ab.bg">
        <HStack className="liquid" h="60px" pl="4" pr="1.5" gap="1.5" rounded="30px">
          <Box as="input" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && text.trim() && send()}
            placeholder={`${info.name} haqida so'rang…`} flex="1" minW="0" bg="transparent" border="0" outline="0" color="ab.text" fontSize="17px" />
          <Box as="button" onClick={send} disabled={!text.trim()} aria-label="Yuborish" w="46px" h="46px" rounded="full" bg={text.trim() ? "ab.primary" : "ab.surface2"}
            color={text.trim() ? "white" : "ab.text3"} display="grid" placeItems="center" cursor="pointer">
            <IoArrowUp size={22} />
          </Box>
        </HStack>
      </Box>
    </Box>
  );
});

export default ParentAi;
