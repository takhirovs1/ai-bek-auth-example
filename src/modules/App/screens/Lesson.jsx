import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { AnimatePresence, motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { IoCheckmark, IoCheckmarkCircle } from "react-icons/io5";
import Button from "components/Button";
import Icon, { Img } from "components/Icon";
import { Badge } from "components/Progress";
import Screen, { GlassButton } from "components/Screen";
import appStore from "store/app.store";
import learn, { AI_PENALTY, HW_REWARD } from "store/learn.store";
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
            <Box key={i} p="2.5" rounded="12px" borderWidth="2px" borderColor={`color-mix(in srgb, ${page.color} 45%, white)`} display="flex" flexWrap="wrap" columnGap="3" rowGap="1">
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
// Darslik sahifasi — PDF ko'ruvchi kabi: kulrang "stol" fon, qog'oz soyasi, masshtab (+/−) va bet ko'rsatkichi shisha tugmalarda.
const PageView = observer(({ step, content, onTest }) => {
  const [zoom, setZoom] = useState(1);
  const total = 120; // darslikdagi betlar soni (demo)
  return (
    <Screen title={`${content.page.no}-bet`} large={false} tabBar={false} back={{ onClick: () => learn.setLessonView(null) }} right={<AiButton />}
      footer={(
        <HStack gap="2.5">
          <Button flex="1" variant="secondary" onClick={() => learn.setLessonView("homework")}>Uy vazifasi</Button>
          <Button flex="1" onClick={onTest}>Testlarga o'tish</Button>
        </HStack>
      )}>
      <Box mx="3" mt="2" p="4" pb="16" rounded="24px" bg="ab.surface2" position="relative" overflow="hidden">
        <Box transform={`scale(${zoom})`} transformOrigin="top center" transition="transform 220ms var(--ease-dolly)">
          <Box rounded="6px" overflow="hidden" boxShadow="0 2px 4px rgba(16,24,40,0.08), 0 18px 40px rgba(16,24,40,0.18)" position="relative">
            <BookPage page={content.page} />
            <Box position="absolute" bottom="0" right="0" w="26px" h="26px" bgImage="linear-gradient(315deg, var(--chakra-colors-ab-surface2) 50%, #E4E7EE 50%)" />
          </Box>
        </Box>
        {/* Shisha boshqaruvlar: bet ko'rsatkichi va masshtab */}
        <HStack position="absolute" left="0" right="0" bottom="3" justify="center" gap="2">
          <HStack className="liquid" h="40px" px="1" rounded="full" gap="0">
            <Box as="button" onClick={() => setZoom((z) => Math.max(1, z - 0.25))} aria-label="Kichraytirish" w="36px" h="36px" fontSize="20px" fontWeight="600" cursor="pointer">−</Box>
            <Text px="1" fontSize="13px" fontWeight="600" minW="44px" textAlign="center">{Math.round(zoom * 100)}%</Text>
            <Box as="button" onClick={() => setZoom((z) => Math.min(1.75, z + 0.25))} aria-label="Kattalashtirish" w="36px" h="36px" fontSize="20px" fontWeight="600" cursor="pointer">+</Box>
          </HStack>
          <Box className="liquid" h="40px" px="4" rounded="full" display="flex" alignItems="center" fontSize="14px" fontWeight="600">
            {content.page.no} / {total}
          </Box>
        </HStack>
      </Box>
      <Text mt="3" px="5" fontSize="13px" color="ab.text2" textAlign="center">{step.title} · tushunmasangiz, ✦ AI-Bek'dan so'rang</Text>
      <Box h="40px" />
    </Screen>
  );
});

const matches = (hw, answer) => {
  const a = answer.toLowerCase().replace(/\s+/g, " ").trim();
  if (!a) return false;
  const keys = hw.accept.filter(Boolean);
  if (!keys.length) return true;
  return hw.all ? keys.every((k) => a.replace(/\s/g, "").includes(k)) : keys.some((k) => a.includes(k));
};

// Uy vazifasi (ai-bek kabi): fan kvotasi, "O'zim qilaman" yoki "AI yordami −5%", javob pastda.
// Header'da AI tugmasi yo'q — AI faqat shtraf bilan, ongli tanlov orqali.
const HomeworkView = observer(({ step, content, bookId }) => {
  const hw = content.homework;
  const state = learn.hw[step.id] || {};
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState(state.ok ? "ok" : null);
  const [mode, setMode] = useState(state.ai ? "ai" : state.attempts ? "self" : null); // null | self | ai
  const [earned, setEarned] = useState(0);
  const hint = hw.help || hintFor({ type: "homework" });
  const reward = Math.round(HW_REWARD * (state.ai ? 1 - AI_PENALTY : 1));

  const useAi = () => {
    learn.useHomeworkAi(step.id, bookId);
    setMode("ai");
  };

  const check = () => {
    const ok = matches(hw, answer);
    const got = learn.submitHomework(step.id, bookId, ok);
    if (ok) {
      setEarned(got);
      setResult("ok");
    } else setResult("bad");
  };

  // Avto-tekshirish: yozish to'xtagach 1.2 s dan keyin; to'g'ri bo'lsa — avto keyingi qismga (dars ekraniga) qaytadi.
  useEffect(() => {
    if (!mode || result === "ok" || answer.trim().length < 2) return undefined;
    const t = setTimeout(check, 1200);
    return () => clearTimeout(t);
  }, [answer]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (result !== "ok" || !earned) return undefined;
    const t = setTimeout(() => learn.setLessonView(null), 1800);
    return () => clearTimeout(t);
  }, [result, earned]);

  return (
    <Screen title={hw.ref} large={false} tabBar={false} back={{ onClick: () => learn.setLessonView(null) }}
      footer={result === "ok" ? <Button variant="success" onClick={() => learn.setLessonView(null)}>Tayyor</Button> : mode ? (
        // Javob maydoni pastda — barmoq zonasida, klaviatura ustida.
        <VStack align="stretch" gap="2">
          {result === "bad" && <Text px="1" fontSize="14px" color="ab.errorText" fontWeight="500">Hali to'g'ri emas. Sahifani qayta ko'rib, yana urinib ko'r.</Text>}
          <HStack className="liquid" align="flex-end" p="1.5" pl="4" rounded="22px" gap="2">
            <Box as="textarea" value={answer} onChange={(e) => { setAnswer(e.target.value); setResult(null); }} placeholder={hw.hint} rows={1}
              flex="1" py="2.5" bg="transparent" border="0" outline="0" resize="none" color="ab.text" fontSize="17px" fontFamily="inherit" />
            <Box as="button" onClick={() => appStore.showToast("Ovozli javob — mikrofon")} aria-label="Ovoz bilan javob" w="44px" h="44px" rounded="full"
              bg="ab.primarySoft" color="ab.primary" display="grid" placeItems="center" cursor="pointer"><Icon name="mic-outline" size={20} /></Box>
          </HStack>
          <Text textAlign="center" fontSize="13px" color="ab.text3">Yozib bo'lgach, javob o'zi tekshiriladi</Text>
        </VStack>
      ) : (
        // Avval tanlov: o'zi yechadimi yoki AI yordamida (−5%).
        <VStack align="stretch" gap="2">
          <Text px="1" fontSize="14px" color="ab.text2">Bu savolni qanday yechmoqchisiz?</Text>
          <HStack gap="2.5">
            <HStack as="button" onClick={() => setMode("self")} flex="1" h="60px" px="3" gap="2.5" rounded="18px" bg="ab.surface" textAlign="left" cursor="pointer"
              _active={{ transform: "scale(0.97)" }} transition="transform 120ms">
              <Box w="36px" h="36px" minW="36px" rounded="full" bg="ab.primarySoft" color="ab.primary" display="grid" placeItems="center"><Icon name="pencil-outline" size={18} /></Box>
              <Text fontSize="15px" fontWeight="600">O'zim qilaman</Text>
            </HStack>
            <HStack as="button" onClick={useAi} flex="1" h="60px" px="3" gap="2.5" rounded="18px" bg="ab.surface" textAlign="left" cursor="pointer"
              _active={{ transform: "scale(0.97)" }} transition="transform 120ms">
              <Box w="36px" h="36px" minW="36px" rounded="full" bg="ab.primary" color="white" display="grid" placeItems="center"><Icon name="star" size={18} /></Box>
              <Box><Text fontSize="15px" fontWeight="600" lineHeight="1.2">AI yordami</Text><Text fontSize="12.5px" fontWeight="700" color="ab.warning">−5% shtraf</Text></Box>
            </HStack>
          </HStack>
        </VStack>
      )}>
      <HStack px="4" pt="2" gap="2" flexWrap="wrap">
        <HStack h="36px" px="3" gap="1.5" rounded="full" bg="ab.warningSoft" color="ab.warningText" fontSize="14px" fontWeight="600">
          <Img src="coin.png" size={18} /> Kvota {learn.quota[bookId]}
        </HStack>
        <HStack h="36px" px="3" gap="1.5" rounded="full" bg="ab.surface" fontSize="14px" fontWeight="600" color={state.ai ? "ab.warningText" : "ab.text2"}>
          <Icon name="star" size={15} /> AI-BEK yordami <Text as="span" color="ab.warning">−5%</Text>
        </HStack>
      </HStack>

      <Box mx="4" mt="3" p="4" rounded="22px" bg="ab.surface">
        <HStack w="fit-content" h="30px" px="2.5" gap="1.5" rounded="full" bg="ab.primarySoft" color="ab.primary" fontSize="13px" fontWeight="600">
          <Icon name="pencil-outline" size={14} /> Javobni yozma tarzda kiritasiz · +{reward} BekCoin
        </HStack>
        <Text mt="2.5" fontSize="19px" fontWeight="700" lineHeight="1.35">{hw.task}</Text>
        <Box mt="3" maxH="150px" overflow="hidden" rounded="12px" position="relative">
          <Box transform="scale(0.82)" transformOrigin="top left" w="122%"><BookPage page={content.page} compact /></Box>
          <Box position="absolute" inset="0" bgImage="linear-gradient(180deg, transparent 50%, var(--chakra-colors-ab-surface) 100%)" />
        </Box>
        <HStack as="button" onClick={() => learn.setLessonView("page")} mt="2" h="44px" gap="2" color="ab.primary" fontSize="15px" fontWeight="600" cursor="pointer">
          <Icon name="book-opened" size={18} /> Sahifani ko'rish
        </HStack>
      </Box>

      {mode === "ai" && result !== "ok" && (
        <Box mx="4" mt="3"><AiHint question={hw.task} hint={hint} used compact /></Box>
      )}

      <AnimatePresence mode="wait">
        {result === "ok" && (
          <MotionBox key="ok" mx="4" mt="3" p="4" rounded="22px" bg="ab.successSoft" display="flex" alignItems="center" gap="3"
            initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <Img src="homework_success.webp" size={72} />
            <Box>
              <Text fontSize="18px" fontWeight="700" color="ab.successText">Barakalla! Vazifa bajarildi</Text>
              <Text fontSize="14px" color="ab.text2">
                {earned ? `+${earned} BekCoin · +10 XP` : "Natija saqlandi"}{state.ai ? " · AI-BEK yordamida (−5%)" : ""}
              </Text>
            </Box>
          </MotionBox>
        )}
      </AnimatePresence>
      <Box h="130px" />
    </Screen>
  );
});

// Dars qadami: 3 qism — kitobdan ko'rish, test, uy vazifasi. Keyingi tavsiya qilingan qism — pastdagi tugmada.
const Lesson = observer(() => {
  const book = bookById(learn.lessonBook || learn.bookId);
  const step = stepsOf(book).find((s) => s.id === learn.lessonId);
  if (!step) return null;
  const content = contentFor(book, step);
  const startTest = () => learn.startSession({ id: step.id, title: step.title, kind: "lesson", bookId: book.id, color: book.color, content: testOf(book, step) });
  const done = (k) => (k === "test" ? learn.part(step.id, "test") || learn.isDone(step.id) : learn.part(step.id, k));
  const sub = {
    page: `Darslik sahifasi · ${content.page.no}-bet`,
    test: `${content.questions.length} ta savol · natija tahlilga yoziladi`,
    homework: `${content.homework.ref} · Kvota ${learn.quota[book.id]}`,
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
        {/* Sahifa oldindan ko'rinishi — hujjat kartasi: qog'oz, soya, bet belgisi */}
        <Box as="button" onClick={() => open("page")} display="block" mx="4" mt="2" w="calc(100% - 32px)" textAlign="left" cursor="pointer"
          p="4" rounded="24px" bg="ab.surface" _active={{ transform: "scale(0.98)" }} transition="transform 120ms">
          <HStack align="flex-start" gap="4">
            <Box w="112px" minW="112px" h="148px" rounded="6px" overflow="hidden" position="relative" bg="white"
              boxShadow="0 1px 3px rgba(16,24,40,0.1), 0 10px 24px rgba(16,24,40,0.16)" transform="rotate(-2deg)">
              <Box transform="scale(0.34)" transformOrigin="top left" w="294%"><BookPage page={content.page} /></Box>
            </Box>
            <Box flex="1" minW="0" pt="1">
              <Text fontSize="13px" color="ab.text2">{book.title} · {stepsOf(book).findIndex((x) => x.id === step.id) + 1}/{stepsOf(book).length}-dars</Text>
              <Text mt="0.5" fontSize="20px" fontWeight="700" lineHeight="1.2">{step.title}</Text>
              <HStack mt="2" gap="1.5" flexWrap="wrap">
                <Badge tone="info">PDF · {content.page.no}-bet</Badge>
                <Badge tone="neutral">{step.mins} daqiqa</Badge>
              </HStack>
              <HStack mt="3" h="40px" w="fit-content" px="3.5" gap="2" rounded="full" bg="ab.primary" color="white" fontSize="15px" fontWeight="600">
                <Icon name="book-opened" size={18} /> Ochish
              </HStack>
            </Box>
          </HStack>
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
            {learn.lessonView === "page" ? <PageView step={step} content={content} onTest={startTest} /> : <HomeworkView step={step} content={content} bookId={book.id} />}
          </MotionBox>
        )}
      </AnimatePresence>
    </>
  );
});

export default Lesson;
