import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { AnimatePresence, motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import { useState } from "react";
import { IoCheckmark, IoCheckmarkCircle } from "react-icons/io5";
import Button from "components/Button";
import Icon, { Img } from "components/Icon";
import Screen, { GlassButton } from "components/Screen";
import appStore from "store/app.store";
import learn from "store/learn.store";
import AiHint, { hintFor } from "../components/AiHint";
import { bookById, contentFor, stepsOf, testOf } from "../data/course";

const MotionBox = motion.create(Box);

// Darslik sahifasi ("qog'oz") — kunduzi ham, kechasi ham oq, xuddi kitobdagidek.
export const BookPage = ({ page, compact }) => (
  <Box bg="#FFFFFF" color="#1D2433" rounded={compact ? "12px" : "18px"} overflow="hidden" boxShadow="0 10px 30px rgba(16,24,40,0.12)">
    <HStack px="4" py="2.5" bg={page.color} color="white" justify="space-between">
      <Text fontSize="13px" fontWeight="700" letterSpacing="0.3px">{page.section}</Text>
      <Text fontSize="13px" fontWeight="700">{page.no}-bet</Text>
    </HStack>
    <VStack align="stretch" gap="3.5" p="4">
      {page.blocks.map((b, i) => {
        if (b.type === "rule") {
          return (
            <Box key={i} p="3" rounded="12px" bg={`color-mix(in srgb, ${page.color} 10%, white)`} borderLeftWidth="4px" borderColor={page.color}>
              <Text fontSize="15px" fontWeight="700" color={page.color}>{b.title}</Text>
              <Text mt="1" fontSize="14px" lineHeight="1.45">{b.text}</Text>
            </Box>
          );
        }
        if (b.type === "words") {
          return (
            <Box key={i} p="2.5" rounded="12px" borderWidth="2px" borderColor={`color-mix(in srgb, ${page.color} 45%, white)`} display="flex" flexWrap="wrap" gap="1.5 3">
              {b.items.map((w) => <Text key={w} fontSize="13px"><b>{w.split(" ")[0]}</b> {w.split(" ").slice(1).join(" ")}</Text>)}
            </Box>
          );
        }
        return (
          <Box key={i}>
            <HStack align="flex-start" gap="2">
              <Box w="24px" h="24px" minW="24px" rounded="full" bg={page.color} color="white" fontSize="13px" fontWeight="800" display="grid" placeItems="center">{b.n}</Box>
              <Text fontSize="15px" fontWeight="600" lineHeight="1.4">{b.title}</Text>
            </HStack>
            {b.grid && (
              <Box mt="2.5" display="grid" gridTemplateColumns={`repeat(${b.grid.length > 6 ? 5 : b.grid.length > 3 ? 4 : b.grid.length}, 1fr)`} gap="2">
                {b.grid.map((g, k) => (
                  <Box key={k} position="relative" py="2" rounded="10px" bg="#F4F6FB" textAlign="center" fontSize={g.length > 4 ? "15px" : "28px"} lineHeight="1.2">
                    {b.numbered && <Text position="absolute" top="2px" left="4px" fontSize="10px" fontWeight="800" color="#667085">{k + 1}</Text>}
                    {g}
                  </Box>
                ))}
              </Box>
            )}
          </Box>
        );
      })}
    </VStack>
  </Box>
);

const PARTS = [
  { key: "page", n: 1, title: "Kitobdan ko'rish", icon: "book-opened", bg: "ab.primary" },
  { key: "test", n: 2, title: "Test ishlash", icon: "check", bg: "ab.success" },
  { key: "homework", n: 3, title: "Uy vazifasi", icon: "pencil-outline", bg: "ab.warning" },
];

// Header'dagi barcha amallar bir xil rangda (orqaga tugmasi kabi).
const AiButton = () => <GlassButton icon="star" label="AI-Bek" onClick={() => learn.openAi(true)} />;

// Kitob sahifasi — to'liq ekran; pastda "Testlarga o'tish" va "Uy vazifasi" (joriy ilovadagidek).
const PageView = observer(({ step, content, onTest }) => (
  <Screen title={`${content.page.no}-bet`} large={false} tabBar={false} back={{ onClick: () => learn.setLessonView(null) }} right={<AiButton />}
    footer={(
      <VStack gap="2">
        <Button onClick={onTest}>Testlarga o'tish</Button>
        <Button variant="secondary" onClick={() => learn.setLessonView("homework")}>Uy vazifasi</Button>
      </VStack>
    )}>
    <Box px="4" pt="2"><BookPage page={content.page} /></Box>
    <Text mt="3" px="5" fontSize="13px" color="ab.text2" textAlign="center">{step.title} · tushunmasangiz, ✦ AI-Bek'dan so'rang</Text>
    <Box h="70px" />
  </Screen>
));

const matches = (hw, answer) => {
  const a = answer.toLowerCase().replace(/\s+/g, " ").trim();
  if (!a) return false;
  const keys = hw.accept.filter(Boolean);
  if (!keys.length) return true;
  return hw.all ? keys.every((k) => a.replace(/\s/g, "").includes(k)) : keys.some((k) => a.includes(k));
};

// Uy vazifasi: topshiriq, javob maydoni, AI-Bek yordami; to'g'ri bo'lsa — tanga.
const HomeworkView = observer(({ step, content }) => {
  const hw = content.homework;
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState(learn.part(step.id, "homework") ? "ok" : null);

  const check = () => {
    if (matches(hw, answer)) {
      setResult("ok");
      if (!learn.part(step.id, "homework")) {
        learn.markPart(step.id, "homework");
        learn.addCoins(10);
      }
    } else {
      setResult("bad");
    }
  };

  return (
    <Screen title={hw.ref} large={false} tabBar={false} back={{ onClick: () => learn.setLessonView(null) }} right={<AiButton />}
      footer={result === "ok" ? <Button variant="success" onClick={() => learn.setLessonView(null)}>Tayyor</Button> : (
        // Javob maydoni ham pastda — barmoq zonasida, klaviatura ustida.
        <VStack align="stretch" gap="2">
          {result === "bad" && <Text px="1" fontSize="14px" color="ab.errorText" fontWeight="500">Hali to'g'ri emas. Yana urinib ko'r yoki AI-Bek'dan so'ra.</Text>}
          <HStack className="liquid" align="flex-end" p="1.5" pl="4" rounded="22px" gap="2">
            <Box as="textarea" value={answer} onChange={(e) => { setAnswer(e.target.value); setResult(null); }} placeholder={hw.hint} rows={1}
              flex="1" py="2.5" bg="transparent" border="0" outline="0" resize="none" color="ab.text" fontSize="17px" fontFamily="inherit" />
            <Box as="button" onClick={() => appStore.showToast("Ovozli javob — mikrofon")} aria-label="Ovoz bilan javob" w="44px" h="44px" rounded="full"
              bg="ab.primarySoft" color="ab.primary" display="grid" placeItems="center" cursor="pointer"><Icon name="mic-outline" size={20} /></Box>
          </HStack>
          <Button disabled={!answer.trim()} onClick={check}>Javobni tekshirish</Button>
        </VStack>
      )}>
      <HStack px="4" pt="2" gap="2">
        <HStack h="36px" px="3" gap="1.5" rounded="full" bg="ab.warningSoft" color="ab.warningText" fontSize="14px" fontWeight="600">
          <Img src="coin.png" size={18} /> +10 tanga
        </HStack>
      </HStack>

      <Box mx="4" mt="3" p="4" rounded="22px" bg="ab.surface">
        <Text fontSize="19px" fontWeight="700" lineHeight="1.35">{hw.task}</Text>
        <Box mt="3" maxH="150px" overflow="hidden" rounded="12px" position="relative">
          <Box transform="scale(0.82)" transformOrigin="top left" w="122%"><BookPage page={content.page} compact /></Box>
          <Box position="absolute" inset="0" bgImage="linear-gradient(180deg, transparent 50%, var(--chakra-colors-ab-surface) 100%)" />
        </Box>
        <HStack as="button" onClick={() => learn.setLessonView("page")} mt="2" h="44px" gap="2" color="ab.primary" fontSize="15px" fontWeight="600" cursor="pointer">
          <Icon name="book-opened" size={18} /> Sahifani ko'rish
        </HStack>
      </Box>

      {result !== "ok" && (
        <Box mx="4" mt="3"><AiHint question={hw.task} hint={hw.help || hintFor({ type: "homework" })} compact /></Box>
      )}

      <AnimatePresence mode="wait">
        {result === "ok" && (
          <MotionBox key="ok" mx="4" mt="3" p="4" rounded="22px" bg="ab.successSoft" display="flex" alignItems="center" gap="3"
            initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <Img src="homework_success.webp" size={72} />
            <Box>
              <Text fontSize="18px" fontWeight="700" color="ab.successText">Barakalla! Vazifa bajarildi</Text>
              <Text fontSize="14px" color="ab.text2">+10 tanga hisobingizga qo'shildi</Text>
            </Box>
          </MotionBox>
        )}
      </AnimatePresence>
      <Box h="110px" />
    </Screen>
  );
});

// Dars qadami: 3 qism — kitobdan ko'rish, test, uy vazifasi. Keyingi tavsiya qilingan qism — pastdagi tugmada.
const Lesson = observer(() => {
  const book = bookById(learn.bookId);
  const step = stepsOf(book).find((s) => s.id === learn.lessonId);
  if (!step) return null;
  const content = contentFor(book, step);
  const startTest = () => learn.startSession({ id: step.id, title: step.title, kind: "lesson", free: step.free, color: book.color, content: testOf(book, step) });
  const done = (k) => (k === "test" ? learn.part(step.id, "test") || learn.isDone(step.id) : learn.part(step.id, k));
  const sub = {
    page: `Darslik sahifasi · ${content.page.no}-bet`,
    test: `${content.questions.length} ta savol · +${10 + content.questions.length * 2} XP`,
    homework: `${content.homework.ref} · +10 tanga`,
  };
  const open = (k) => {
    if (k === "page") {
      learn.markPart(step.id, "page");
      return learn.setLessonView("page");
    }
    if (k === "test") return startTest();
    return learn.setLessonView("homework");
  };
  const next = PARTS.find((p) => !done(p.key));
  const nextLabel = { page: "Kitobni ochish", test: "Testni boshlash", homework: "Uy vazifasini bajarish" };

  return (
    <>
      <Screen title={step.title} large={false} tabBar={false} back={{ onClick: () => learn.closeLesson() }} right={<AiButton />}
        footer={next
          ? <Button onClick={() => open(next.key)}>{nextLabel[next.key]}</Button>
          : <Button variant="success" onClick={() => learn.closeLesson()}><IoCheckmark size={20} /> Dars tugadi</Button>}>
        {/* Sahifa oldindan ko'rinishi */}
        <Box as="button" onClick={() => open("page")} display="block" mx="4" mt="2" w="calc(100% - 32px)" textAlign="left" cursor="pointer" position="relative">
          <Box h="210px" overflow="hidden" rounded="20px" position="relative">
            <Box transform="scale(0.9)" transformOrigin="top center"><BookPage page={content.page} /></Box>
            <Box position="absolute" inset="0" bgImage="linear-gradient(180deg, rgba(16,24,40,0) 25%, rgba(16,24,40,0.82) 85%)" />
            <HStack position="absolute" left="4" bottom="3.5" right="4" justify="space-between" color="white">
              <Box>
                <Text fontSize="13px" opacity={0.85}>{book.title} · {content.page.no}-bet</Text>
                <Text fontSize="20px" fontWeight="700">{step.title}</Text>
              </Box>
              <Box className="liquid" w="44px" h="44px" rounded="full" display="grid" placeItems="center" color="white"><Icon name="book-opened" size={20} /></Box>
            </HStack>
          </Box>
        </Box>

        <Text mx="5" mt="6" mb="2.5" fontSize="20px" fontWeight="700">Dars qismlari</Text>
        <VStack mx="4" gap="2.5" align="stretch">
          {PARTS.map((p) => {
            const ok = done(p.key);
            const isNext = next?.key === p.key;
            return (
              <HStack as="button" key={p.key} onClick={() => open(p.key)} w="full" minH="76px" p="3.5" gap="3.5" rounded="20px" bg="ab.surface" textAlign="left" cursor="pointer"
                borderWidth="2px" borderColor={isNext ? "ab.primary" : "transparent"} _active={{ transform: "scale(0.98)" }} transition="transform 120ms">
                <Box w="48px" h="48px" minW="48px" rounded="15px" bg={p.bg} color="white" display="grid" placeItems="center"><Icon name={p.icon} size={24} /></Box>
                <Box flex="1" minW="0">
                  <Text fontSize="13px" color="ab.text2" fontWeight="500">{p.n}-qism</Text>
                  <Text fontSize="17px" fontWeight="700">{p.title}</Text>
                  <Text fontSize="13px" color="ab.text2" truncate>{sub[p.key]}</Text>
                </Box>
                {ok ? <Box color="ab.success"><IoCheckmarkCircle size={28} /></Box> : <Icon name="chevron-right" size={20} color="ab.text3" />}
              </HStack>
            );
          })}
        </VStack>
      </Screen>

      <AnimatePresence>
        {learn.lessonView && (
          <MotionBox key={learn.lessonView} position="absolute" inset="0" zIndex={5} boxShadow="-8px 0 24px rgba(0,0,0,0.08)"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 38, stiffness: 380 }}>
            {learn.lessonView === "page" ? <PageView step={step} content={content} onTest={startTest} /> : <HomeworkView step={step} content={content} />}
          </MotionBox>
        )}
      </AnimatePresence>
    </>
  );
});

export default Lesson;
