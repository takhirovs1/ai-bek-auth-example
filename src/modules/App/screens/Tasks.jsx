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

// Vazifalar: kunlik challenge (maqsadlarsiz) va uy vazifalari.
// ai-bek qoidasi: challenge bugun uy vazifasiga birinchi javobdan keyin ochiladi; har to'g'ri javob — BekCoin.
const Tasks = observer(() => {
  const [left, setLeft] = useState(untilMidnight);
  useEffect(() => {
    const t = setInterval(() => setLeft(untilMidnight()), 30_000);
    return () => clearInterval(t);
  }, []);

  const total = CHALLENGE.questions.length;
  const locked = learn.isGuest || !learn.homeworkToday;
  const played = learn.challengeDone > 0;

  const challenge = () => {
    if (learn.isGuest) return learn.askLogin("challenge");
    if (!learn.homeworkToday) return null;
    return learn.startSession({ id: "challenge", kind: "challenge", title: "Kunlik challenge", color: "#4065F4", content: CHALLENGE });
  };

  const openHomework = (hw) => {
    if (learn.isGuest) return learn.askLogin("homework");
    // Vazifalar tabida qolamiz: orqaga bosilsa — dars ekrani, keyin yana Vazifalar.
    const step = stepsOf(bookById(hw.bookId)).find((x) => x.id === hw.stepId);
    learn.openLesson(step, hw.bookId);
    return learn.setLessonView("homework");
  };

  return (
    <Screen title="Vazifalar" right={<Stats />}
      footer={(
        <Button disabled={!learn.isGuest && locked} onClick={challenge}>
          {locked && <IoLockClosed size={16} />} {played ? "Challenge'ni qayta ishlash" : "Kunlik challenge'ni boshlash"}
        </Button>
      )}>
      {/* Kun challenge'i — savollar soni, progress, kun tugashigacha vaqt */}
      <Box mx="4" mt="1" p="5" rounded="24px" position="relative" overflow="hidden" color="white"
        bg="ab.primary" bgImage="linear-gradient(135deg, #6F8DFF 0%, #4065F4 60%, #2F51DB 100%)">
        <Img src="coin2.png" size={110} position="absolute" right="-6px" top="-4px" />
        <Text fontSize="24px" fontWeight="700" letterSpacing="-0.4px">Kun challenge'i</Text>
        <Text mt="1" fontSize="15px" opacity={0.92}>{learn.challengeDone} / {total} savol · har to'g'ri javob +10 BekCoin</Text>
        <Bar mt="3" w="70%" value={learn.challengeDone / total} color="white" track="rgba(255,255,255,0.3)" />
        <HStack mt="3" gap="1.5" fontSize="14px" opacity={0.9}><Icon name="clock" size={16} /><Text>Kun tugashiga {left}</Text></HStack>
      </Box>

      {!learn.isGuest && !learn.homeworkToday && (
        <HStack mx="4" mt="3" p="3.5" gap="3" rounded="18px" bg="ab.warningSoft">
          <Box color="ab.warningText"><IoLockClosed size={18} /></Box>
          <Text flex="1" fontSize="14px" color="ab.warningText">Challenge bugun kamida 1 ta uy vazifasi savoliga javob berganingizdan keyin ochiladi.</Text>
        </HStack>
      )}

      <Section title="Uy vazifalari">
        <Group>
          {learn.isGuest ? (
            <Row icon={<IoLockClosed size={16} />} iconBg="ab.text3" title="Ustoz vazifalari" sub="Ro'yxatdan o'tgach shu yerda chiqadi" onClick={() => learn.askLogin("homework")} />
          ) : (
            HOMEWORK.map((hw) => {
              const b = bookById(hw.bookId);
              const done = learn.hw[hw.stepId]?.ok;
              return (
                <Row key={hw.id} icon={<BookArt book={b} size={32} />} iconBg="transparent" title={hw.title} sub={`${b.title} · ${done ? "bajarildi" : hw.due}`}
                  value={done ? "✓" : `Kvota ${learn.quota[hw.bookId]}`} onClick={() => openHomework(hw)} />
              );
            })
          )}
        </Group>
      </Section>
    </Screen>
  );
});

export default Tasks;
