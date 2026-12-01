import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useState } from "react";
import Icon, { Img } from "components/Icon";
import { Group, Section } from "components/List";
import { Bar } from "components/Progress";
import Screen, { GlassButton } from "components/Screen";
import family from "store/family.store";
import learn, { DAILY_COIN_LIMIT } from "store/learn.store";
import { BOOKS } from "../data/course";
import { scoreLabel } from "../data/analytics";
import { ChildAvatar, ParentAvatar, ProBadge } from "./Common";
import { activityOf, childInfo, monthBars } from "./data";

export const PARENT_NOTIFS = [
  { id: "pn1", icon: "check", title: "Test tugatildi", text: "Madina «Qo'shish va ayirish» testini 5/5 bilan tugatdi.", when: "16:20" },
  { id: "pn2", icon: "location", title: "Uyga yetib keldi", text: "Madina Yunusobod 4-kvartaldagi uyga yetib keldi.", when: "13:05" },
  { id: "pn3", icon: "bolt2", title: "Streak uzildi", text: "Sardor bugun hali dars qilmadi — streak 0 ga tushdi.", when: "09:00" },
];

const TONE = { success: ["ab.successSoft", "ab.success"], warning: ["ab.warningSoft", "ab.warning"], info: ["ab.primarySoft", "ab.primary"] };

const Bell = observer(() => {
  const unread = PARENT_NOTIFS.filter((n) => !family.notifsRead.includes(n.id)).length;
  return (
    <Box position="relative">
      <GlassButton icon="notification" label="Bildirishnomalar" onClick={() => learn.push("pnotifs")} />
      {unread > 0 && (
        <Box position="absolute" top="-2px" right="-2px" minW="20px" h="20px" px="1" rounded="full" bg="ab.error" color="white" fontSize="11px" fontWeight="700"
          display="grid" placeItems="center" pointerEvents="none">{unread}</Box>
      )}
    </Box>
  );
});

// Bolalar qatori: Kuzatuv · bolalar · qo'shish (ai-bek ota-ona ilovasidagidek).
const KidsRow = observer(() => (
  <HStack px="4" pt="6px" pb="1" mt="1" gap="3.5" overflowX="auto" className="no-scrollbar" align="flex-start">
    <VStack as="button" onClick={() => family.setTab("map")} gap="1.5" w="64px" minW="64px" cursor="pointer">
      <Box w="60px" h="60px" rounded="full" bg="ab.surface" color="ab.primary" display="grid" placeItems="center"><Icon name="location" size={26} /></Box>
      <Text fontSize="12.5px" fontWeight="600">Kuzatuv</Text>
    </VStack>
    {family.children.map((c) => {
      const i = childInfo(c.id);
      const on = family.childId === c.id;
      return (
        <VStack as="button" key={c.id} onClick={() => family.selectChild(c.id)} gap="1.5" w="64px" minW="64px" cursor="pointer">
          <Box position="relative">
            <ChildAvatar info={i} size={60} ring={on} />
            {family.location[c.id]?.status === "on" && <Box position="absolute" bottom="0" right="0" w="16px" h="16px" rounded="full" bg="ab.success" borderWidth="3px" borderColor="ab.bg" />}
          </Box>
          <Text fontSize="12.5px" fontWeight={on ? "700" : "500"} color={on ? "ab.primary" : "ab.text"} maxW="64px" truncate>{i.name}</Text>
        </VStack>
      );
    })}
    <VStack as="button" onClick={() => learn.push("children")} gap="1.5" w="64px" minW="64px" cursor="pointer">
      <Box w="60px" h="60px" rounded="full" borderWidth="2px" borderStyle="dashed" borderColor="ab.stroke2" color="ab.text3" display="grid" placeItems="center">
        <Icon name="person_add" size={24} />
      </Box>
      <Text fontSize="12.5px" color="ab.text2">Qo'shish</Text>
    </VStack>
  </HStack>
));

// Tezkor nazorat: joylashuv, ilovalar, obuna — bir xil o'lchamdagi 3 ta karta.
const Controls = observer(({ info }) => {
  const loc = family.location[info.id]?.status || "off";
  const apps = info.os === "ios" ? family.iosLinked[info.id]?.length || 0 : family.blocked[info.id]?.length || 0;
  const tiles = [
    { k: "loc", icon: "map-pin", label: "Joylashuv", value: loc === "on" ? "Ko'rinmoqda" : loc === "pending" ? "Kutilmoqda" : "O'chiq", tone: loc === "on" ? "success" : "info", onClick: () => { family.selectChild(info.id); family.setTab("map"); } },
    { k: "apps", icon: "phone-01", label: "Ilovalar", value: apps ? `${apps} ta blok` : "Cheklovsiz", tone: apps ? "warning" : "info", onClick: () => learn.push("apps", { id: info.id }) },
    { k: "sub", icon: "star", label: "Obuna", value: info.pro ? "Pro" : info.trial ? "Sinov" : "Bepul", tone: info.pro ? "warning" : "info", onClick: () => learn.push("psub") },
  ];
  return (
    <Box px="4" mt="3" display="grid" gridTemplateColumns="repeat(3, 1fr)" gap="2.5">
      {tiles.map((t) => (
        <VStack as="button" key={t.k} onClick={t.onClick} h="96px" align="flex-start" justify="space-between" p="3" rounded="20px" bg="ab.surface" textAlign="left" cursor="pointer"
          _active={{ transform: "scale(0.97)" }} transition="transform 120ms" gap="0">
          <Box w="32px" h="32px" rounded="10px" bg={TONE[t.tone][0]} color={TONE[t.tone][1]} display="grid" placeItems="center"><Icon name={t.icon} size={18} /></Box>
          <Box>
            <Text fontSize="15px" fontWeight="700" lineHeight="1.2">{t.value}</Text>
            <Text fontSize="12px" color="ab.text2">{t.label}</Text>
          </Box>
        </VStack>
      ))}
    </Box>
  );
});

// Bugun / Kecha — BekCoin (uy vazifasi + challenge).
const CoinsCard = observer(({ info }) => {
  const [day, setDay] = useState("today");
  const v = day === "today" ? info.coinsToday : info.coinsYesterday;
  return (
    <Box mx="4" mt="3" p="4" rounded="22px" bg="ab.surface">
      <HStack justify="space-between">
        <HStack p="1" rounded="12px" bg="ab.surface2" gap="1">
          {[["today", "Bugun"], ["yesterday", "Kecha"]].map(([id, l]) => (
            <Box as="button" key={id} onClick={() => setDay(id)} h="36px" px="4" rounded="9px" fontSize="15px" fontWeight="600" cursor="pointer"
              bg={day === id ? "ab.primary" : "transparent"} color={day === id ? "white" : "ab.text2"}>{l}</Box>
          ))}
        </HStack>
        <HStack gap="1.5"><Img src="coin.png" size={22} /><Text fontSize="20px" fontWeight="800" color="ab.primary">{v}/{DAILY_COIN_LIMIT}</Text></HStack>
      </HStack>
      <Bar mt="3" value={v / DAILY_COIN_LIMIT} color="ab.warning" track="ab.surface2" />
      {v > 0 ? (
        <HStack mt="3" gap="2.5">
          {[["Uy vazifasi", day === "today" ? info.coinParts.homework : Math.round(v * 0.7)], ["Challenge", day === "today" ? info.coinParts.challenge : Math.round(v * 0.3)]].map(([k, n]) => (
            <Box key={k} flex="1" p="3" rounded="14px" bg="ab.surface2">
              <Text fontSize="12.5px" color="ab.text2">{k}</Text>
              <Text fontSize="17px" fontWeight="700">+{n}</Text>
            </Box>
          ))}
        </HStack>
      ) : (
        <>
          <Text mt="3" fontSize="15px" color="ab.text2">Bu kunda fanlardan BekCoin yig'ilmagan.</Text>
          <Text mt="1" fontSize="14px" color="ab.text3">Farzandingiz kamida 1 ta uy vazifasi savoliga javob bersa, Challenge'dan ham BekCoin oladi.</Text>
        </>
      )}
    </Box>
  );
});

// Ilovadagi vaqt — hafta kesimida.
const DAYS = ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"];
const TimeCard = observer(({ info }) => {
  const max = Math.max(...info.week, 1);
  const today = (new Date().getDay() + 6) % 7;
  return (
    <Box mx="4" mt="3" p="4" rounded="22px" bg="ab.surface">
      <HStack justify="space-between">
        <Text fontSize="17px" fontWeight="700">AI-BEK'da o'qish vaqti</Text>
        <Text fontSize="15px" fontWeight="700" color="ab.primary">{info.minutesToday} daq bugun</Text>
      </HStack>
      <HStack mt="4" h="86px" align="flex-end" gap="2.5">
        {info.week.map((m, i) => (
          <VStack key={DAYS[i]} flex="1" gap="1.5" h="full" justify="flex-end">
            <Box w="full" maxW="26px" h={`${Math.max(6, (m / max) * 62)}px`} rounded="8px" bg={i === today ? "ab.primary" : "ab.primarySoft"} transition="height 400ms" />
            <Text fontSize="11.5px" color={i === today ? "ab.primary" : "ab.text3"} fontWeight="600">{DAYS[i]}</Text>
          </VStack>
        ))}
      </HStack>
    </Box>
  );
});

// Ota-ona bosh sahifasi: bolalar, tezkor nazorat, BekCoin, oylik XP va fanlar bo'yicha tahlil, so'nggi faollik.
const ParentHome = observer(() => {
  const info = childInfo(family.childId);
  const bars = monthBars(info);
  const max = Math.max(10, ...bars.map((b) => b.v));
  const events = activityOf(info);
  return (
    <Screen title="" right={<Bell />}
      left={(
        <HStack gap="2.5" minW="0">
          <ParentAvatar size={40} />
          <Box minW="0">
            <Text fontSize="17px" fontWeight="700" lineHeight="1.15" truncate>{family.parent.first} {family.parent.last}</Text>
            <Text fontSize="12.5px" color="ab.text2" lineHeight="1.2">Ota-ona · {family.children.length} farzand</Text>
          </Box>
        </HStack>
      )}>
      <KidsRow />

      <HStack as="button" onClick={() => learn.push("children")} mx="4" mt="4" w="calc(100% - 32px)" p="3.5" gap="3.5" rounded="22px" bg="ab.surface" textAlign="left" cursor="pointer"
        _active={{ transform: "scale(0.98)" }} transition="transform 120ms">
        <ChildAvatar info={info} size={56} />
        <Box flex="1" minW="0">
          <HStack gap="2"><Text fontSize="19px" fontWeight="700" truncate>{info.name}</Text><ProBadge info={info} /></HStack>
          <Text fontSize="14px" color="ab.text2">{info.grade}-«{info.letter}» sinf · {info.school}</Text>
          <HStack mt="1" gap="3" fontSize="13px" color="ab.text2">
            <Text>🔥 {info.streak} kun</Text>
            <Text>{info.os === "ios" ? "📱 iPhone" : "🤖 Android"}</Text>
            {info.real && family.peer && <Text color="ab.success" fontWeight="600">● jonli</Text>}
          </HStack>
        </Box>
        <Icon name="chevron-right" size={18} color="ab.text3" />
      </HStack>

      <Controls info={info} />
      <CoinsCard info={info} />

      <Box mx="4" mt="3" p="4" rounded="22px" bg="ab.surface">
        <HStack justify="space-between">
          <Text fontSize="18px" fontWeight="700">Shu oyda</Text>
          <Text fontSize="18px" fontWeight="800" color="ab.primary">{info.xp} XP</Text>
        </HStack>
        <Text fontSize="14px" color="ab.text2">{info.rank ? `Sinfda ${info.rank}-o'rin` : "Reytingga hali kirmagan"}</Text>
        <VStack mt="3" gap="2.5" align="stretch">
          {bars.map(({ book, v }) => (
            <HStack key={book.id} gap="3">
              <Text w="96px" fontSize="14.5px" color="ab.text2" truncate>{book.title}</Text>
              <Bar flex="1" value={v / max} color={book.color} track="ab.surface2" />
              <Text w="24px" textAlign="right" fontSize="14.5px" fontWeight="700">{v}</Text>
            </HStack>
          ))}
        </VStack>
      </Box>

      <TimeCard info={info} />

      <Section title="Fanlar bo'yicha tahlil" action={
        <HStack as="button" onClick={() => family.setTab("books")} h="36px" pl="2" gap="0.5" color="ab.primary" fontSize="15px" fontWeight="600" cursor="pointer">
          Hammasi <Icon name="chevron-right" size={16} />
        </HStack>
      }>
        <Group>
          {[...BOOKS].sort((a, b) => info.score(b) - info.score(a)).map((b, i) => {
            const v = info.score(b);
            return (
              <Box as="button" key={b.id} onClick={() => learn.push("psubject", { id: b.id, child: info.id })} w="full" px="4" py="3" textAlign="left" cursor="pointer" _active={{ bg: "ab.surface2" }}>
                <HStack gap="2">
                  <Text flex="1" fontSize="16px" fontWeight="600">{b.title}</Text>
                  {i === 0 && v > 0 && <Text fontSize="12px" fontWeight="600" px="2" py="0.5" rounded="full" bg="ab.successSoft" color="ab.successText">Eng yaxshi</Text>}
                  <Text fontSize="15px" fontWeight="700" color={v ? "ab.text" : "ab.text3"}>{Math.round(v * 100)}%</Text>
                </HStack>
                <Bar mt="2" h={6} value={v} color={v >= 0.5 ? "ab.success" : "ab.warning"} track="ab.surface2" />
                <Text mt="1" fontSize="12.5px" color="ab.text3">{scoreLabel(v)} · {info.doneCount(b)} ta dars o'tilgan</Text>
              </Box>
            );
          })}
        </Group>
      </Section>

      <Section title="So'nggi faollik">
        <Group>
          {events.slice(0, 5).map((e, i) => (
            <HStack key={i} px="4" py="3" gap="3">
              <Box w="34px" h="34px" minW="34px" rounded="10px" bg={TONE[e.tone][0]} color={TONE[e.tone][1]} display="grid" placeItems="center"><Icon name={e.icon} size={18} /></Box>
              <Box flex="1" minW="0">
                <Text fontSize="15px" fontWeight="600" truncate>{e.text}</Text>
                <Text fontSize="13px" color="ab.text2">{e.sub}</Text>
              </Box>
              <Text fontSize="12px" color="ab.text3">{e.when}</Text>
            </HStack>
          ))}
          {!events.length && <Text px="4" py="4" fontSize="15px" color="ab.text3">Bugun hali faollik yo'q. Bola dars qilsa — shu yerda darhol ko'rinadi.</Text>}
        </Group>
      </Section>
    </Screen>
  );
});

export default ParentHome;
