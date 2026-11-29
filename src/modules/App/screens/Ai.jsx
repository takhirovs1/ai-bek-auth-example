import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { AnimatePresence, motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { IoArrowUp, IoClose, IoMicOff } from "react-icons/io5";
import Button from "components/Button";
import Icon, { Img } from "components/Icon";
import { Wave } from "components/Progress";
import { GlassButton } from "components/Screen";
import device from "store/device.store";
import learn from "store/learn.store";
import { sleep } from "utils";
import { AI_SUGGESTIONS, aiReply } from "../data/course";
import { GuestBanner } from "../components/Common";

const MotionBox = motion.create(Box);
const TEXT_PX = [13, 15, 17, 19, 22]; // Chat sozlamalari → Matn o'lchami

const ask = async (text, attachment) => {
  const q = text.trim() || (attachment ? "Shu rasmni tushuntirib ber" : "");
  if (!q || !learn.canAskAi()) return;
  if (!learn.chatId) learn.setFlag("chatId", `c${Date.now()}`);
  learn.pushChat({ from: "me", text: q, attachment });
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

const Avatar = ({ size = 32 }) => (
  <Box w={`${size}px`} h={`${size}px`} minW={`${size}px`} rounded="full" bg="ab.primary" color="white" display="grid" placeItems="center">
    <Icon name="star" size={size * 0.56} />
  </Box>
);

const Bubble = observer(({ m }) => {
  const fs = `${TEXT_PX[learn.textSize]}px`;
  return m.from === "me" ? (
    <VStack alignSelf="flex-end" align="flex-end" gap="1.5" maxW="80%">
      {m.attachment && (
        <Box w="150px" h="110px" rounded="16px" bg="ab.surface" display="grid" placeItems="center" fontSize="44px" boxShadow="0 1px 3px rgba(16,24,40,0.08)">{m.attachment.emoji}</Box>
      )}
      <Box px="3.5" py="2" rounded="20px" roundedBottomRight="6px" bg="ab.primary" color="white" fontSize={fs}>{m.text}</Box>
    </VStack>
  ) : (
    <HStack align="flex-end" gap="2" maxW="88%">
      <Avatar />
      <Box px="3.5" py="2.5" rounded="20px" roundedBottomLeft="6px" bg="ab.surface" fontSize={fs} lineHeight="1.45"
        css={{ "& p": { margin: "0 0 6px" }, "& p:last-child": { marginBottom: 0 }, "& ol": { paddingLeft: "20px", margin: "4px 0 6px" } }}>
        {m.typing ? (
          <HStack gap="1.5" h="22px">{[0, 1, 2].map((i) => <Box key={i} w="8px" h="8px" rounded="full" bg="ab.text3" css={{ animation: `dot-bounce 1.2s ${i * 0.16}s infinite` }} />)}</HStack>
        ) : <ReactMarkdown>{m.text}</ReactMarkdown>}
      </Box>
    </HStack>
  );
});

// ---------- Yon panel: chat tarixi ----------
const Drawer = observer(() => {
  const [q, setQ] = useState("");
  const list = learn.history.filter((h) => h.title.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <AnimatePresence>
      {learn.aiDrawer && (
        <Box key="drawer" position="absolute" inset="0" zIndex={40}>
          <MotionBox position="absolute" inset="0" bg="ab.scrim" onClick={() => learn.setAiDrawer(false)}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <MotionBox position="absolute" top="0" bottom="0" left="0" w="82%" bg="ab.bg" display="flex" flexDirection="column" pt="var(--sat)" pb="calc(var(--sab) + 12px)"
            boxShadow="8px 0 30px rgba(0,0,0,0.18)" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", damping: 36, stiffness: 360 }}>
            <HStack h="56px" px="4" justify="space-between">
              <HStack gap="2.5"><Avatar size={34} /><Text fontSize="22px" fontWeight="700">AI-Bek</Text></HStack>
              <GlassButton icon="x-outline" label="Yopish" onClick={() => learn.setAiDrawer(false)} />
            </HStack>
            <HStack mx="4" mt="2" h="44px" px="3" gap="2" rounded="12px" bg="ab.surface" color="ab.text3">
              <Icon name="search-outline" size={18} />
              <Box as="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Qidiruv" flex="1" bg="transparent" border="0" outline="0" color="ab.text" fontSize="17px" />
            </HStack>
            <Text mx="5" mt="5" mb="1.5" fontSize="13px" color="ab.text2" textTransform="uppercase" letterSpacing="0.4px">Sizning chatlaringiz</Text>
            <Box flex="1" minH="0" overflowY="auto" className="no-scrollbar" px="2">
              {list.map((h) => (
                <HStack as="button" key={h.id} onClick={() => learn.openChat(h.id)} w="full" minH="56px" px="3" gap="3" rounded="12px" textAlign="left" cursor="pointer"
                  bg={learn.chatId === h.id ? "ab.primaryTint" : "transparent"} _active={{ bg: "ab.surface2" }}>
                  <Icon name="message-question" size={20} color="ab.text3" />
                  <Box flex="1" minW="0"><Text fontSize="16px" truncate>{h.title}</Text><Text fontSize="12.5px" color="ab.text3">{h.date}</Text></Box>
                </HStack>
              ))}
              {!list.length && <Text px="3" py="4" fontSize="15px" color="ab.text3">Hech narsa topilmadi</Text>}
            </Box>
            <HStack px="4" pt="3" gap="2.5">
              <Button onClick={() => learn.newChat()}><Icon name="new-chat" size={20} /> Yangi chat</Button>
              <GlassButton icon="settings-gear" label="Chat sozlamalari" w="52px" h="52px" onClick={() => { learn.setAiDrawer(false); learn.openAi(false); learn.setTab("profile"); learn.push("chatsettings"); }} />
            </HStack>
          </MotionBox>
        </Box>
      )}
    </AnimatePresence>
  );
});

// ---------- "+" menyusi (Grok uslubidagi shisha popover) ----------
const ATTACH = [
  { id: "camera", icon: "camera", label: "Kamera", emoji: "📷" },
  { id: "photo", icon: "image-03", label: "Rasm yoki video", emoji: "🖼️" },
  { id: "file", icon: "file", label: "Fayllar", emoji: "📄" },
  { id: "page", icon: "book-opened", label: "Darslik sahifasi", emoji: "📖", divider: true },
  { id: "hw", icon: "pencil-outline", label: "Uy vazifasi", emoji: "✏️" },
];

const AttachMenu = ({ open, onPick, onClose }) => (
  <AnimatePresence>
    {open && (
      <>
        <Box key="shade" position="absolute" inset="0" zIndex={25} onClick={onClose} />
        <MotionBox key="menu" position="absolute" left="3" bottom="calc(var(--sab) + 80px)" zIndex={30} w="250px" p="2" rounded="28px" className="liquid"
          transformOrigin="bottom left" initial={{ opacity: 0, scale: 0.85, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 8 }}
          transition={{ type: "spring", damping: 26, stiffness: 380 }}>
          {ATTACH.map((a) => (
            <Box key={a.id}>
              {a.divider && <Box mx="3" my="1" h="0.5px" bg="ab.separator" />}
              <HStack as="button" onClick={() => onPick(a)} w="full" h="52px" px="2" gap="3" rounded="18px" textAlign="left" cursor="pointer" _active={{ bg: "ab.primaryTint" }}>
                <Box w="38px" h="38px" rounded="full" bg="ab.surface2" display="grid" placeItems="center" color="ab.text"><Icon name={a.icon} size={20} /></Box>
                <Text fontSize="17px" fontWeight="500">{a.label}</Text>
              </HStack>
            </Box>
          ))}
        </MotionBox>
      </>
    )}
  </AnimatePresence>
);

// ---------- Jonli ovozli suhbat (demo: ovoz chiqmaydi, faqat vizual) ----------
const LIVE_SCRIPT = [
  { phase: "listen", text: "Salom AI-Bek, 7 dan keyingi natural son qaysi?", ms: 2600 },
  { phase: "think", text: "", ms: 1200 },
  { phase: "speak", text: "Ajoyib savol! 7 dan keyingi natural son — 8. Natural sonlar birma-bir oshib boradi: 6, 7, 8, 9…", ms: 4200 },
  { phase: "listen", text: "Rahmat! 0 ham natural sonmi?", ms: 2400 },
  { phase: "think", text: "", ms: 1100 },
  { phase: "speak", text: "Yo'q, 0 natural son emas — biz narsalarni 1 dan boshlab sanaymiz.", ms: 3800 },
];
const PHASE = { listen: "Tinglayapman…", think: "O'ylayapman…", speak: "AI-Bek gapiryapti" };

const LiveVoice = observer(() => {
  const [i, setI] = useState(0);
  const [muted, setMuted] = useState(false);
  const step = LIVE_SCRIPT[i % LIVE_SCRIPT.length];
  useEffect(() => {
    const t = setTimeout(() => setI((x) => x + 1), step.ms);
    return () => clearTimeout(t);
  }, [i, step.ms]);
  const speaking = step.phase === "speak";
  const scale = useMemo(() => (step.phase === "listen" ? [1, 1.12, 1] : speaking ? [1, 1.06, 0.98, 1.08, 1] : [1, 1.02, 1]), [step.phase, speaking]);
  return (
    <MotionBox position="absolute" inset="0" zIndex={60} display="flex" flexDirection="column" color="white"
      bg="ab.primary" bgImage="radial-gradient(120% 80% at 50% 30%, #6F8DFF 0%, #4065F4 45%, #1B2A8F 100%)"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
      <HStack pt="calc(var(--sat) + 8px)" px="4" justify="space-between">
        <HStack className="liquid" h="34px" px="3" gap="2" rounded="full">
          <Box w="8px" h="8px" rounded="full" bg="#47CD89" css={{ animation: "blink 1.4s infinite" }} />
          <Text fontSize="13px" fontWeight="600">Jonli suhbat · demo</Text>
        </HStack>
        <Text fontSize="13px" opacity={0.8}>Ovoz chiqmaydi</Text>
      </HStack>

      <VStack flex="1" justify="center" gap="6" px="6">
        <Box position="relative" w="220px" h="220px" display="grid" placeItems="center">
          {[0, 1, 2].map((k) => (
            <Box key={k} position="absolute" inset="0" rounded="full" bg="whiteAlpha.300"
              css={{ animation: step.phase === "think" ? "none" : `speak-ring ${speaking ? 1.4 : 2}s var(--ease-dolly) ${k * 0.45}s infinite` }} />
          ))}
          <MotionBox w="180px" h="180px" rounded="full" bg="whiteAlpha.300" className="liquid" display="grid" placeItems="center"
            animate={{ scale }} transition={{ duration: speaking ? 0.9 : 1.6, repeat: Infinity }}>
            <Img src={speaking ? "ai_bek_good.webp" : "child_hello.webp"} size={150} />
          </MotionBox>
        </Box>
        <VStack gap="2" minH="140px">
          <HStack gap="2.5">
            {step.phase === "think"
              ? <HStack gap="1.5">{[0, 1, 2].map((k) => <Box key={k} w="9px" h="9px" rounded="full" bg="white" css={{ animation: `dot-bounce 1.2s ${k * 0.16}s infinite` }} />)}</HStack>
              : <Wave bars={18} color="white" h={22} />}
            <Text fontSize="17px" fontWeight="700">{muted && step.phase === "listen" ? "Mikrofon o'chiq" : PHASE[step.phase]}</Text>
          </HStack>
          <AnimatePresence mode="wait">
            <MotionBox key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
              <Text fontSize={step.phase === "listen" ? "17px" : "20px"} fontWeight={step.phase === "listen" ? "500" : "600"} textAlign="center" lineHeight="1.4"
                opacity={step.phase === "listen" ? 0.8 : 1}>
                {step.phase === "listen" ? `«${step.text}»` : step.text}
              </Text>
            </MotionBox>
          </AnimatePresence>
        </VStack>
      </VStack>

      <HStack justify="center" gap="8" pb="calc(var(--sab) + 28px)">
        <VStack gap="1.5">
          <Box as="button" onClick={() => setMuted((m) => !m)} aria-label="Mikrofon" className="liquid" w="68px" h="68px" rounded="full" display="grid" placeItems="center" color="white" cursor="pointer">
            {muted ? <IoMicOff size={28} /> : <Icon name="mic-outline" size={28} />}
          </Box>
          <Text fontSize="12.5px" opacity={0.85}>{muted ? "Yoqish" : "O'chirish"}</Text>
        </VStack>
        <VStack gap="1.5">
          <Box as="button" onClick={() => learn.setLiveVoice(false)} aria-label="Tugatish" w="68px" h="68px" rounded="full" bg="ab.error" display="grid" placeItems="center" color="white"
            cursor="pointer" boxShadow="0 10px 24px rgba(240,68,56,0.45)"><IoClose size={32} /></Box>
          <Text fontSize="12.5px" opacity={0.85}>Tugatish</Text>
        </VStack>
      </HStack>
    </MotionBox>
  );
});

// AI-Bek: to'liq ekran. Chap — chat tarixi, "+" — biriktirish, mikrofon va jonli ovozli suhbat.
const Ai = observer(() => {
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [menu, setMenu] = useState(false);
  const [attachment, setAttachment] = useState(null);
  const scroller = useRef(null);
  const last = learn.chat[learn.chat.length - 1];

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [learn.chat.length, last?.text]);

  const send = () => {
    ask(text, attachment);
    setText("");
    setAttachment(null);
  };

  const mic = async () => {
    if (!learn.canAskAi() || !(await ensureMic())) return;
    setListening(true);
    await sleep(1800);
    setListening(false);
    ask(AI_SUGGESTIONS[learn.chat.length % AI_SUGGESTIONS.length].text);
  };

  const live = async () => {
    if (!learn.canAskAi() || !(await ensureMic())) return;
    learn.setLiveVoice(true);
  };

  const pick = (a) => {
    setMenu(false);
    setAttachment(a);
  };

  const canSend = text.trim() || attachment;

  return (
    <Box position="absolute" inset="0" display="flex" flexDirection="column" bg="ab.bg"
      bgImage="linear-gradient(180deg, var(--chakra-colors-ab-wash) 0px, var(--chakra-colors-ab-bg) 320px)">
      <Box pt="var(--sat)" bg="ab.navBar" backdropFilter="blur(24px) saturate(180%)" borderBottomWidth="0.5px" borderColor="ab.separator" zIndex={20}>
        <HStack h="56px" px="3" gap="2.5" position="relative" justify="space-between">
          <GlassButton icon="menu-fries" label="Chatlar tarixi" onClick={() => learn.setAiDrawer(true)} />
          <HStack position="absolute" left="50%" transform="translateX(-50%)" gap="2.5">
            <Avatar />
            <Box>
              <Text fontSize="17px" fontWeight="600" lineHeight="1.2">AI-Bek</Text>
              <Text fontSize="12px" color="ab.success" lineHeight="1.2">darsga yordamchi</Text>
            </Box>
          </HStack>
          <GlassButton icon="x-outline" label="Yopish" onClick={() => learn.openAi(false)} />
        </HStack>
      </Box>

      <Box ref={scroller} flex="1" minH="0" overflowY="auto" className="no-scrollbar" px="4" pt="3" pb="3">
        <GuestBanner kind="ai" mx="0" mb="3" />
        {learn.chat.length === 0 ? (
          <VStack gap="0" pt="2">
            <Img src="child_hello.webp" size={140} css={{ animation: "float-y 4s var(--ease-steady) infinite" }} />
            <Text mt="3" fontSize="22px" fontWeight="700" textAlign="center">Darsda nima tushunarsiz bo'ldi?</Text>
            <Text mt="1" mb="5" fontSize="17px" color="ab.text2" textAlign="center">Yoz, rasm yubor yoki jonli gaplash</Text>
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

      {/* Kiritish paneli — Grok uslubi: "+" · matn · mikrofon · jonli ovoz */}
      <Box px="3" pt="2" pb="calc(var(--sab) + 12px)" bg="ab.bg">
        {attachment && (
          <HStack mb="2" ml="1" w="fit-content" h="40px" pl="2" pr="1" gap="2" rounded="12px" bg="ab.surface">
            <Text fontSize="20px">{attachment.emoji}</Text>
            <Text fontSize="14px" fontWeight="600">{attachment.label}</Text>
            <Box as="button" onClick={() => setAttachment(null)} aria-label="Olib tashlash" w="32px" h="32px" display="grid" placeItems="center" color="ab.text3" cursor="pointer">
              <IoClose size={18} />
            </Box>
          </HStack>
        )}
        {listening ? (
          <HStack h="60px" rounded="30px" bg="ab.surface" justify="center" gap="3"><Wave /><Text fontWeight="600" color="ab.primary">Tinglayapman…</Text></HStack>
        ) : (
          <HStack className="liquid" h="60px" pl="1.5" pr="1.5" gap="1.5" rounded="30px">
            <Box as="button" onClick={() => setMenu((v) => !v)} aria-label="Biriktirish" w="46px" h="46px" rounded="full" display="grid" placeItems="center" cursor="pointer"
              color="ab.text" fontSize="28px" fontWeight="300" transform={menu ? "rotate(45deg)" : "none"} transition="transform 160ms">+</Box>
            <Box as="input" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && canSend && send()} placeholder="Savolingni yoz…"
              flex="1" minW="0" bg="transparent" border="0" outline="0" color="ab.text" fontSize="17px" />
            {canSend ? (
              <Box as="button" onClick={send} aria-label="Yuborish" w="46px" h="46px" rounded="full" bg="ab.primary" color="white" display="grid" placeItems="center" cursor="pointer">
                <IoArrowUp size={22} />
              </Box>
            ) : (
              <>
                <Box as="button" onClick={mic} aria-label="Ovoz bilan yozish" w="46px" h="46px" rounded="full" bg="ab.surface2" color="ab.text" display="grid" placeItems="center" cursor="pointer">
                  <Icon name="mic-outline" size={21} />
                </Box>
                <Box as="button" onClick={live} aria-label="Jonli ovozli suhbat" w="46px" h="46px" rounded="full" bg="ab.primary" color="white" display="grid" placeItems="center"
                  cursor="pointer" boxShadow="0 6px 14px rgba(64,101,244,0.4)">
                  <Icon name="audio-lines" size={22} />
                </Box>
              </>
            )}
          </HStack>
        )}
      </Box>

      <AttachMenu open={menu} onPick={pick} onClose={() => setMenu(false)} />
      <Drawer />
      <AnimatePresence>{learn.liveVoice && <LiveVoice key="live" />}</AnimatePresence>
    </Box>
  );
});

export default Ai;
