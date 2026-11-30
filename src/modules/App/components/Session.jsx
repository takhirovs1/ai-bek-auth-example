import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { AnimatePresence, motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { IoCheckmarkCircle, IoCloseCircle } from "react-icons/io5";
import Button from "components/Button";
import Icon, { Img } from "components/Icon";
import { Bar } from "components/Progress";
import learn from "store/learn.store";
import { speak } from "utils/tts";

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

// Natija: mascot va ko'rsatkichlar. Testda XP va tanga yo'q — faqat natija (Fanlar bo'yicha tahlilga yoziladi).
// Kunlik challenge — har to'g'ri javob uchun BekCoin.
const Result = ({ challenge, correct, total, accuracy, onDone }) => {
  const tiles = challenge
    ? [{ t: "BekCoin", v: `+${correct * 10}`, i: "coin.png" }, { t: "To'g'ri", v: `${correct}/${total}` }, { t: "Aniqlik", v: `${accuracy}%` }]
    : [{ t: "To'g'ri", v: `${correct}/${total}` }, { t: "Xatolar", v: `${total - correct}` }, { t: "Aniqlik", v: `${accuracy}%` }];
  const good = accuracy >= 50;
  return (
    <VStack h="full" px="5" pt="calc(var(--sat) + 32px)" pb="calc(var(--sab) + 16px)" gap="0" color="white" position="relative" overflow="hidden"
      bg={good ? "ab.success" : "ab.warning"}
      bgImage={good ? "linear-gradient(170deg, #47CD89 0%, #17B26A 55%, #067647 100%)" : "linear-gradient(170deg, #FDB022 0%, #F79009 60%, #B54708 100%)"}>
      {good && ["🎉", "⭐", "✨", "🎊", "⭐", "✨"].map((e, i) => (
        <MotionBox key={i} position="absolute" top={`${8 + (i % 3) * 9}%`} left={`${8 + i * 15}%`} fontSize="26px"
          initial={{ y: -30, opacity: 0, rotate: -20 }} animate={{ y: 0, opacity: 1, rotate: 0 }} transition={{ delay: 0.15 + i * 0.08, type: "spring" }}>{e}</MotionBox>
      ))}
      <MotionBox flex="1" display="flex" flexDirection="column" alignItems="center" justifyContent="center"
        initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", damping: 15 }}>
        <Box w="220px" h="220px" rounded="full" bg="whiteAlpha.300" className="liquid" display="grid" placeItems="center">
          <Img src={good ? "homework_success.webp" : "ai_bek_sad.png"} size={190} css={{ animation: "float-y 3.5s var(--ease-steady) infinite" }} />
        </Box>
        <Text mt="5" fontSize="30px" fontWeight="800" letterSpacing="-0.4px">{good ? "Barakalla! 🎉" : "Yana urinib ko'r!"}</Text>
        <Text mt="1" fontSize="17px" opacity={0.92} textAlign="center">
          {challenge ? "Kunlik challenge tugadi" : "Test tugadi · natija «Fanlar bo'yicha tahlil»da"}
        </Text>
      </MotionBox>
      <HStack w="full" gap="2.5" mb="4">
        {tiles.map((t) => (
          <VStack key={t.t} flex="1" py="3.5" gap="1" rounded="18px" className="liquid" bg="whiteAlpha.200">
            <HStack gap="1.5">{t.i ? <Img src={t.i} size={20} /> : null}<Text fontSize="22px" fontWeight="800">{t.v}</Text></HStack>
            <Text fontSize="13px" opacity={0.9}>{t.t}</Text>
          </VStack>
        ))}
      </HStack>
      <Button variant="tinted" color={good ? "ab.successText" : "ab.warningText"} onClick={onDone}>Davom etish</Button>
    </VStack>
  );
};

const QUESTION_TIME = 90; // challenge: har savolga 1:30

// Test / kunlik challenge sessiyasi. Testda AI yordami yo'q.
// Test: xato savol oxirida qaytadi. Challenge: vaqtli, har savol bir marta.
const Session = observer(({ session }) => {
  const challenge = session.kind === "challenge";
  const { questions } = session.content;
  const [queue, setQueue] = useState(() => questions.map((q, i) => ({ ...q, k: i })));
  const [pos, setPos] = useState(0);
  const [value, setValue] = useState(null);
  const [checked, setChecked] = useState(null);
  const [solved, setSolved] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [finished, setFinished] = useState(false);
  const [left, setLeft] = useState(QUESTION_TIME);

  const total = questions.length;
  const q = queue[pos];
  const correct = challenge ? solved : Math.max(0, total - mistakes);
  const accuracy = Math.round((correct / total) * 100);
  const progress = challenge ? pos / total : solved / total;

  // Avto-tekshirish: javob belgilanishi bilan tekshiriladi va bir oz kutib keyingisiga o'tadi.
  const check = (timeout, v = value) => {
    const ok = !timeout && isCorrect(q, v);
    setChecked(ok ? "ok" : "bad");
    if (ok) setSolved((n) => n + 1);
    else {
      setMistakes((m) => m + 1);
      if (!challenge) setQueue((qs) => [...qs, { ...q, k: `${q.k}r${qs.length}` }]);
    }
  };
  const pick = (v) => {
    if (checked) return;
    setValue(v);
    if (q.type !== "words" || v.length === q.answer.length) check(false, v);
  };

  useEffect(() => {
    if (!checked) return undefined;
    const t = setTimeout(next, checked === "ok" ? 900 : 1700);
    return () => clearTimeout(t);
  }, [checked]); // eslint-disable-line react-hooks/exhaustive-deps

  const next = () => {
    if (pos + 1 >= queue.length) return setFinished(true);
    setPos((p) => p + 1);
    setValue(null);
    setChecked(null);
    setLeft(QUESTION_TIME);
    return null;
  };

  // Challenge taymeri: vaqt tugasa — javob xato hisoblanadi.
  useEffect(() => {
    if (!challenge || checked || finished) return undefined;
    if (left <= 0) { check(true); return undefined; }
    const t = setTimeout(() => setLeft((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [challenge, checked, finished, left]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <MotionBox position="absolute" inset="0" zIndex={200} bg="ab.bg" color="ab.text" display="flex" flexDirection="column"
      initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 36, stiffness: 340 }}>
      {finished ? (
        <Result challenge={challenge} correct={correct} total={total} accuracy={accuracy}
          onDone={() => learn.finishSession({ correct, total, mistakes })} />
      ) : (
        <>
          <HStack px="2" pt="calc(var(--sat) + 4px)" h="calc(var(--sat) + 52px)" gap="2">
            <Box as="button" onClick={() => learn.closeSession()} aria-label="Yopish" w="44px" h="44px" display="grid" placeItems="center" color="ab.text2" cursor="pointer">
              <Icon name="x-outline" size={24} />
            </Box>
            <Bar flex="1" h={12} value={progress} color="ab.success" track="ab.surface2" />
            {challenge ? (
              <Text w="56px" textAlign="right" pr="2" fontSize="17px" fontWeight="700" color={left <= 15 ? "ab.error" : "ab.primary"}>
                {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
              </Text>
            ) : <Box w="44px" />}
          </HStack>

          <Box flex="1" minH="0" overflowY="auto" className="no-scrollbar" px="5" pt="3" pb="4">
            <AnimatePresence mode="wait">
              {(
                <MotionBox key={q.k} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }} transition={{ duration: 0.2 }}>
                  <Text fontSize="13px" fontWeight="600" color={String(q.k).includes("r") ? "ab.warning" : "ab.primary"} textTransform="uppercase" letterSpacing="0.4px">
                    {String(q.k).includes("r") ? "Xatoni tuzatamiz" : challenge ? `Kunlik challenge · ${pos + 1}/${total}` : `Test · ${Math.min(solved + 1, total)}/${total}`}
                  </Text>
                  <HStack mt="1" mb="5" align="flex-start" gap="3">
                    <Text flex="1" fontSize="24px" fontWeight="700" lineHeight="1.25" letterSpacing="-0.3px">{q.prompt}</Text>
                    {q.say && <Speak text={q.say} lang={q.lang} />}
                  </HStack>
                  {q.media && <Text textAlign="center" fontSize="80px" lineHeight="1" mb="5">{q.media}</Text>}
                  {q.type === "choice" && <Choice q={q} value={value} onPick={pick} locked={!!checked} />}
                  {q.type === "grid" && <Grid q={q} value={value} onPick={pick} locked={!!checked} />}
                  {q.type === "words" && <Words q={q} value={value} onPick={pick} locked={!!checked} />}
                </MotionBox>
              )}
            </AnimatePresence>
          </Box>

          {/* Pastki panel — barmoq zonasida */}
          <Box px="4" pt="3" pb="calc(var(--sab) + 12px)" bg={checked === "ok" ? "ab.successSoft" : checked === "bad" ? "ab.errorSoft" : "ab.bg"} transition="background 200ms">
            {checked ? (
              <MotionBox minH="54px" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
                <HStack gap="2" color={checked === "ok" ? "ab.successText" : "ab.errorText"}>
                  {checked === "ok" ? <IoCheckmarkCircle size={26} /> : <IoCloseCircle size={26} />}
                  <Text fontSize="20px" fontWeight="700">{checked === "ok" ? "To'g'ri!" : "To'g'ri javob:"}</Text>
                </HStack>
                {checked === "bad" && <Text mt="0.5" ml="34px" fontSize="17px" fontWeight="600" color="ab.errorText">{answerLabel(q)}</Text>}
              </MotionBox>
            ) : (
              <Text minH="54px" display="flex" alignItems="center" justifyContent="center" fontSize="15px" color="ab.text3">
                {q?.type === "words" ? "So'zlarni tartib bilan tanlang — o'zi tekshiriladi" : "Javobni belgilang — o'zi tekshiriladi"}
              </Text>
            )}
          </Box>
        </>
      )}
    </MotionBox>
  );
});

export default Session;
