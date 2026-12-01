import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { IoCheckmark, IoCheckmarkCircle, IoChevronDown } from "react-icons/io5";
import Button from "components/Button";
import Icon, { Img } from "components/Icon";
import { Group, GroupLabel } from "components/List";
import { Badge, Bar, Ring } from "components/Progress";
import Screen from "components/Screen";
import Sheet from "components/Sheet";
import appStore from "store/app.store";
import family from "store/family.store";
import learn, { DAILY_COIN_LIMIT } from "store/learn.store";
import { lessonStats, overallScore, scoreLabel, subjectScore } from "../data/analytics";
import { BOOKS, bookById, stepsOf } from "../data/course";

const back = { onClick: () => learn.pop() };
const fmt = (n) => n.toLocaleString("ru-RU").replace(/,/g, " ");

// Brend gradient kartasi (AI-Bek ranglari) — bir xil ko'rinish uchun.
const Hero = ({ children, ...props }) => (
  <Box mx="4" mt="2" p="5" rounded="26px" color="white" position="relative" overflow="hidden" bg="ab.primary"
    bgImage="linear-gradient(135deg, #6F8DFF 0%, #4065F4 55%, #2F51DB 100%)" {...props}>
    {children}
  </Box>
);

// ---------- Yutuqlar: hammasi ----------
export const ACHIEVEMENTS = [
  { id: "first", img: "achievement_goal.webp", t: "Birinchi dars", d: "Birinchi darsni tugat", v: () => Math.min(1, learn.done.length), max: 1 },
  { id: "three", img: "achievement_coin.webp", t: "3 ta dars", d: "3 ta dars testini tugat", v: () => Math.min(3, learn.done.length), max: 3 },
  { id: "ai", img: "achievement_watch.webp", t: "AI do'sti", d: "AI-Bek'ga birinchi savolni ber", v: () => Math.min(1, learn.chat.length ? 1 : 0), max: 1 },
  { id: "hw5", img: "achievement_goal.webp", t: "Uy vazifachi", d: "5 ta uy vazifasini bajar", v: () => Math.min(5, Object.values(learn.hw).filter((h) => h.ok).length), max: 5 },
  { id: "self", img: "achievement_coin.webp", t: "Mustaqil", d: "AI yordamisiz 3 ta uy vazifasi", v: () => Math.min(3, Object.values(learn.hw).filter((h) => h.ok && !h.ai).length), max: 3 },
  { id: "streak7", img: "achievement_watch.webp", t: "Hafta streak", d: "7 kun ketma-ket o'qi", v: () => Math.min(7, learn.streak), max: 7 },
  { id: "coins", img: "achievement_coin.webp", t: "BekCoin 500", d: "Jami 500 BekCoin yig'", v: () => Math.min(500, learn.earned), max: 500 },
  { id: "challenge", img: "achievement_goal.webp", t: "Challenge ustasi", d: "Kunlik challenge'da 5/5", v: () => Math.min(5, learn.challengeDone), max: 5 },
  { id: "top", img: "culer.png", t: "Sinf yetakchisi", d: "Sinf reytingida 1-o'rin", v: () => 0, max: 1 },
];

export const AchievementsScreen = observer(() => {
  const got = ACHIEVEMENTS.filter((a) => a.v() >= a.max).length;
  return (
    <Screen title="Yutuqlar" large={false} back={back}>
      <Hero>
        <Img src="achievement_goal.webp" size={84} position="absolute" right="10px" top="10px" opacity={0.95} />
        <Text fontSize="13px" fontWeight="600" opacity={0.85}>Mening yutuqlarim</Text>
        <HStack mt="1" align="baseline" gap="1.5"><Text fontSize="34px" fontWeight="800">{got}</Text><Text fontSize="18px" opacity={0.85}>/ {ACHIEVEMENTS.length}</Text></HStack>
        <Bar mt="3" w="65%" value={got / ACHIEVEMENTS.length} color="white" track="rgba(255,255,255,0.3)" />
      </Hero>
      <Box mx="4" mt="4" display="grid" gridTemplateColumns="1fr 1fr 1fr" gap="2.5">
        {ACHIEVEMENTS.map((a) => {
          const v = a.v();
          const on = v >= a.max;
          return (
            <VStack key={a.id} py="3.5" px="2" gap="1" rounded="18px" bg="ab.surface" textAlign="center">
              <Img src={a.img} size={56} filter={on ? "none" : "grayscale(1) opacity(0.35)"} />
              <Text fontSize="13px" fontWeight="700" color={on ? "ab.text" : "ab.text2"} lineHeight="1.2">{a.t}</Text>
              <Text fontSize="11.5px" color="ab.text3" lineHeight="1.25">{a.d}</Text>
              {on ? <Badge tone="success" mt="1">Olingan</Badge> : (
                <Box w="full" mt="1.5"><Bar h={6} value={v / a.max} track="ab.surface2" /><Text mt="1" fontSize="11px" color="ab.text3">{v}/{a.max}</Text></Box>
              )}
            </VStack>
          );
        })}
      </Box>
    </Screen>
  );
});

// ---------- BekCoin (ai-bek BekCoin sahifasi kabi) ----------
export const BekCoinScreen = observer(() => {
  const hw = learn.coinLog.homework;
  const hwTotal = Object.values(hw).reduce((a, b) => a + b, 0);
  const hwMax = Math.max(1, ...Object.values(hw));
  return (
    <Screen title="BekCoin" large={false} back={back}>
      <Hero>
        <Text fontSize="15px" opacity={0.9}>Hozirgi balansing</Text>
        <HStack mt="1" gap="2.5"><Img src="coin.png" size={44} /><Text fontSize="40px" fontWeight="800">{learn.coins}</Text></HStack>
        <HStack mt="4" gap="2.5">
          {[["Jami yig'ilgan", `+${learn.earned}`], ["Sarflangan", learn.coinLog.spent ? `−${learn.coinLog.spent}` : "0"]].map(([t, v]) => (
            <Box key={t} flex="1" p="3" rounded="16px" bg="whiteAlpha.200"><Text fontSize="13px" opacity={0.85}>{t}</Text><Text fontSize="20px" fontWeight="700">{v}</Text></Box>
          ))}
        </HStack>
        <Button mt="4" variant="tinted" onClick={() => learn.push("market")}>Sovrinlarga almashtirish</Button>
      </Hero>

      <Box mx="4" mt="3" p="4" rounded="20px" bg="ab.surface">
        <HStack justify="space-between"><Text fontSize="17px" fontWeight="700">Bugun</Text><Text fontSize="17px" fontWeight="700" color="ab.primary">{learn.coinsToday}/{DAILY_COIN_LIMIT}</Text></HStack>
        <Bar mt="2.5" value={learn.coinsToday / DAILY_COIN_LIMIT} track="ab.surface2" />
        {!learn.coinsToday && <Text mt="2.5" fontSize="14px" color="ab.text2">Bugun hali BekCoin yig'ilmagan. Challenge uchun avval kamida 1 ta uy vazifasi savoliga javob ber.</Text>}
      </Box>

      <Box mx="4" mt="3" p="4" rounded="20px" bg="ab.surface">
        <HStack justify="space-between" mb="3"><Text fontSize="17px" fontWeight="700">Qayerdan yig'ilgan</Text><Text fontSize="17px" fontWeight="700">{learn.earned}</Text></HStack>
        <HStack gap="3">
          <Box w="40px" h="40px" minW="40px" rounded="12px" bg="ab.primarySoft" color="ab.primary" display="grid" placeItems="center"><Icon name="book-opened" size={20} /></Box>
          <Text flex="1" fontSize="16px" fontWeight="600">Uy vazifalari</Text><Text fontSize="16px" fontWeight="700">{hwTotal}</Text>
        </HStack>
        {Object.entries(hw).map(([id, v]) => (
          <Box key={id} ml="52px" mt="2">
            <HStack justify="space-between" fontSize="14px" color="ab.text2"><Text>{bookById(id).title}</Text><Text>{v}</Text></HStack>
            <Bar mt="1" h={6} value={v / hwMax} track="ab.surface2" />
          </Box>
        ))}
        <Box h="0.5px" bg="ab.separator" my="3" />
        <HStack gap="3">
          <Box w="40px" h="40px" minW="40px" rounded="12px" bg="ab.warningSoft" color="ab.warning" display="grid" placeItems="center"><Icon name="bolt2" size={20} /></Box>
          <Text flex="1" fontSize="16px" fontWeight="600">Kunlik challenge</Text><Text fontSize="16px" fontWeight="700">{learn.coinLog.challenge}</Text>
        </HStack>
        <HStack mt="4" p="3" rounded="14px" bg="ab.surface2" justify="space-around" textAlign="center">
          <Box><Text fontSize="13px" color="ab.text2">Yig'ilgan</Text><Text fontSize="18px" fontWeight="700">{learn.earned}</Text></Box>
          <Box><Text fontSize="13px" color="ab.text2">Sarflangan</Text><Text fontSize="18px" fontWeight="700" color={learn.coinLog.spent ? "ab.error" : "ab.text"}>{learn.coinLog.spent ? `−${learn.coinLog.spent}` : 0}</Text></Box>
          <Box><Text fontSize="13px" color="ab.text2">Hozir</Text><Text fontSize="18px" fontWeight="700" color="ab.primary">{learn.coins}</Text></Box>
        </HStack>
      </Box>

      <Box mx="4" mt="3" p="4" rounded="20px" bg="ab.surface">
        <Text fontSize="17px" fontWeight="700" mb="3">Qanday yig'iladi</Text>
        {[
          ["ab.primary", "Uy vazifasi", "Har bir fanning kunlik kvotasi bor. AI yordami (−5%) va xato uni biroz kamaytiradi — avval o'zing urinib ko'r."],
          ["ab.warning", "Kunlik challenge", "Bugun uy vazifasiga birinchi javobdan keyin ochiladi. Har to'g'ri javob BekCoin beradi."],
          ["ab.text3", `Kunlik limit — ${DAILY_COIN_LIMIT}`, "Bir kunda bundan ko'p yig'ib bo'lmaydi. Har kuni kirsang, ko'proq yig'asan."],
        ].map(([c, t, d]) => (
          <HStack key={t} align="flex-start" gap="3" mb="3">
            <Box mt="7px" w="9px" h="9px" minW="9px" rounded="full" bg={c} />
            <Box><Text fontSize="16px" fontWeight="600">{t}</Text><Text fontSize="14px" color="ab.text2" lineHeight="1.45">{d}</Text></Box>
          </HStack>
        ))}
        <Text fontSize="13px" color="ab.text3">Testlarda BekCoin va XP berilmaydi — test natijasi «Fanlar bo'yicha tahlil»ga yoziladi.</Text>
      </Box>
    </Screen>
  );
});

// ---------- Fanlar bo'yicha tahlil ----------
const tone = (v) => (v >= 0.8 ? "ab.success" : v >= 0.5 ? "ab.warning" : "ab.error");

export const AnalysisScreen = observer(() => {
  const all = overallScore();
  return (
    <Screen title="Barcha fanlar" large={false} back={back}>
      <Hero display="flex" flexDirection="column" alignItems="center" textAlign="center">
        <Ring value={all} size={132} stroke={12} color="white">
          <Text fontSize="30px" fontWeight="800">{Math.round(all * 100)}%</Text>
        </Ring>
        <Text mt="3" fontSize="22px" fontWeight="700">{scoreLabel(all)}</Text>
        <Text fontSize="15px" opacity={0.9}>Mening umumiy progressim · test va uy vazifalari</Text>
      </Hero>
      <Group mx="4" mt="3">
        {BOOKS.map((b) => {
          const v = subjectScore(b);
          return (
            <HStack as="button" key={b.id} onClick={() => learn.push("subject", { id: b.id })} w="full" px="4" py="3.5" gap="3" textAlign="left" cursor="pointer"
              _active={{ bg: "ab.surface2" }}>
              <Box flex="1">
                <Text fontSize="17px" fontWeight="600">{b.title}</Text>
                <Text fontSize="13.5px" color={v ? tone(v) : "ab.text3"} fontWeight="600">{Math.round(v * 100)}% bajarildi</Text>
                <Bar mt="2" h={6} value={v} color={tone(v)} track="ab.surface2" />
              </Box>
              <Icon name="chevron-right" size={18} color="ab.text3" />
            </HStack>
          );
        })}
      </Group>
    </Screen>
  );
});

// Fan ichida: Darslar (uy vazifasi) / Testlar; filtr — Hammasi / Bajarilgan / Xatolar.
export const SubjectScreen = observer(({ params }) => {
  const book = bookById(params.id);
  const steps = stepsOf(book);
  const v = subjectScore(book);
  const [tab, setTab] = useState("hw");
  const [filter, setFilter] = useState("all");
  const rows = steps.map((s, i) => ({ s, n: i + 1, st: lessonStats(s) }));
  const item = (r) => (tab === "hw" ? r.st.hw : r.st.test);
  const isErr = (r) => (tab === "hw" ? r.st.hw && !r.st.hw.ok : r.st.test && r.st.test.mistakes > 0);
  const isOk = (r) => (tab === "hw" ? r.st.hw?.ok : r.st.test && r.st.test.mistakes === 0);
  const list = rows.filter((r) => (filter === "all" ? true : filter === "ok" ? isOk(r) : isErr(r)));
  const count = { all: rows.length, ok: rows.filter(isOk).length, err: rows.filter(isErr).length };
  const aiCount = rows.filter((r) => r.st.hw?.ai).length;

  return (
    <Screen title={book.title} large={false} back={back}>
      <Hero display="flex" alignItems="center" gap="4">
        <Ring value={v} size={96} stroke={10} color="white"><Text fontSize="22px" fontWeight="800">{Math.round(v * 100)}%</Text></Ring>
        <Box>
          <Text fontSize="20px" fontWeight="700">{scoreLabel(v)}</Text>
          <Text fontSize="14px" opacity={0.9}>Mening umumiy progressim</Text>
          <Box mt="2" w="fit-content" px="3" py="1" rounded="full" bg="whiteAlpha.300" fontSize="13px" fontWeight="600">
            {steps.filter((s) => learn.isDone(s.id)).length} / {steps.length} dars
          </Box>
        </Box>
      </Hero>

      <HStack mx="4" mt="3" p="1" rounded="14px" bg="ab.surface" gap="1">
        {[["hw", "Uy vazifalari"], ["test", "Testlar"]].map(([id, l]) => (
          <Box as="button" key={id} onClick={() => setTab(id)} flex="1" h="44px" rounded="11px" fontSize="16px" fontWeight="600" cursor="pointer"
            bg={tab === id ? "ab.primary" : "transparent"} color={tab === id ? "white" : "ab.text2"}>{l}</Box>
        ))}
      </HStack>

      {tab === "hw" && aiCount > 0 && <Text mx="5" mt="3" fontSize="14px" color="ab.primary" fontWeight="600">AI-BEK yordamida: {aiCount} ta (−5%)</Text>}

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
          const it = item(r);
          return (
            <HStack key={r.s.id} px="4" py="3.5" gap="3" align="flex-start">
              <Box flex="1" minW="0">
                <HStack gap="2" flexWrap="wrap">
                  <Text fontSize="16px" fontWeight="600">{r.n}-dars · {tab === "hw" ? contentRef(book, r.s) : r.s.title}</Text>
                  {tab === "hw" && it?.ok && it.firstTry && <Badge tone="success">1-urinishda</Badge>}
                  {tab === "hw" && it?.ai && <Badge tone="info">AI-BEK yordamida</Badge>}
                  {isErr(r) && <Badge tone="warning">Xato</Badge>}
                </HStack>
                <Text fontSize="13.5px" color="ab.text2">
                  {!it ? "Hali bajarilmagan" : tab === "hw" ? `${it.ok ? 1 : 0} / 1 topshiriq · ${it.attempts} urinish` : `${it.correct} / ${it.total} to'g'ri`}
                </Text>
              </Box>
              {it && (isOk(r) ? <Box color="ab.success"><IoCheckmarkCircle size={22} /></Box> : null)}
            </HStack>
          );
        })}
        {!list.length && <Text px="4" py="5" fontSize="15px" color="ab.text3">Bu filtr bo'yicha hech narsa yo'q</Text>}
      </Group>
    </Screen>
  );
});

const contentRef = (book, step) => (step.content || stepsOf(book).find((x) => x.content)?.content)?.homework.ref || "Uy vazifasi";

// ---------- Streak dialogi ----------
const WEEK = ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"];

export const StreakSheet = observer(() => {
  const today = (new Date().getDay() + 6) % 7;
  return (
    <Sheet open={learn.streakSheet} onClose={() => learn.openStreak(false)} title="">
      <VStack gap="0" textAlign="center" mt="-2">
        <Text fontSize="64px" lineHeight="1">🔥</Text>
        <Text mt="2" fontSize="28px" fontWeight="800">{learn.streak} kun</Text>
        <Text fontSize="16px" color="ab.text2">ketma-ket o'qiyapsan</Text>
      </VStack>
      <HStack mt="5" p="3" rounded="18px" bg="ab.surface" justify="space-between">
        {WEEK.map((d, i) => {
          const on = learn.streak > 0 && i <= today && i > today - learn.streak;
          return (
            <VStack key={d} gap="1.5">
              <Text fontSize="12px" color={i === today ? "ab.primary" : "ab.text3"} fontWeight="600">{d}</Text>
              <Box w="34px" h="34px" rounded="full" display="grid" placeItems="center" bg={on ? "ab.warning" : "ab.surface2"} color="white"
                boxShadow={i === today ? "0 0 0 2px var(--chakra-colors-ab-primary)" : "none"}>
                {on ? <IoCheckmark size={18} /> : null}
              </Box>
            </VStack>
          );
        })}
      </HStack>
      <Box mt="3" p="4" rounded="18px" bg="ab.surface">
        <Text fontSize="16px" fontWeight="600">Streakni qanday saqlayman?</Text>
        <Text mt="1" fontSize="14px" color="ab.text2" lineHeight="1.5">Har kuni kamida 1 ta uy vazifasi yoki test bajaring. Bir kun o'tkazib yuborsangiz, streak 0 dan boshlanadi.</Text>
      </Box>
      <Button mt="4" onClick={() => { learn.openStreak(false); learn.setTab("tasks"); }}>Bugungi vazifaga o'tish</Button>
    </Sheet>
  );
});

// ---------- Obuna (bola o'zi uchun; ai-bek: Obuna → To'lov) ----------
const BASE = 100000; // namuna narx, so'm/oy
const PERIODS = [
  { months: 1, off: 0 },
  { months: 6, off: 30 },
  { months: 12, off: 50 },
];
const FEATURES = [
  ["book-opened", "Barcha darsliklar va darslar"],
  ["star", "AI-ustoz 24/7"],
  ["graph", "Nazorat va tahlil"],
  ["bolt2", "BekCoin motivatsiya"],
];

export const SubscriptionScreen = observer(() => {
  const [sel, setSel] = useState(PERIODS[1]);
  const perMonth = Math.round(BASE * (1 - sel.off / 100));
  const total = perMonth * sel.months;
  const save = (BASE - perMonth) * sel.months;
  const s = learn.sub;
  return (
    <Screen title="Obuna" large={false} back={back}
      footer={<Button onClick={() => learn.push("payment", { months: sel.months, off: sel.off, total, perMonth })}>{s.status === "active" ? "Obunani uzaytirish" : "Obuna sotib olish"} · {fmt(total)} so'm</Button>}>
      <Hero>
        <Box position="absolute" w="220px" h="220px" rounded="full" right="-70px" top="-90px" bg="whiteAlpha.200" />
        <img src="/aibek/icons/logo.svg" alt="AI-BEK" style={{ height: 22, filter: "brightness(0) invert(1)" }} />
        <Text mt="3" fontSize="22px" fontWeight="700">AI-BEK obunasi</Text>
        <HStack mt="3" gap="3">
          <Img src="child_boy_avatar.png" size={44} rounded="full" bg="ab.avatarBoy" />
          <Box flex="1">
            <Text fontSize="16px" fontWeight="600">{learn.name || "O'quvchi"}</Text>
            <Text fontSize="13.5px" opacity={0.9}>{learn.grade}-sinf · {s.daysLeft} kun qoldi</Text>
          </Box>
          <Box px="3" py="1.5" rounded="full" bg="white" color={s.status === "active" ? "ab.successText" : "ab.primary"} fontSize="14px" fontWeight="700">
            {s.status === "active" ? "Pullik" : "Bepul sinov"}
          </Box>
        </HStack>
      </Hero>

      <Box mx="4" mt="3" display="grid" gridTemplateColumns="1fr 1fr" gap="2.5">
        {FEATURES.map(([i, t]) => (
          <HStack key={t} p="3" gap="2.5" rounded="16px" bg="ab.surface">
            <Box w="32px" h="32px" minW="32px" rounded="10px" bg="ab.primarySoft" color="ab.primary" display="grid" placeItems="center"><Icon name={i} size={18} /></Box>
            <Text fontSize="13.5px" fontWeight="600" lineHeight="1.25">{t}</Text>
          </HStack>
        ))}
      </Box>

      <GroupLabel>Obuna muddati</GroupLabel>
      <HStack mx="4" p="1" rounded="16px" bg="ab.surface" gap="1">
        {PERIODS.map((p) => {
          const on = p.months === sel.months;
          return (
            <Box as="button" key={p.months} onClick={() => setSel(p)} flex="1" h="56px" rounded="13px" position="relative" cursor="pointer"
              bg={on ? "ab.primary" : "transparent"} color={on ? "white" : "ab.text"}>
              <Text fontSize="17px" fontWeight="700">{p.months} oy</Text>
              {p.off > 0 && <Text fontSize="12px" fontWeight="700" color={on ? "white" : "ab.success"}>−{p.off}%</Text>}
            </Box>
          );
        })}
      </HStack>

      <Box mx="4" mt="3" p="4" rounded="20px" bg="ab.surface">
        <Text fontSize="15px" color="ab.text2">Sizning tanlovingiz · {sel.months} oy</Text>
        {save > 0 && <Badge tone="success" mt="2">Tejash {fmt(save)} so'm</Badge>}
        <HStack mt="2" align="baseline" gap="2">
          <Text fontSize="30px" fontWeight="800" color="ab.primary">{fmt(total)} so'm</Text>
          {sel.off > 0 && <Text fontSize="15px" color="ab.text3" textDecoration="line-through">{fmt(BASE * sel.months)}</Text>}
        </HStack>
        <Text fontSize="14px" color="ab.text2">{fmt(perMonth)} so'm / oy · faqat siz uchun</Text>
      </Box>
      <Text mx="5" mt="3" fontSize="12.5px" color="ab.text3">Narxlar namuna. Haqiqiy tariflar ilova serveridan keladi.</Text>
    </Screen>
  );
});

const PROVIDERS = [
  { id: "payme", name: "Payme", img: "payme.png", bg: "linear-gradient(90deg, #00575A 0%, #2CB8B3 60%, #4FE1E1 100%)" },
  { id: "click", name: "Click", img: "click.png", bg: "linear-gradient(90deg, #00356F 0%, #2F6FD6 60%, #5C9AF9 100%)" },
  { id: "uzum", name: "Uzum", img: "uzum.png", bg: "linear-gradient(90deg, #650CC9 0%, #8B45E6 60%, #B77EFF 100%)" },
];

// To'lov: tarif xulosasi, promokod, to'lov usuli → holat oynasi (tayyorlanmoqda → tekshirish → muvaffaqiyat).
export const PaymentScreen = observer(({ params }) => {
  const [promo, setPromo] = useState(false);
  const [phase, setPhase] = useState(null); // null | creating | pending | checking | success
  const [provider, setProvider] = useState(null);

  useEffect(() => {
    if (phase === "creating") { const t = setTimeout(() => setPhase("pending"), 1200); return () => clearTimeout(t); }
    if (phase === "checking") { const t = setTimeout(() => setPhase("success"), 1500); return () => clearTimeout(t); }
    return undefined;
  }, [phase]);

  const pay = (p) => { setProvider(p); setPhase("creating"); };
  const done = () => {
    if (params.family) family.buyPro(params.family, params.months);
    else learn.activatePlan({ months: params.months });
    setPhase(null);
    learn.pop();
    learn.pop();
    appStore.showToast(params.family ? `Pro faollashtirildi: ${params.names} 🎉` : "Obuna faollashtirildi 🎉");
  };

  return (
    <Screen title="To'lov" large={false} back={back}>
      <Hero>
        <Text fontSize="15px" opacity={0.9}>Tarif: {params.family ? `${params.family.length} bola` : `${learn.grade}-sinf`} · {params.months} oy</Text>
        <HStack mt="1" align="baseline" gap="2" flexWrap="wrap">
          <Text fontSize="28px" fontWeight="800">{fmt(params.total)} so'm</Text>
          {params.off > 0 && <Text fontSize="15px" opacity={0.7} textDecoration="line-through">{fmt((params.base || BASE) * params.months)}</Text>}
        </HStack>
        {params.off > 0 && <Text fontSize="15px" fontWeight="600">−{params.off}% chegirma</Text>}
        <Box h="1px" bg="whiteAlpha.400" my="3" />
        {[[params.family ? "Farzandlar" : "O'quvchi", params.names || learn.name || "O'quvchi"], ["Amal qilish muddati", `${params.months} oy`], ["Oylik", `${fmt(params.perMonth)} so'm`]].map(([k, v]) => (
          <HStack key={k} justify="space-between" fontSize="15px" py="1"><Text opacity={0.9}>{k}</Text><Text fontWeight="600">{v}</Text></HStack>
        ))}
        <Text mt="1" fontSize="14px" opacity={0.85}>To'lovdan so'ng darhol amal qila boshlaydi</Text>
      </Hero>

      <Box as="button" onClick={() => setPromo((v) => !v)} mx="5" mt="3" h="44px" color="ab.primary" fontSize="16px" fontWeight="600" cursor="pointer"
        display="flex" alignItems="center" gap="1">Promokod bormi? <IoChevronDown /></Box>
      {promo && (
        <HStack mx="4" p="1.5" pl="4" rounded="16px" bg="ab.surface" gap="2">
          <Box as="input" placeholder="Promokodni kiriting" flex="1" bg="transparent" border="0" outline="0" color="ab.text" fontSize="17px" />
          <Button size="md" variant="secondary" onClick={() => appStore.showToast("Bunday promokod topilmadi")}>Qo'llash</Button>
        </HStack>
      )}

      <Box mx="4" mt="3" p="4" rounded="20px" bg="ab.surface">
        <Text fontSize="17px" fontWeight="700" mb="3">To'lov usulini tanlang</Text>
        <VStack gap="2.5" align="stretch">
          {PROVIDERS.map((p) => (
            <HStack as="button" key={p.id} onClick={() => pay(p)} h="60px" px="4" rounded="16px" cursor="pointer" bgImage={p.bg} justify="space-between"
              _active={{ transform: "scale(0.98)" }} transition="transform 120ms">
              <Box as="img" src={`/aibek/images/${p.img}`} alt={p.name} h="26px" filter={p.id === "uzum" ? "brightness(0) invert(1)" : "none"} />
              <Icon name="chevron-right" size={20} color="white" />
            </HStack>
          ))}
        </VStack>
      </Box>
      <Text mx="5" mt="3" fontSize="13px" color="ab.text3" textAlign="center">Narx sinf va muddatga bog'liq</Text>

      <Sheet open={!!phase} onClose={() => phase !== "creating" && setPhase(null)} title="">
        <VStack gap="2" textAlign="center" pb="2">
          {phase === "success" ? (
            <>
              <Img src="homework_success.webp" size={130} />
              <Text fontSize="24px" fontWeight="700">Tabriklaymiz!</Text>
              <Text fontSize="16px" color="ab.text2">Obuna muvaffaqiyatli rasmiylashtirildi 🎉</Text>
              <Button mt="3" onClick={done}>{params.family ? "Tayyor" : "Darslarga qaytish"}</Button>
            </>
          ) : phase === "pending" ? (
            <>
              <Box my="3" px="5" py="3" rounded="16px" bgImage={provider?.bg}>
                <Box as="img" src={`/aibek/images/${provider?.img}`} alt="" h="28px" filter={provider?.id === "uzum" ? "brightness(0) invert(1)" : "none"} />
              </Box>
              <Text fontSize="20px" fontWeight="700">To'lov kutilmoqda</Text>
              <Text fontSize="15px" color="ab.text2">{provider?.name}'da to'lovni tugatib, ilovaga qayting. Keyin «To'lovni tekshirish»ni bosing.</Text>
              <Button mt="3" variant="secondary" onClick={() => appStore.showToast(`${provider?.name} ochildi (demo)`)}>{provider?.name}'ga o'tish</Button>
              <Button onClick={() => setPhase("checking")}>To'lovni tekshirish</Button>
            </>
          ) : (
            <>
              <Box my="4" w="44px" h="44px" rounded="full" borderWidth="4px" borderColor="ab.primarySoft" borderTopColor="ab.primary" css={{ animation: "spin 0.9s linear infinite" }} />
              <Text fontSize="20px" fontWeight="700">{phase === "checking" ? "To'lovni tekshiryapmiz" : "To'lov tayyorlanmoqda"}</Text>
              <Text fontSize="15px" color="ab.text2">{phase === "checking" ? "Bir necha soniya kuting." : `Bir oz kuting, ${provider?.name} hozir ochiladi.`}</Text>
            </>
          )}
        </VStack>
      </Sheet>
    </Screen>
  );
});
