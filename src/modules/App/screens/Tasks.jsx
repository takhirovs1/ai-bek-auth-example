import { Box, HStack, Text } from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { IoLockClosed } from "react-icons/io5";
import Button from "components/Button";
import Icon, { Img } from "components/Icon";
import { Group, Row, Section } from "components/List";
import { Bar } from "components/Progress";
import Screen from "components/Screen";
import learn from "store/learn.store";
import { CHALLENGE, HOMEWORK, bookById, stepsOf } from "../data/course";
import { BookArt, Stats } from "../components/Common";

const untilMidnight = () => {
  const now = new Date();
  const end = new Date(now);
  end.setHours(24, 0, 0, 0);
  const m = Math.floor((end - now) / 60000);
  return `${Math.floor(m / 60)} soat ${m % 60} daqiqa`;
};

// Vazifalar: kunlik challenge, kunlik maqsadlar, uy vazifalari.
const Tasks = observer(() => {
  const [left, setLeft] = useState(untilMidnight);
  useEffect(() => {
    const t = setInterval(() => setLeft(untilMidnight()), 30_000);
    return () => clearInterval(t);
  }, []);

  const goals = [
    { t: "1 ta dars o'ting", v: Math.min(1, learn.done.length), max: 1, i: "book-opened", bg: "ab.primary" },
    { t: "30 XP to'plang", v: Math.min(30, learn.xp), max: 30, i: "bolt2", bg: "ab.warning" },
    { t: "AI-Bek'ga savol bering", v: Math.min(1, learn.chat.filter((m) => m.from === "me").length), max: 1, i: "star", bg: "ab.purple" },
  ];

  const challenge = () => (learn.isGuest
    ? learn.askLogin("challenge")
    : learn.startSession({ id: "challenge", title: "Kunlik challenge", free: true, color: "#4065F4", content: CHALLENGE }));

  const openHomework = (hw) => {
    if (learn.isGuest) return learn.askLogin("homework");
    learn.setTab("home");
    learn.openBook(hw.bookId);
    const step = stepsOf(bookById(hw.bookId)).find((x) => x.id === hw.stepId);
    learn.openLesson(step);
    return learn.setLessonView("homework");
  };

  return (
    <Screen title="Vazifalar" right={<Stats />}
      footer={<Button onClick={challenge}>{learn.isGuest && <IoLockClosed size={16} />} Kunlik challenge'ni boshlash</Button>}>
      {/* Kunlik challenge — AI-Bek brend gradienti (lavender → primary) */}
      <Box mx="4" mt="1" p="5" rounded="24px" position="relative" overflow="hidden" color="white"
        bgImage="linear-gradient(135deg, #6F8DFF 0%, #4065F4 60%, #2F51DB 100%)">
        <Img src="coin2.png" size={130} position="absolute" right="-10px" top="-6px" />
        <Text fontSize="13px" fontWeight="600" opacity={0.85}>{left} qoldi</Text>
        <Text mt="1" fontSize="26px" fontWeight="700" letterSpacing="-0.4px">Kunlik challenge</Text>
        <HStack mt="1" gap="1.5" fontSize="15px" opacity={0.92}><Text>5 ta savol ·</Text><Img src="coin.png" size={18} /><Text>+50</Text></HStack>
      </Box>

      <Section title="Kunlik maqsadlar">
        <Group>
          {goals.map((g) => (
            <HStack key={g.t} px="4" py="3" gap="3" minH="64px">
              <Box w="32px" h="32px" minW="32px" rounded="9px" bg={g.bg} color="white" display="grid" placeItems="center"><Icon name={g.i} size={19} /></Box>
              <Box flex="1">
                <Text fontSize="17px">{g.t}</Text>
                <HStack mt="1.5" gap="3">
                  <Bar flex="1" value={g.v / g.max} color={g.v >= g.max ? "ab.success" : "ab.primary"} track="ab.surface2" />
                  <Text fontSize="13px" color="ab.text2" minW="40px" textAlign="right">{g.v}/{g.max}</Text>
                </HStack>
              </Box>
            </HStack>
          ))}
        </Group>
      </Section>

      <Section title="Uy vazifalari">
        <Group>
          {learn.isGuest ? (
            <Row icon={<IoLockClosed size={16} />} iconBg="ab.text3" title="Ustoz vazifalari" sub="Kirgandan keyin shu yerda chiqadi" onClick={() => learn.askLogin("homework")} />
          ) : (
            HOMEWORK.map((hw) => {
              const b = bookById(hw.bookId);
              return (
                <Row key={hw.id} icon={<BookArt book={b} size={32} />} iconBg="transparent" title={hw.title} sub={`${b.title} · ${hw.due}`}
                  value={`+${hw.coins}`} onClick={() => openHomework(hw)} />
              );
            })
          )}
        </Group>
      </Section>
    </Screen>
  );
});

export default Tasks;
