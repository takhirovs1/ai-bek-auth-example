import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { AnimatePresence, motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import { useState } from "react";
import { IoCheckmarkCircle, IoCloseCircle } from "react-icons/io5";
import Button from "components/Button";
import Icon, { Img } from "components/Icon";
import { Bar } from "components/Progress";
import learn, { GUEST_LESSON_LIMIT } from "store/learn.store";
import { speak } from "utils/tts";
import AiHint, { hintFor } from "./AiHint";

const MotionBox = motion.create(Box);

// Variant tugmasi — barcha savol turlarida bir xil (≥ 56pt, tanlanganda brend rangi).
const Option = ({ on, children, ...props }) => (
  <Box as="button" w="full" rounded="16px" bg="ab.surface" borderWidth="2px" borderColor={on ? "ab.primary" : "ab.stroke"}
    boxShadow={on ? "0 0 0 3px var(--chakra-colors-ab-primary-tint)" : "none"} cursor="pointer" transition="border-color 120ms, box-shadow 120ms"
    _active={{ transform: "scale(0.98)" }} {...props}>
    {children}
  </Box>
);

const Choice = ({ q, value, onPick, locked }) => (
  <VStack align="stretch" gap="2.5">
    {q.options.map((o) => (
      <Option key={o} on={value === o} onClick={() => !locked && onPick(o)} minH="56px" px="4" textAlign="left">
        <Text fontSize="17px" fontWeight="600">{o}</Text>
      </Option>
    ))}
  </VStack>
);

const Grid = ({ q, value, onPick, locked }) => (
  <Box display="grid" gridTemplateColumns="1fr 1fr" gap="3">
    {q.options.map((o) => (
      <Option key={o.v} on={value === o.v} onClick={() => !locked && onPick(o.v)} h="128px" display="flex" flexDirection="column" alignItems="center" justifyContent="center" gap="1.5">
        <Text fontSize={q.big ? "38px" : "54px"} fontWeight="700" lineHeight="1">{o.e}</Text>
        {o.l && <Text fontSize="15px" fontWeight="600">{o.l}</Text>}
      </Option>
    ))}
  </Box>
);

const Chipw = (props) => (
  <Box as="button" h="48px" px="4" rounded="12px" bg="ab.surface" borderWidth="2px" borderColor="ab.stroke" fontSize="17px" fontWeight="600" cursor="pointer" {...props} />
);

const Words = ({ q, value, onPick, locked }) => {
  const used = value || [];
  return (
    <Box>
      <Box minH="120px" p="3" rounded="16px" bg="ab.surface2" display="flex" flexWrap="wrap" gap="2" alignContent="flex-start">
        {used.map((w, i) => <Chipw key={`${w}${i}`} onClick={() => !locked && onPick(used.filter((_, k) => k !== i))}>{w}</Chipw>)}
      </Box>
      <Box mt="5" display="flex" flexWrap="wrap" gap="2" justifyContent="center">
        {q.bank.map((w, i) => {
          const taken = used.filter((x) => x === w).length > q.bank.slice(0, i).filter((x) => x === w).length;
          return (
            <Chipw key={`${w}${i}`} onClick={() => !taken && !locked && onPick([...used, w])} visibility={taken ? "hidden" : "visible"}>{w}</Chipw>
          );
        })}
      </Box>
    </Box>
  );
};

const isCorrect = (q, v) => (q.type === "words" ? (v || []).join(" ") === q.answer.join(" ") : v === q.answer);
const answerLabel = (q) => {
  if (q.type === "words") return q.answer.join(" ");
  if (q.type === "grid") {
    const o = q.options.find((x) => x.v === q.answer);
    return o?.l || o?.e;
  }
  return q.answer;
};

const Speak = ({ text, lang = "en" }) => (
  <Box as="button" onClick={() => speak(text, lang)} aria-label="Eshitish" w="48px" h="48px" minW="48px" rounded="full" bg="ab.primarySoft" color="ab.primary"
    display="grid" placeItems="center" cursor="pointer" _active={{ opacity: 0.7 }}>
    <Icon name="audio-lines" size={22} />
  </Box>
);

// Natija: mascot, 3 ta ko'rsatkich, bitta asosiy tugma.
const Result = ({ reward, accuracy, guestCount, onDone }) => (
  <VStack h="full" px="5" pt="calc(var(--sat) + 32px)" pb="calc(var(--sab) + 16px)" gap="0">
    <MotionBox flex="1" display="flex" flexDirection="column" alignItems="center" justifyContent="center"
      initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", damping: 15 }}>
      <Box w="220px" h="220px" rounded="full" bg="ab.primarySoft" display="grid" placeItems="center">
        <Img src="homework_success.webp" size={200} css={{ animation: "float-y 3.5s var(--ease-steady) infinite" }} />
      </Box>
      <Text mt="5" fontSize="28px" fontWeight="700" letterSpacing="-0.4px">Barakalla! 🎉</Text>
      <Text mt="1" fontSize="17px" color="ab.text2">Test muvaffaqiyatli tugadi</Text>
    </MotionBox>
    <HStack w="full" gap="2.5" mb="4">
      {[
        { t: "XP", v: `+${reward.xp}`, i: "bolt_big.png" },
        { t: "Tanga", v: `+${reward.coins}`, i: "coin.png" },
        { t: "Aniqlik", v: `${accuracy}%`, i: null },
      ].map((s) => (
        <VStack key={s.t} flex="1" py="3.5" gap="1" rounded="16px" bg="ab.surface">
          <HStack gap="1.5">{s.i ? <Img src={s.i} size={20} /> : <Box color="ab.success"><IoCheckmarkCircle size={20} /></Box>}
            <Text fontSize="20px" fontWeight="700">{s.v}</Text></HStack>
          <Text fontSize="13px" color="ab.text2">{s.t}</Text>
        </VStack>
      ))}
    </HStack>
    {guestCount != null && <Text mb="3" fontSize="15px" color="ab.text2">Bepul darslar: {guestCount} / {GUEST_LESSON_LIMIT}</Text>}
    <Button onClick={onDone}>Davom etish</Button>
  </VStack>
);

// Dars sessiyasi: tushuntirish slaydlari → test (xato savol oxirida qaytadi) → natija.
const Session = observer(({ session }) => {
  const { theory = [], questions } = session.content;
  const [slide, setSlide] = useState(0);
  const [queue, setQueue] = useState(() => questions.map((q, i) => ({ ...q, k: i })));
  const [pos, setPos] = useState(0);
  const [value, setValue] = useState(null);
  const [checked, setChecked] = useState(null);
  const [solved, setSolved] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [finished, setFinished] = useState(false);

  const inTheory = slide < theory.length;
  const total = theory.length + questions.length;
  const progress = (Math.min(slide, theory.length) + solved) / total;
  const q = queue[pos];
  const ready = q && (q.type === "words" ? (value || []).length > 0 : value != null);
  const reward = { xp: 10 + questions.length * 2, coins: 5 + questions.length };
  const accuracy = Math.round((questions.length / (questions.length + mistakes)) * 100);
  const guestCount = learn.isGuest ? Math.min(GUEST_LESSON_LIMIT, learn.done.length + (learn.isDone(session.id) ? 0 : 1)) : null;

  const check = () => {
    const ok = isCorrect(q, value);
    setChecked(ok ? "ok" : "bad");
    if (ok) setSolved((s) => s + 1);
    else {
      setMistakes((m) => m + 1);
      setQueue((qs) => [...qs, { ...q, k: `${q.k}r${qs.length}` }]);
    }
  };
  const next = () => {
    if (pos + 1 >= queue.length) return setFinished(true);
    setPos((p) => p + 1);
    setValue(null);
    setChecked(null);
  };

  return (
    <MotionBox position="absolute" inset="0" zIndex={200} bg="ab.bg" color="ab.text" display="flex" flexDirection="column"
      initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 36, stiffness: 340 }}>
      {finished ? (
        <Result reward={reward} accuracy={accuracy} guestCount={guestCount} onDone={() => learn.finishSession(reward)} />
      ) : (
        <>
          <HStack px="2" pt="calc(var(--sat) + 4px)" h="calc(var(--sat) + 52px)" gap="2">
            <Box as="button" onClick={() => learn.closeSession()} aria-label="Yopish" w="44px" h="44px" display="grid" placeItems="center" color="ab.text2" cursor="pointer">
              <Icon name="x-outline" size={24} />
            </Box>
            <Bar flex="1" h={12} value={progress} color="ab.success" track="ab.surface2" />
            <Box w="44px" />
          </HStack>

          <Box flex="1" minH="0" overflowY="auto" className="no-scrollbar" px="5" pt="3" pb="4">
            <AnimatePresence mode="wait">
              {inTheory ? (
                <MotionBox key={`t${slide}`} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }} transition={{ duration: 0.2 }}>
                  <Text fontSize="13px" fontWeight="600" color="ab.primary" textTransform="uppercase" letterSpacing="0.4px">Dars · {slide + 1}/{theory.length}</Text>
                  <Text mt="1" fontSize="28px" fontWeight="700" letterSpacing="-0.4px">{theory[slide].title}</Text>
                  <Box mt="4" rounded="24px" bg="ab.surface" p="5">
                    <Box h="160px" rounded="18px" bg="ab.primarySoft" display="grid" placeItems="center" mb="4">
                      {theory[slide].img ? <Img src={theory[slide].img} size={140} /> : <Text fontSize="64px">{theory[slide].emoji}</Text>}
                    </Box>
                    <HStack align="flex-start" gap="3">
                      <Text flex="1" fontSize="19px" lineHeight="1.45">{theory[slide].text}</Text>
                      {theory[slide].say && <Speak text={theory[slide].say} lang={theory[slide].lang} />}
                    </HStack>
                  </Box>
                  <HStack mt="4" gap="3" p="3" rounded="16px" bg="ab.skyBg">
                    <Box w="36px" h="36px" minW="36px" rounded="full" bg="ab.primary" color="white" display="grid" placeItems="center"><Icon name="star" size={20} /></Box>
                    <Text fontSize="15px" color="ab.text2">Tushunmasang, AI-Bek'dan so'ra — u oddiy qilib tushuntiradi.</Text>
                  </HStack>
                </MotionBox>
              ) : (
                <MotionBox key={q.k} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }} transition={{ duration: 0.2 }}>
                  <Text fontSize="13px" fontWeight="600" color={String(q.k).includes("r") ? "ab.warning" : "ab.primary"} textTransform="uppercase" letterSpacing="0.4px">
                    {String(q.k).includes("r") ? "Xatoni tuzatamiz" : `Test · ${Math.min(solved + 1, questions.length)}/${questions.length}`}
                  </Text>
                  <HStack mt="1" mb="5" align="flex-start" gap="3">
                    <Text flex="1" fontSize="24px" fontWeight="700" lineHeight="1.25" letterSpacing="-0.3px">{q.prompt}</Text>
                    {q.say && <Speak text={q.say} lang={q.lang} />}
                  </HStack>
                  {q.media && <Text textAlign="center" fontSize="80px" lineHeight="1" mb="5">{q.media}</Text>}
                  {q.type === "choice" && <Choice q={q} value={value} onPick={setValue} locked={!!checked} />}
                  {q.type === "grid" && <Grid q={q} value={value} onPick={setValue} locked={!!checked} />}
                  {q.type === "words" && <Words q={q} value={value} onPick={setValue} locked={!!checked} />}
                  {checked !== "ok" && <Box mt="5"><AiHint question={q.prompt} hint={hintFor(q)} /></Box>}
                </MotionBox>
              )}
            </AnimatePresence>
          </Box>

          {/* Pastki panel — barmoq zonasida */}
          <Box px="4" pt="3" pb="calc(var(--sab) + 12px)" bg={checked === "ok" ? "ab.successSoft" : checked === "bad" ? "ab.errorSoft" : "ab.bg"} transition="background 200ms">
            {checked && (
              <MotionBox mb="3" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
                <HStack gap="2" color={checked === "ok" ? "ab.successText" : "ab.errorText"}>
                  {checked === "ok" ? <IoCheckmarkCircle size={26} /> : <IoCloseCircle size={26} />}
                  <Text fontSize="20px" fontWeight="700">{checked === "ok" ? "To'g'ri!" : "To'g'ri javob:"}</Text>
                </HStack>
                {checked === "bad" && <Text mt="0.5" ml="34px" fontSize="17px" fontWeight="600" color="ab.errorText">{answerLabel(q)}</Text>}
              </MotionBox>
            )}
            {inTheory ? (
              <Button onClick={() => setSlide((s) => s + 1)}>{slide + 1 < theory.length ? "Keyingisi" : "Testni boshlash"}</Button>
            ) : checked ? (
              <Button variant={checked === "ok" ? "success" : "danger"} onClick={next}>Davom etish</Button>
            ) : (
              <Button disabled={!ready} onClick={check}>Tekshirish</Button>
            )}
          </Box>
        </>
      )}
    </MotionBox>
  );
});

export default Session;
