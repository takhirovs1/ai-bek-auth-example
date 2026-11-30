import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { IoCheckmark, IoLockClosed } from "react-icons/io5";
import Button from "components/Button";
import Icon, { Img } from "components/Icon";
import { Badge, Bar } from "components/Progress";
import Screen from "components/Screen";
import learn from "store/learn.store";
import { bookById, stepsOf } from "../data/course";
import { BookArt } from "../components/Common";

const PARTS = [
  { key: "page", icon: "book-opened", label: "Kitob" },
  { key: "test", icon: "check", label: "Test" },
  { key: "homework", icon: "pencil-outline", label: "Vazifa" },
];

// Dars qatori: tartib raqami, nomi, 3 qism holati. Ro'yxatdan o'tmagan — qulf.
const LessonRow = observer(({ s, n, next, color, onTap }) => {
  const locked = learn.isGuest;
  const done = learn.isDone(s.id) && learn.part(s.id, "homework");
  return (
    <HStack as="button" onClick={() => onTap(s)} w="full" p="3.5" gap="3.5" rounded="20px" bg="ab.surface" textAlign="left" cursor="pointer"
      borderWidth="2px" borderColor={next && !locked ? color : "transparent"} _active={{ transform: "scale(0.98)" }} transition="transform 120ms">
      <Box w="48px" h="48px" minW="48px" rounded="15px" display="grid" placeItems="center" fontSize="18px" fontWeight="700"
        bg={locked ? "ab.surface2" : done ? "ab.success" : next ? color : "ab.primarySoft"} color={locked ? "ab.text3" : done || next ? "white" : "ab.primary"}>
        {locked ? <IoLockClosed size={18} /> : done ? <IoCheckmark size={24} /> : n}
      </Box>
      <Box flex="1" minW="0">
        <HStack gap="2">
          <Text fontSize="13px" color="ab.text2">{n}-dars · {s.mins} daqiqa</Text>
          {next && !locked && <Badge tone="info">Davom etish</Badge>}
        </HStack>
        <Text fontSize="17px" fontWeight="600" color={locked ? "ab.text2" : "ab.text"} truncate>{s.title}</Text>
        {!locked && (
          <HStack mt="1.5" gap="1.5">
            {PARTS.map((p) => {
              const ok = learn.part(s.id, p.key) || (p.key === "test" && learn.isDone(s.id));
              return (
                <HStack key={p.key} h="24px" px="2" gap="1" rounded="full" fontSize="12px" fontWeight="600"
                  bg={ok ? "ab.successSoft" : "ab.surface2"} color={ok ? "ab.successText" : "ab.text3"}>
                  <Icon name={ok ? "check" : p.icon} size={12} /> {p.label}
                </HStack>
              );
            })}
          </HStack>
        )}
      </Box>
      <Icon name="chevron-right" size={18} color="ab.text3" />
    </HStack>
  );
});

// Darslik ichi: bo'limlarsiz, faqat darslar ro'yxati. Mehmon uchun hammasi yopiq, ro'yxatdan o'tgach — hammasi ochiq.
const Book = observer(() => {
  const book = bookById(learn.bookId);
  const steps = stepsOf(book);
  const done = steps.filter((s) => learn.isDone(s.id)).length;
  const next = steps.find((s) => !learn.isDone(s.id)) || steps[0];
  const open = (s) => (learn.isGuest ? learn.askLogin("locked") : learn.openLesson(s));

  return (
    <Screen title={book.title} large={false} back={{ onClick: () => learn.closeBook() }}
      footer={learn.isGuest
        ? <Button onClick={() => learn.askLogin("locked")}><IoLockClosed /> Darslarni ochish — ro'yxatdan o'ting</Button>
        : <Button onClick={() => open(next)}>Davom etish · {next.title}</Button>}>
      <HStack mx="4" mt="2" p="4" gap="4" rounded="24px" bg="ab.surface" position="relative" overflow="hidden">
        <BookArt book={book} size={64} />
        <Box flex="1">
          <Text fontSize="20px" fontWeight="700">{book.title}</Text>
          <Text fontSize="13px" color="ab.text2">{book.edition} · {steps.length} ta dars</Text>
          <HStack mt="2" gap="3">
            <Bar flex="1" h={10} value={done / steps.length} color={book.color} track="ab.surface2" />
            <Text fontSize="14px" fontWeight="700">{done}/{steps.length}</Text>
          </HStack>
        </Box>
      </HStack>

      {learn.isGuest && (
        <HStack mx="4" mt="3" p="3.5" gap="3" rounded="18px" bg="ab.skyBg">
          <Img src="child_hello.webp" size={52} />
          <Text flex="1" fontSize="14px" color="ab.text2">Darslar hozircha yopiq. Telefon raqam bilan ro'yxatdan o'tsangiz, barchasi ochiladi.</Text>
        </HStack>
      )}

      <Text mx="5" mt="6" mb="2.5" fontSize="20px" fontWeight="700">Darslar</Text>
      <VStack mx="4" gap="2.5" align="stretch">
        {steps.map((s, i) => <LessonRow key={s.id} s={s} n={i + 1} next={s.id === next.id} color={book.color} onTap={open} />)}
      </VStack>
    </Screen>
  );
});

export default Book;
