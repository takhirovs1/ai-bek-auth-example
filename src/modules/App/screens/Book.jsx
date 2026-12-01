import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import { IoLockClosed } from "react-icons/io5";
import Button from "components/Button";
import { Img } from "components/Icon";
import { Bar } from "components/Progress";
import Screen from "components/Screen";
import useIsDark from "hooks/useIsDark";
import learn from "store/learn.store";
import { bookById, stepsOf } from "../data/course";
import { BookArt } from "../components/Common";

const MotionBox = motion.create(Box);
const OFFSETS = [0, 64, 88, 64, 0, -64, -88, -64]; // ilon izi

// Holat: done — o'tilgan (ko'k), current — keyingi dars (katta ko'k), open — ochiq (kulrang), locked — mehmon limiti tugagan (qulf).
const stateOf = (s, next) => {
  if (learn.isDone(s.id)) return "done";
  if (!learn.canOpen(s.id)) return "locked";
  return s.id === next?.id ? "current" : "open";
};

// Qadam — ai-bek "lesson road" plitkasi (assets/icons/lesson_screen_icon_*).
const Node = observer(({ s, n, i, state, onTap }) => {
  const big = state === "current";
  const dark = useIsDark();
  const tile = state === "done" || big ? "blue" : "grey";
  const suffix = tile === "grey" && dark ? "_dark" : "";
  const free = learn.isGuest && !learn.guestLessons.includes(s.id) && learn.lessonsLeft > 0;
  return (
    <VStack gap="1" position="relative" style={{ transform: `translateX(${OFFSETS[i % OFFSETS.length]}px)` }} pt={big ? "34px" : "0"}>
      {big && (
        <MotionBox position="absolute" top="-4px" zIndex={3} px="3.5" py="1.5" rounded="12px" bg="ab.surface" color="ab.primary" fontWeight="700" fontSize="14px"
          whiteSpace="nowrap" boxShadow="0 6px 16px rgba(16,24,40,0.12)" animate={{ y: [0, -5, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}>
          {free ? "Bepul · Boshlash" : "Boshlash"}
          <Box position="absolute" bottom="-5px" left="50%" ml="-5px" w="10px" h="10px" bg="ab.surface" transform="rotate(45deg)" />
        </MotionBox>
      )}
      <Box as="button" onClick={() => onTap(s)} aria-label={s.title} position="relative" w={big ? "108px" : "84px"} h={big ? "110px" : "56px"}
        cursor="pointer" _active={{ transform: "translateY(4px) scale(0.97)" }} transition="transform 100ms">
        <Box as="img" src={`/aibek/icons/lesson_screen_icon_${tile}_${big ? "big" : "small"}${suffix}.svg`} alt="" w="full" h="full" draggable={false} />
        <Box position="absolute" left="0" right="0" top={big ? "14px" : "-14px"} display="grid" placeItems="center" pointerEvents="none">
          <Box w={big ? "52px" : "40px"} h={big ? "52px" : "40px"} rounded="full" bg={state === "locked" ? "ab.surface2" : "white"} display="grid" placeItems="center"
            boxShadow="0 4px 10px rgba(16,24,40,0.15)" fontSize={big ? "28px" : "18px"} fontWeight="800" color={state === "locked" ? "ab.text3" : "ab.primary"}
            css={big ? { animation: "bob 2.4s var(--ease-steady) infinite" } : undefined}>
            {state === "locked" ? <IoLockClosed size={18} /> : state === "done" ? "⭐" : big ? "📖" : n}
          </Box>
        </Box>
      </Box>
      <Text fontSize="13px" fontWeight="600" color={state === "locked" ? "ab.text3" : "ab.text"} maxW="130px" textAlign="center" lineHeight="1.25">
        {n}. {s.title}
      </Text>
    </VStack>
  );
});

// Darslik ichi: o'quv yo'li (bo'limlarsiz). Mehmonga 3 ta bepul dars, keyin ro'yxatdan o'tish.
const Book = observer(() => {
  const book = bookById(learn.bookId);
  const steps = stepsOf(book);
  const done = steps.filter((s) => learn.isDone(s.id)).length;
  const next = steps.find((s) => !learn.isDone(s.id) && learn.canOpen(s.id));
  const open = (s) => learn.openLesson(s, book.id);

  return (
    <Screen title={book.title} large={false} back={{ onClick: () => learn.closeBook() }}
      footer={next
        ? <Button onClick={() => open(next)}>Boshlash · {next.title}</Button>
        : learn.isGuest ? <Button onClick={() => learn.askLogin("lessons")}><IoLockClosed /> Davom etish — ro'yxatdan o'ting</Button> : null}>
      <HStack mx="4" mt="2" p="4" gap="4" rounded="24px" bg="ab.surface">
        <BookArt book={book} size={60} />
        <Box flex="1">
          <Text fontSize="13px" color="ab.text2">{book.edition}</Text>
          <HStack mt="2" gap="3">
            <Bar flex="1" h={10} value={done / steps.length} color={book.color} track="ab.surface2" />
            <Text fontSize="14px" fontWeight="700">{Math.min(done + 1, steps.length)}/{steps.length}</Text>
          </HStack>
        </Box>
      </HStack>

      {learn.isGuest && (
        <HStack mx="4" mt="3" p="3" gap="3" rounded="16px" bg="ab.skyBg">
          <Text fontSize="22px">🎁</Text>
          <Text flex="1" fontSize="14px" color="ab.text2">
            {learn.lessonsLeft ? `Mehmon rejimi: yana ${learn.lessonsLeft} ta dars bepul` : "Bepul darslar tugadi — davom etish uchun ro'yxatdan o'ting"}
          </Text>
        </HStack>
      )}

      <VStack gap="8" mt="10" position="relative">
        {steps.map((s, i) => <Node key={s.id} s={s} n={i + 1} i={i} state={stateOf(s, next)} onTap={open} />)}
        <Img src={done ? "ai_bek_good.webp" : "child_hello.webp"} size={110} position="absolute" top="120px" left="6%" pointerEvents="none"
          css={{ animation: "bob 3.2s var(--ease-steady) infinite" }} />
      </VStack>
    </Screen>
  );
});

export default Book;
