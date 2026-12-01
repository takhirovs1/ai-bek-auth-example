import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useState } from "react";
import { IoCheckmarkCircle, IoEyeOutline } from "react-icons/io5";
import Icon from "components/Icon";
import { Group } from "components/List";
import { Badge, Bar, Ring } from "components/Progress";
import Screen from "components/Screen";
import family from "store/family.store";
import learn from "store/learn.store";
import { scoreLabel } from "../data/analytics";
import { BOOKS, bookById, contentFor, stepsOf } from "../data/course";
import { BookArt } from "../components/Common";
import { BookPage } from "../screens/Lesson";
import { ChildPicker } from "./Common";
import { childInfo } from "./data";

const back = { onClick: () => learn.pop() };

// Darslik (ota-ona): tanlangan bola qaysi darsliklarni o'qiyapti, progress. Kitobni faqat ko'radi.
export const ParentBooks = observer(() => {
  const info = childInfo(family.childId);
  return (
    <Screen title="Darslik" large={false} right={<ChildPicker />}>
      <Text px="4" mt="1" fontSize="15px" color="ab.text2">{info.name} · {info.grade}-sinf darsliklari</Text>
      <VStack mx="4" mt="3" gap="2.5" align="stretch">
        {BOOKS.map((b) => {
          const steps = stepsOf(b);
          const d = info.doneCount(b);
          const next = steps[d];
          return (
            <HStack as="button" key={b.id} onClick={() => learn.push("pbook", { id: b.id, child: info.id })} p="3.5" gap="3.5" rounded="22px" bg="ab.surface" textAlign="left"
              cursor="pointer" _active={{ transform: "scale(0.98)" }} transition="transform 120ms" align="center">
              <Box flex="1" minW="0">
                <Text fontSize="17px" fontWeight="700">{b.title}</Text>
                <Text fontSize="14px" color="ab.text2" truncate>{next ? `Hozir: ${next.title}` : "Hammasi o'tildi 🎉"}</Text>
                <Text mt="0.5" fontSize="12.5px" color="ab.primary">{steps.length} ta dars · {b.edition.split("·")[1]?.trim() || b.edition}</Text>
                <HStack mt="2" gap="2.5">
                  <Bar flex="1" h={6} value={d / steps.length} color={b.color} track="ab.surface2" />
                  <Text fontSize="13px" fontWeight="700">{d}/{steps.length}</Text>
                </HStack>
              </Box>
              <BookArt book={b} size={64} />
            </HStack>
          );
        })}
      </VStack>
      <HStack mx="4" mt="3" p="3.5" gap="3" rounded="16px" bg="ab.skyBg">
        <IoEyeOutline size={20} color="var(--chakra-colors-ab-primary)" />
        <Text flex="1" fontSize="14px" color="ab.text2">Ota-ona darslikni faqat ko'radi: test va uy vazifasini bola o'z telefonida bajaradi.</Text>
      </HStack>
    </Screen>
  );
});

const Status = ({ ok, err, label }) => (
  <HStack gap="1" fontSize="13px" fontWeight="600" color={ok ? "ab.successText" : err ? "ab.warningText" : "ab.text3"}>
    <Box w="8px" h="8px" rounded="full" bg={ok ? "ab.success" : err ? "ab.warning" : "ab.stroke2"} />
    <Text>{label}</Text>
  </HStack>
);

// Darslik ichi (ota-ona): har dars — test natijasi, uy vazifasi holati; bosilsa sahifani ko'rish.
export const ParentBookScreen = observer(({ params }) => {
  const book = bookById(params.id);
  const info = childInfo(params.child);
  const steps = stepsOf(book);
  const d = info.doneCount(book);
  return (
    <Screen title={book.title} large={false} back={back}>
      <HStack mx="4" mt="2" p="4" gap="4" rounded="24px" bg="ab.surface">
        <BookArt book={book} size={60} />
        <Box flex="1">
          <Text fontSize="13px" color="ab.text2">{info.name} · {book.edition}</Text>
          <HStack mt="2" gap="3">
            <Bar flex="1" h={10} value={d / steps.length} color={book.color} track="ab.surface2" />
            <Text fontSize="14px" fontWeight="700">{d}/{steps.length}</Text>
          </HStack>
        </Box>
      </HStack>
      <Group mx="4" mt="3">
        {steps.map((s, i) => {
          const l = info.lesson(book, s);
          const cur = i === d;
          return (
            <HStack as="button" key={s.id} onClick={() => learn.push("ppage", { book: book.id, step: s.id, child: info.id })} w="full" px="4" py="3" gap="3" textAlign="left"
              cursor="pointer" _active={{ bg: "ab.surface2" }}>
              <Box w="34px" h="34px" minW="34px" rounded="full" display="grid" placeItems="center" fontSize="14px" fontWeight="800"
                bg={l.done ? "ab.primary" : cur ? "ab.primarySoft" : "ab.surface2"} color={l.done ? "white" : cur ? "ab.primary" : "ab.text3"}>{l.done ? "⭐" : i + 1}</Box>
              <Box flex="1" minW="0">
                <HStack gap="2"><Text fontSize="16px" fontWeight="600" truncate>{s.title}</Text>{cur && <Badge tone="info">Hozir</Badge>}</HStack>
                <HStack mt="1" gap="3">
                  <Status ok={l.test && !l.test.mistakes} err={l.test?.mistakes} label={l.test ? `Test ${l.test.correct}/${l.test.total}` : "Test —"} />
                  <Status ok={l.hw?.ok} err={l.hw && !l.hw.ok} label={l.hw ? (l.hw.ok ? "Uy vazifasi ✓" : "Uy vazifasi ✗") : "Uy vazifasi —"} />
                </HStack>
              </Box>
              <Icon name="chevron-right" size={16} color="ab.text3" />
            </HStack>
          );
        })}
      </Group>
    </Screen>
  );
});

// Kitob sahifasi — faqat ko'rish (ota-ona). PDF ko'ruvchi: masshtab, bet; ostida bolaning shu dars natijasi.
export const ParentPageScreen = observer(({ params }) => {
  const book = bookById(params.book);
  const step = stepsOf(book).find((s) => s.id === params.step);
  const content = contentFor(book, step);
  const info = childInfo(params.child);
  const l = info.lesson(book, step);
  const [zoom, setZoom] = useState(1);
  return (
    <Screen title={`${content.page.no}-bet · ${step.title}`} large={false} back={back}>
      <HStack mx="4" mt="1" mb="2" gap="2" justify="center">
        <Badge tone="neutral"><IoEyeOutline style={{ marginRight: 4 }} /> Faqat ko'rish</Badge>
      </HStack>
      <Box mx="3" p="4" pb="16" rounded="24px" bg="ab.surface2" position="relative" overflow="hidden">
        <Box transform={`scale(${zoom})`} transformOrigin="top center" transition="transform 220ms var(--ease-dolly)">
          <Box rounded="6px" overflow="hidden" boxShadow="0 2px 4px rgba(16,24,40,0.08), 0 18px 40px rgba(16,24,40,0.18)"><BookPage page={content.page} /></Box>
        </Box>
        <HStack position="absolute" left="0" right="0" bottom="3" justify="center" gap="2">
          <HStack className="liquid" h="40px" px="1" rounded="full" gap="0">
            <Box as="button" onClick={() => setZoom((z) => Math.max(1, z - 0.25))} aria-label="Kichraytirish" w="36px" h="36px" fontSize="20px" fontWeight="600" cursor="pointer">−</Box>
            <Text px="1" fontSize="13px" fontWeight="600" minW="44px" textAlign="center">{Math.round(zoom * 100)}%</Text>
            <Box as="button" onClick={() => setZoom((z) => Math.min(1.75, z + 0.25))} aria-label="Kattalashtirish" w="36px" h="36px" fontSize="20px" fontWeight="600" cursor="pointer">+</Box>
          </HStack>
          <Box className="liquid" h="40px" px="4" rounded="full" display="flex" alignItems="center" fontSize="14px" fontWeight="600">{content.page.no} / 120</Box>
        </HStack>
      </Box>

      <Text mx="5" mt="5" mb="2" fontSize="13px" color="ab.text2" textTransform="uppercase" letterSpacing="0.4px">{info.name}ning natijasi</Text>
      <Group mx="4">
        <HStack px="4" py="3" gap="3">
          <Box w="32px" h="32px" rounded="9px" bg="ab.success" color="white" display="grid" placeItems="center"><Icon name="check" size={18} /></Box>
          <Box flex="1">
            <Text fontSize="16px">Test</Text>
            <Text fontSize="13px" color="ab.text2">{l.test ? `${l.test.correct} ta to'g'ri · ${l.test.mistakes} ta xato` : "Hali ishlanmagan"}</Text>
          </Box>
          {l.test && (l.test.mistakes ? <Badge tone="warning">{l.test.mistakes} xato</Badge> : <Box color="ab.success"><IoCheckmarkCircle size={22} /></Box>)}
        </HStack>
        <HStack px="4" py="3" gap="3">
          <Box w="32px" h="32px" rounded="9px" bg="ab.warning" color="white" display="grid" placeItems="center"><Icon name="pencil-outline" size={18} /></Box>
          <Box flex="1">
            <Text fontSize="16px">Uy vazifasi · {content.homework.ref}</Text>
            <Text fontSize="13px" color="ab.text2">
              {!l.hw ? "Hali bajarilmagan" : l.hw.ok ? `Bajarildi · ${l.hw.attempts} urinish${l.hw.ai ? " · AI yordamida (−5%)" : ""}` : `Xato · ${l.hw.attempts} urinish`}
            </Text>
          </Box>
          {l.hw && (l.hw.ok ? <Box color="ab.success"><IoCheckmarkCircle size={22} /></Box> : <Badge tone="warning">Xato</Badge>)}
        </HStack>
      </Group>
      <Text mx="5" mt="3" fontSize="13px" color="ab.text3">Topshiriq: {content.homework.task}</Text>
    </Screen>
  );
});

// Fan bo'yicha tahlil (ota-ona): umumiy progress, Darslar / Testlar, filtr — Hammasi / Bajarilgan / Xatolar.
export const ParentSubjectScreen = observer(({ params }) => {
  const book = bookById(params.id);
  const info = childInfo(params.child || family.childId);
  const steps = stepsOf(book);
  const v = info.score(book);
  const [tab, setTab] = useState("hw");
  const [filter, setFilter] = useState("all");
  const rows = steps.map((s, i) => ({ s, n: i + 1, l: info.lesson(book, s) }));
  const it = (r) => (tab === "hw" ? r.l.hw : r.l.test);
  const isOk = (r) => (tab === "hw" ? r.l.hw?.ok : r.l.test && !r.l.test.mistakes);
  const isErr = (r) => (tab === "hw" ? r.l.hw && !r.l.hw.ok : r.l.test?.mistakes > 0);
  const list = rows.filter((r) => (filter === "all" ? true : filter === "ok" ? isOk(r) : isErr(r)));
  const count = { all: rows.length, ok: rows.filter(isOk).length, err: rows.filter(isErr).length };
  const ai = rows.filter((r) => r.l.hw?.ai).length;
  return (
    <Screen title={book.title} large={false} back={back}>
      <HStack mx="4" mt="2" p="5" gap="4" rounded="26px" color="white" bg="ab.primary" bgImage="linear-gradient(135deg, #6F8DFF 0%, #4065F4 55%, #2F51DB 100%)">
        <Ring value={v} size={92} stroke={10} color="white"><Text fontSize="21px" fontWeight="800">{Math.round(v * 100)}%</Text></Ring>
        <Box>
          <Text fontSize="20px" fontWeight="700">{scoreLabel(v)}</Text>
          <Text fontSize="14px" opacity={0.9}>{info.name}ning umumiy progressi</Text>
          <Box mt="2" w="fit-content" px="3" py="1" rounded="full" bg="whiteAlpha.300" fontSize="13px" fontWeight="600">{info.doneCount(book)} / {steps.length} dars</Box>
        </Box>
      </HStack>
      <HStack mx="4" mt="3" p="1" rounded="14px" bg="ab.surface" gap="1">
        {[["hw", "Uy vazifalari"], ["test", "Testlar"]].map(([id, l]) => (
          <Box as="button" key={id} onClick={() => setTab(id)} flex="1" h="44px" rounded="11px" fontSize="16px" fontWeight="600" cursor="pointer"
            bg={tab === id ? "ab.primary" : "transparent"} color={tab === id ? "white" : "ab.text2"}>{l}</Box>
        ))}
      </HStack>
      {tab === "hw" && ai > 0 && <Text mx="5" mt="3" fontSize="14px" color="ab.primary" fontWeight="600">AI-BEK yordamida: {ai} ta (−5%)</Text>}
      <HStack mx="4" mt="3" gap="2">
        {[["all", "Hammasi"], ["ok", "Bajarilgan"], ["err", "Xatolar"]].map(([id, l]) => (
          <HStack as="button" key={id} onClick={() => setFilter(id)} h="40px" px="3.5" gap="2" rounded="full" fontSize="15px" fontWeight="600" cursor="pointer"
            bg={filter === id ? "ab.primary" : "ab.surface"} color={filter === id ? "white" : "ab.text"}>
            <Text>{l}</Text><Text opacity={0.7}>{count[id]}</Text>
          </HStack>
        ))}
      </HStack>
      <Group mx="4" mt="3">
        {list.map((r) => {
          const x = it(r);
          return (
            <HStack as="button" key={r.s.id} onClick={() => learn.push("ppage", { book: book.id, step: r.s.id, child: info.id })} w="full" px="4" py="3.5" gap="3" textAlign="left"
              cursor="pointer" _active={{ bg: "ab.surface2" }}>
              <Box flex="1" minW="0">
                <HStack gap="2" flexWrap="wrap">
                  <Text fontSize="16px" fontWeight="600">{r.n}-dars · {r.s.title}</Text>
                  {tab === "hw" && x?.ai && <Badge tone="info">AI-BEK</Badge>}
                  {isErr(r) && <Badge tone="warning">Xato</Badge>}
                </HStack>
                <Text fontSize="13.5px" color="ab.text2">
                  {!x ? "Hali bajarilmagan" : tab === "hw" ? `${x.ok ? 1 : 0} / 1 topshiriq · ${x.attempts} urinish` : `${x.correct} / ${x.total} to'g'ri`}
                </Text>
              </Box>
              {isOk(r) ? <Box color="ab.success"><IoCheckmarkCircle size={22} /></Box> : <Icon name="chevron-right" size={16} color="ab.text3" />}
            </HStack>
          );
        })}
        {!list.length && <Text px="4" py="5" fontSize="15px" color="ab.text3">Bu filtr bo'yicha hech narsa yo'q</Text>}
      </Group>
    </Screen>
  );
});
