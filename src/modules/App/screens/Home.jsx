import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useState } from "react";
import { IoLockClosed } from "react-icons/io5";
import Icon, { Img } from "components/Icon";
import Sheet from "components/Sheet";
import { Group, Section } from "components/List";
import { Bar, Ring } from "components/Progress";
import Screen, { GlassButton } from "components/Screen";
import learn from "store/learn.store";
import { subjectScore } from "../data/analytics";
import { BOOKS, stepsOf } from "../data/course";
import { NOTIFS } from "./Pages";
import { BookArt, GuestBanner, Stats } from "../components/Common";

const nextStep = (book) => stepsOf(book).find((s) => !learn.isDone(s.id));
const progressOf = (book) => {
  const steps = stepsOf(book);
  return steps.filter((s) => learn.isDone(s.id)).length / steps.length;
};

// "Davom etish" kartasi — brend gradienti, katta play tugmasi (barmoq zonasiga yaqin).
const ContinueCard = observer(({ book, step }) => (
  <Box as="button" onClick={() => learn.openBook(book.id)} w="full" textAlign="left" mt="2" p="5" rounded="26px" position="relative" overflow="hidden" color="white"
    bg="ab.primary" bgImage="linear-gradient(135deg, #6F8DFF 0%, #4065F4 55%, #2F51DB 100%)" boxShadow="0 14px 30px rgba(64,101,244,0.35)"
    cursor="pointer" _active={{ transform: "scale(0.985)" }} transition="transform 120ms">
    <Img src="child_hello.webp" size={128} position="absolute" right="-6px" bottom="-10px" />
    <Text fontSize="13px" fontWeight="600" opacity={0.85}>Davom etamiz</Text>
    <Text mt="1" fontSize="22px" fontWeight="700" letterSpacing="-0.3px" maxW="62%">{book.title}</Text>
    <Text fontSize="15px" opacity={0.9} maxW="62%">{step.title}</Text>
    <HStack mt="4" gap="3" maxW="62%">
      <Bar flex="1" value={progressOf(book)} color="white" track="rgba(255,255,255,0.3)" />
      <Text fontSize="13px" fontWeight="700">{Math.round(progressOf(book) * 100)}%</Text>
    </HStack>
    <HStack mt="4" className="liquid" w="fit-content" h="44px" pl="1.5" pr="4" gap="2" rounded="full" color="ab.primary">
      <Box w="34px" h="34px" rounded="full" bg="white" display="grid" placeItems="center"><Icon name="video-play" size={18} /></Box>
      <Text fontWeight="700" fontSize="15px" color="white">Boshlash</Text>
    </HStack>
  </Box>
));

const BookRow = observer(({ book, grade }) => {
  const steps = stepsOf(book);
  const p = progressOf(book);
  const next = nextStep(book);
  return (
    <HStack as="button" onClick={() => learn.openBook(book.id)} w="full" p="3.5" gap="3.5" rounded="22px" bg="ab.surface" textAlign="left" cursor="pointer"
      boxShadow="0 1px 2px rgba(16,24,40,0.05)" _active={{ transform: "scale(0.98)" }} transition="transform 120ms">
      <BookArt book={book} size={60} />
      <Box flex="1" minW="0">
        <HStack gap="2">
          <Text fontSize="17px" fontWeight="700">{book.title}</Text>
          {learn.isGuest && <Box color="ab.text3"><IoLockClosed size={14} /></Box>}
        </HStack>
        <Text fontSize="14px" color="ab.text2" truncate>{next ? next.title : "Hammasi o'tildi 🎉"}</Text>
        <Text fontSize="12.5px" color="ab.text3">{grade}-sinf · {steps.length} ta dars</Text>
      </Box>
      <Ring value={p} size={56} color={book.color}>
        <Text fontSize="13px" fontWeight="700">{steps.filter((s) => learn.isDone(s.id)).length}/{steps.length}</Text>
      </Ring>
    </HStack>
  );
});

// Bosh sahifa: salomlashish, davom etish, kunlik ko'rsatkichlar, darsliklar ro'yxati.
// Sinf tanlash: o'z sinfi va pastki sinflar ochiq (11 → 1), yuqori sinflar yopiq.
const GradePicker = observer(() => {
  const [open, setOpen] = useState(false);
  const view = learn.viewGrade || learn.grade;
  return (
    <>
      <HStack as="button" onClick={() => setOpen(true)} h="36px" px="3" gap="1" rounded="full" bg="ab.primarySoft" color="ab.primary" fontSize="15px" fontWeight="600" cursor="pointer">
        {view}-sinf <Icon name="chevron-down" size={16} />
      </HStack>
      <Sheet open={open} onClose={() => setOpen(false)} title="Sinfni tanlang">
        <Text fontSize="15px" color="ab.text2" mb="4">O'z sinfing va undan pastki sinflar darsliklarini takrorlash uchun ochishing mumkin.</Text>
        <Box display="grid" gridTemplateColumns="repeat(4, 1fr)" gap="2.5" mb="3">
          {Array.from({ length: 11 }, (_, i) => i + 1).map((g) => {
            const locked = g > learn.grade;
            const on = g === view;
            return (
              <Box as="button" key={g} disabled={locked} onClick={() => { learn.setViewGrade(g); setOpen(false); }} h="66px" rounded="16px" cursor={locked ? "default" : "pointer"}
                display="flex" flexDirection="column" alignItems="center" justifyContent="center" position="relative"
                bg={on ? "ab.primary" : "ab.surface"} color={on ? "white" : locked ? "ab.text3" : "ab.text"} opacity={locked ? 0.55 : 1}>
                <Text fontSize="22px" fontWeight="700" lineHeight="1">{g}</Text>
                <Text fontSize="11px" fontWeight="600">{g === learn.grade ? "mening" : "sinf"}</Text>
                {locked && <Box position="absolute" top="6px" right="7px"><IoLockClosed size={12} /></Box>}
              </Box>
            );
          })}
        </Box>
      </Sheet>
    </>
  );
});

// Bildirishnomalar — Asosiy ekranda, o'qilmaganlar soni bilan.
const Bell = observer(() => {
  const unread = NOTIFS.filter((n) => !learn.readNotifs.includes(n.id)).length;
  return (
    <Box position="relative">
      <GlassButton icon="notification" label="Bildirishnomalar" onClick={() => learn.push("notifications")} />
      {unread > 0 && (
        <Box position="absolute" top="-2px" right="-2px" minW="20px" h="20px" px="1" rounded="full" bg="ab.error" color="white" fontSize="11px" fontWeight="700"
          display="grid" placeItems="center" pointerEvents="none">{unread}</Box>
      )}
    </Box>
  );
});

const Home = observer(() => {
  const view = learn.viewGrade || learn.grade;
  const resume = learn.isGuest ? null : BOOKS.map((b) => ({ b, s: nextStep(b) })).find(({ s }) => s);
  return (
    <Screen title="" large={false} right={<><Stats /><Bell /></>}
      header={(
        <HStack px="4" pt="1" gap="3">
          <Img src="child_boy_avatar.png" size={48} rounded="full" bg="ab.avatarBoy" />
          <Box>
            <Text fontSize="24px" fontWeight="700" letterSpacing="-0.4px" lineHeight="1.15">Salom, {learn.name || "do'stim"}! 👋</Text>
            <Text fontSize="15px" color="ab.text2">{learn.school ? `${learn.grade}-«${learn.letter}» ` : `${learn.grade}-`}sinf · bugun nimani o'rganamiz?</Text>
          </Box>
        </HStack>
      )}>
      <Box px="4">
        {resume && <ContinueCard book={resume.b} step={resume.s} />}
      </Box>

      <HStack px="4" mt="3" gap="2.5">
        <VStack as="button" onClick={() => learn.openStreak(true)} textAlign="left" cursor="pointer" _active={{ transform: "scale(0.97)" }} transition="transform 120ms"
          flex="1.2" align="flex-start" gap="0" p="4" rounded="22px" color="white" bg="ab.warning" bgImage="linear-gradient(150deg, #FDB022 0%, #F79009 100%)">
          <Text fontSize="13px" fontWeight="600" opacity={0.9}>Streak</Text>
          <HStack gap="1.5" mt="1"><Text fontSize="28px" lineHeight="1">🔥</Text><Text fontSize="28px" fontWeight="800">{learn.streak}</Text></HStack>
          <Text fontSize="12.5px" opacity={0.9}>kun ketma-ket</Text>
        </VStack>
        <VStack flex="1" align="flex-start" gap="0" p="4" rounded="22px" bg="ab.surface">
          <Img src="bolt_big.png" size={26} />
          <Text mt="1" fontSize="22px" fontWeight="800">{learn.xp}</Text>
          <Text fontSize="12.5px" color="ab.text2">XP</Text>
        </VStack>
        <VStack as="button" onClick={() => learn.push("bekcoin")} textAlign="left" cursor="pointer" _active={{ transform: "scale(0.97)" }} transition="transform 120ms"
          flex="1" align="flex-start" gap="0" p="4" rounded="22px" bg="ab.surface">
          <Img src="coin.png" size={26} />
          <Text mt="1" fontSize="22px" fontWeight="800">{learn.coins}</Text>
          <Text fontSize="12.5px" color="ab.text2">BekCoin</Text>
        </VStack>
      </HStack>

      <GuestBanner mt="3" />

      {/* Market — BekCoin do'koni */}
      <HStack as="button" onClick={() => learn.push("market")} mx="4" mt="3" w="calc(100% - 32px)" p="4" gap="3.5" rounded="22px" textAlign="left" cursor="pointer"
        bg="ab.surface" position="relative" overflow="hidden" _active={{ transform: "scale(0.98)" }} transition="transform 120ms">
        <Img src="samsung_buds.png" size={64} />
        <Box flex="1">
          <Text fontSize="17px" fontWeight="700">BekCoin do'koni</Text>
          <Text fontSize="14px" color="ab.text2">Tangalarni sovg'alarga almashtir</Text>
        </Box>
        <HStack h="34px" px="3" gap="1.5" rounded="full" bg="ab.warningSoft"><Img src="coin.png" size={18} /><Text fontWeight="700" color="ab.warningText">{learn.coins}</Text></HStack>
      </HStack>

      <Section title="Darsliklarim" action={<GradePicker />}>
        {view !== learn.grade && (
          <HStack mb="2.5" p="3" gap="2.5" rounded="16px" bg="ab.skyBg">
            <Icon name="info" size={20} color="ab.primary" />
            <Text flex="1" fontSize="14px" color="ab.text2">{view}-sinf darsliklari — takrorlash uchun. O'z sinfing: {learn.grade}-sinf.</Text>
          </HStack>
        )}
        <VStack align="stretch" gap="2.5">
          {BOOKS.map((b) => <BookRow key={b.id} book={b} grade={view} />)}
        </VStack>
      </Section>

      {/* Fanlar bo'yicha tahlil — test va uy vazifasi natijalari */}
      <Section title="Fanlar bo'yicha tahlil" action={
        <HStack as="button" onClick={() => learn.push("analysis")} h="36px" pl="2" gap="0.5" color="ab.primary" fontSize="15px" fontWeight="600" cursor="pointer">
          Hammasi <Icon name="chevron-right" size={16} />
        </HStack>
      }>
        <Group>
          {[...BOOKS].sort((a, b) => subjectScore(b) - subjectScore(a)).map((b, i) => {
            const v = subjectScore(b);
            return (
              <HStack as="button" key={b.id} onClick={() => learn.push("subject", { id: b.id })} w="full" minH="56px" px="4" gap="3" textAlign="left" cursor="pointer"
                _active={{ bg: "ab.surface2" }}>
                {i === 0 && v > 0 ? <Img src="culer.png" size={24} /> : <Box w="24px" />}
                <Text flex="1" fontSize="17px" fontWeight={i === 0 && v > 0 ? "600" : "400"}>{b.title}</Text>
                <Text fontSize="15px" fontWeight="600" color={v ? "ab.text" : "ab.text3"}>{Math.round(v * 100)}%</Text>
                <Icon name="chevron-right" size={16} color="ab.text3" />
              </HStack>
            );
          })}
        </Group>
      </Section>
    </Screen>
  );
});

export default Home;
