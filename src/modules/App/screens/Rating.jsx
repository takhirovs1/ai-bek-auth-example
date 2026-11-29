import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useState } from "react";
import Button from "components/Button";
import Icon, { Img } from "components/Icon";
import { Group } from "components/List";
import Screen from "components/Screen";
import learn from "store/learn.store";
import { LEAGUE } from "../data/course";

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

const PODIUM = [
  { place: 2, h: "72px", c: "ab.silver", ring: "#B2B2B2" },
  { place: 1, h: "100px", c: "ab.goldMedal", ring: "#FFB800" },
  { place: 3, h: "56px", c: "ab.bronze", ring: "#AB8F62" },
];

// Reyting: alohida ekran; maktab birinchi ochilganda so'raladi.
const Rating = observer(() => {
  const [scope, setScope] = useState("class");
  const me = { name: learn.isGuest ? "Sen (mehmon)" : "Sen", xp: learn.xp, avatar: "boy", me: true };
  const rows = [...LEAGUE, me].sort((a, b) => b.xp - a.xp);
  const myPlace = rows.findIndex((r) => r.me) + 1;

  return (
    <Screen title="Reyting"
      right={(
        <Button size="sm" variant="secondary" onClick={() => learn.openSchools(true)} mr="2">
          <Icon name="school" size={16} /> {learn.school?.name || "Maktab"}
        </Button>
      )}
      footer={learn.isGuest && <Button onClick={() => learn.askLogin("rating")}>Reytingga qo'shilish · {myPlace}-o'rin</Button>}>
      <Box px="4" mt="1"><Segmented value={scope} onChange={setScope} /></Box>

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
