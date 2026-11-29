import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import { IoLockClosed } from "react-icons/io5";
import Button from "components/Button";
import { Img } from "components/Icon";
import { Bar } from "components/Progress";
import Screen from "components/Screen";
import useIsDark from "hooks/useIsDark";
import appStore from "store/app.store";
import learn from "store/learn.store";
import { bookById, stepsOf, testOf } from "../data/course";
import { BookArt } from "../components/Common";

const MotionBox = motion.create(Box);
const KIND = { lesson: { label: "Dars", e: "📖" }, test: { label: "Test", e: "🏆" } };
const OFFSETS = [0, 64, 88, 64, 0, -64, -88, -64]; // ilon izi

const stateOf = (s, steps) => {
  if (learn.isDone(s.id)) return "done";
  if (learn.isGuest) return s.free ? "current" : "locked";
  return steps.find((x) => !learn.isDone(x.id))?.id === s.id ? "current" : "locked";
};

// Qadam — ai-bek "lesson road" plitkasi (assets/icons/lesson_screen_icon_*): o'tilgan — ko'k, joriy — katta ko'k, yopiq — kulrang.
const Node = observer(({ s, i, state, onTap }) => {
  const big = state === "current";
  const dark = useIsDark();
  const tile = state === "locked" ? "grey" : "blue";
  const suffix = tile === "grey" && dark ? "_dark" : "";
  const x = OFFSETS[i % OFFSETS.length];
  return (
    <VStack gap="1" position="relative" style={{ transform: `translateX(${x}px)` }} pt={big ? "34px" : "0"}>
      {big && (
        <MotionBox position="absolute" top="-4px" zIndex={3} px="3.5" py="1.5" rounded="12px" bg="ab.surface" color="ab.primary" fontWeight="700" fontSize="14px"
          whiteSpace="nowrap" boxShadow="0 6px 16px rgba(16,24,40,0.12)" animate={{ y: [0, -5, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}>
          {learn.isGuest && s.free ? "Bepul · Boshlash" : "Boshlash"}
          <Box position="absolute" bottom="-5px" left="50%" ml="-5px" w="10px" h="10px" bg="ab.surface" transform="rotate(45deg)" />
        </MotionBox>
      )}
      <Box as="button" onClick={() => onTap(s, state)} aria-label={s.title} position="relative" w={big ? "108px" : "84px"} h={big ? "110px" : "56px"}
        cursor="pointer" _active={{ transform: "translateY(4px) scale(0.97)" }} transition="transform 100ms">
        <Box as="img" src={`/aibek/icons/lesson_screen_icon_${tile}_${big ? "big" : "small"}${suffix}.svg`} alt="" w="full" h="full" draggable={false} />
        <Box position="absolute" left="0" right="0" top={big ? "14px" : "-14px"} display="grid" placeItems="center" pointerEvents="none">
          <Box w={big ? "52px" : "40px"} h={big ? "52px" : "40px"} rounded="full" bg={state === "locked" ? "ab.surface2" : "white"} display="grid" placeItems="center"
            boxShadow="0 4px 10px rgba(16,24,40,0.15)" fontSize={big ? "28px" : "20px"} color="ab.text3"
            css={big ? { animation: "bob 2.4s var(--ease-steady) infinite" } : undefined}>
            {state === "locked" ? <IoLockClosed size={18} /> : state === "done" ? "⭐" : KIND[s.kind].e}
          </Box>
        </Box>
      </Box>
      <Text fontSize="13px" fontWeight="600" color={state === "locked" ? "ab.text3" : "ab.text"} maxW="130px" textAlign="center" lineHeight="1.25">{s.title}</Text>
    </VStack>
  );
});

// Darslik ichi: bolalarga qiziqarli "o'quv yo'li". Asosiy amal — pastda.
const Book = observer(() => {
  const book = bookById(learn.bookId);
  const steps = stepsOf(book);
  const done = steps.filter((s) => learn.isDone(s.id)).length;
  const current = steps.find((s) => stateOf(s, steps) === "current");

  // Dars — 3 qismli ekran (kitob, test, uy vazifasi); bo'lim testi — darrov test.
  const start = (s) => (s.kind === "test"
    ? learn.startSession({ id: s.id, title: s.title, kind: s.kind, free: s.free, color: book.color, content: testOf(book, s) })
    : learn.openLesson(s));
  const tap = (s, state) => {
    if (state === "locked") return learn.isGuest ? learn.askLogin("locked") : appStore.showToast("Avval oldingi qadamni tugating");
    return start(s);
  };

  let idx = -1;
  return (
    <Screen title={book.title} large={false} back={{ onClick: () => learn.closeBook() }}
      footer={current ? (
        <Button onClick={() => start(current)}>Boshlash · {current.title}</Button>
      ) : learn.isGuest ? (
        <Button onClick={() => learn.askLogin("lessons")}>Barcha darslarni ochish</Button>
      ) : null}>
      <HStack mx="4" mt="2" p="4" gap="4" rounded="24px" bg="ab.surface" boxShadow="0 1px 2px rgba(16,24,40,0.05)">
        <BookArt book={book} size={60} />
        <Box flex="1">
          <Text fontSize="13px" color="ab.text2">{book.edition}</Text>
          <HStack mt="2" gap="3">
            <Bar flex="1" h={10} value={done / steps.length} color={book.color} track="ab.surface2" />
            <Text fontSize="14px" fontWeight="700">{done}/{steps.length}</Text>
          </HStack>
        </Box>
      </HStack>

      {book.units.map((u, ui) => (
        <Box key={u.title} mt="6">
          <HStack mx="4" mb="8" p="4" rounded="20px" color="white" bg={book.color} boxShadow={`0 10px 22px color-mix(in srgb, ${book.color} 35%, transparent)`}>
            <Box flex="1">
              <Text fontSize="12.5px" fontWeight="700" opacity={0.85} textTransform="uppercase" letterSpacing="0.4px">{ui + 1}-bo'lim</Text>
              <Text fontSize="19px" fontWeight="700">{u.title.split("·")[1]?.trim() || u.title}</Text>
            </Box>
            <Text fontSize="13px" fontWeight="700" className="liquid" px="3" py="1.5" rounded="full" color="white">
              {u.steps.filter((s) => learn.isDone(s.id)).length}/{u.steps.length}
            </Text>
          </HStack>
          <VStack gap="8" position="relative">
            {u.steps.map((s) => {
              idx += 1;
              const state = stateOf(s, steps);
              return <Node key={s.id} s={s} i={idx} state={state} onTap={tap} />;
            })}
            {ui === 0 && (
              <Img src={done ? "ai_bek_good.webp" : "child_hello.webp"} size={110} position="absolute" top="120px" left="6%" pointerEvents="none"
                css={{ animation: "bob 3.2s var(--ease-steady) infinite" }} />
            )}
          </VStack>
        </Box>
      ))}
    </Screen>
  );
});

export default Book;
