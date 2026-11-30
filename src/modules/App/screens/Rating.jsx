import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import { useState } from "react";
import Button from "components/Button";
import Icon, { Img } from "components/Icon";
import { Group } from "components/List";
import Screen from "components/Screen";
import learn from "store/learn.store";
import { LEAGUE } from "../data/course";

const MotionHStack = motion.create(HStack);

const SCOPES = [["class", "Sinf"], ["school", "Maktab"], ["country", "Respublika"]];

const Avatar = ({ kind, size = 40, ring }) => (
  <Img src={`child_${kind}_avatar.png`} size={size} rounded="full" bg={kind === "girl" ? "ab.avatarGirl" : "ab.avatarBoy"} boxShadow={ring ? `0 0 0 3px ${ring}` : "none"} />
);

// iOS segmentli boshqaruv.
const Segmented = ({ value, onChange }) => (
  <HStack p="0.5" rounded="10px" bg="ab.surface2" gap="0">
    {SCOPES.map(([id, label]) => (
      <Box as="button" key={id} onClick={() => onChange(id)} flex="1" h="36px" rounded="8px" fontSize="15px" fontWeight={value === id ? "600" : "500"}
        bg={value === id ? "ab.surface" : "transparent"} boxShadow={value === id ? "0 1px 4px rgba(0,0,0,0.12)" : "none"} cursor="pointer">{label}</Box>
    ))}
  </HStack>
);

const MONTHS = ["Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentabr", "Oktabr", "Noyabr", "Dekabr"];
const NOW = { m: 10, y: 2026 }; // Noyabr 2026 — joriy oy

// Oylik XP (demo): har oy uchun barqaror "tasodifiy" ulush.
const monthlyXp = (name, xp, idx) => {
  const seed = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) + idx * 37;
  return Math.round(xp * (0.15 + ((seed % 23) / 23) * 0.35));
};

const PODIUM = [
  { place: 2, h: "72px", c: "ab.silver", ring: "#B2B2B2" },
  { place: 1, h: "100px", c: "ab.goldMedal", ring: "#FFB800" },
  { place: 3, h: "56px", c: "ab.bronze", ring: "#AB8F62" },
];

// Reyting: alohida ekran; maktab birinchi ochilganda so'raladi.
const Rating = observer(() => {
  const [scope, setScope] = useState("class");
  const [period, setPeriod] = useState("all"); // all | month
  const [offset, setOffset] = useState(0); // 0 — joriy oy, -1 — o'tgan oy …
  const idx = NOW.y * 12 + NOW.m + offset;
  const monthLabel = `${MONTHS[((idx % 12) + 12) % 12]} ${Math.floor(idx / 12)}`;
  const me = { name: learn.isGuest ? "Sen (mehmon)" : "Sen", xp: period === "month" && offset !== 0 ? 0 : learn.xp, avatar: "boy", me: true };
  const base = period === "month" ? LEAGUE.map((r) => ({ ...r, xp: monthlyXp(r.name, r.xp, idx) })) : LEAGUE;
  const rows = [...base, me].sort((a, b) => b.xp - a.xp);
  const myPlace = rows.findIndex((r) => r.me) + 1;

  return (
    <Screen title="Reyting"
      right={(
        // Maktab bir marta tanlanadi va keyin o'zgartirilmaydi.
        <Button size="sm" variant="secondary" disabled={!!learn.school} onClick={() => learn.openSchools(true)} mr="2">
          <Icon name="school" size={16} /> {learn.school?.name || "Maktabni tanlash"}
        </Button>
      )}
      footer={learn.isGuest && <Button onClick={() => learn.askLogin("rating")}>Reytingga qo'shilish · {myPlace}-o'rin</Button>}>
      <Box px="4" mt="1"><Segmented value={scope} onChange={setScope} /></Box>

      {/* Davr filtri: Umumiy / Oylik; oylikda oylarni almashtirish */}
      <HStack px="4" mt="2.5" gap="2">
        {[["all", "Umumiy"], ["month", "Oylik"]].map(([id, label]) => (
          <Box as="button" key={id} onClick={() => { setPeriod(id); setOffset(0); }} h="40px" px="4" rounded="full" fontSize="15px" fontWeight="600" cursor="pointer"
            bg={period === id ? "ab.primary" : "ab.surface"} color={period === id ? "white" : "ab.text"}>{label}</Box>
        ))}
      </HStack>
      {period === "month" && (
        // Oyni chapga/o'ngga surib (swipe) yoki strelkalar bilan almashtirish.
        <MotionHStack mx="4" mt="2.5" h="52px" px="1" rounded="16px" bg="ab.surface" justify="space-between" drag="x" dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.25} onDragEnd={(_, info) => {
            if (info.offset.x > 40) setOffset((o) => o - 1);
            else if (info.offset.x < -40) setOffset((o) => Math.min(0, o + 1));
          }}>
          <Box as="button" onClick={() => setOffset((o) => o - 1)} aria-label="Oldingi oy" w="44px" h="44px" display="grid" placeItems="center" color="ab.primary" cursor="pointer"
            transform="rotate(180deg)"><Icon name="chevron-right" size={20} /></Box>
          <VStack gap="0">
            <Text fontSize="17px" fontWeight="600">{monthLabel}</Text>
            <Text fontSize="12px" color="ab.text2">{offset === 0 ? "Joriy oy · 2 kun qoldi" : "Yakunlangan"}</Text>
          </VStack>
          <Box as="button" onClick={() => setOffset((o) => Math.min(0, o + 1))} disabled={offset === 0} aria-label="Keyingi oy" w="44px" h="44px" display="grid" placeItems="center"
            color={offset === 0 ? "ab.text3" : "ab.primary"} cursor={offset === 0 ? "default" : "pointer"}><Icon name="chevron-right" size={20} /></Box>
        </MotionHStack>
      )}

      <Box mx="4" mt="4" pt="5" px="3" rounded="24px" bg="ab.surface" overflow="hidden">
        <HStack align="flex-end" gap="2.5">
          {PODIUM.map((p) => {
            const r = rows[p.place - 1];
            return (
              <VStack key={p.place} flex="1" gap="1.5">
                {p.place === 1 && <Img src="culer.png" size={34} mb="-2" />}
                <Avatar kind={r.avatar} size={p.place === 1 ? 64 : 52} ring={p.ring} />
                <Text fontSize="15px" fontWeight="600" truncate maxW="100%">{r.name}</Text>
                <HStack gap="1"><Img src="bolt_big.png" size={14} /><Text fontSize="13px" color="ab.text2" fontWeight="600">{r.xp}</Text></HStack>
                <Box w="full" h={p.h} roundedTop="12px" bg={p.c} display="grid" placeItems="center" color="white" fontSize="24px" fontWeight="800">{p.place}</Box>
              </VStack>
            );
          })}
        </HStack>
      </Box>

      <Group mx="4" mt="4">
        {rows.slice(3).map((r, i) => (
          <HStack key={r.name} minH="60px" px="4" gap="3" bg={r.me ? "ab.primaryTint" : "transparent"}>
            <Text w="24px" fontSize="15px" fontWeight="600" color="ab.text2">{i + 4}</Text>
            <Avatar kind={r.avatar} ring={r.me ? "#4065F4" : undefined} />
            <Text flex="1" fontSize="17px" fontWeight={r.me ? "600" : "400"}>{r.name}</Text>
            <Text fontSize="15px" color="ab.text2" fontWeight="600">{r.xp} XP</Text>
          </HStack>
        ))}
      </Group>
    </Screen>
  );
});

export default Rating;
