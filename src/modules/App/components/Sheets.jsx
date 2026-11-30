import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useMemo, useState } from "react";
import { IoCheckmarkCircle } from "react-icons/io5";
import Button from "components/Button";
import Icon, { Img } from "components/Icon";
import { Group, Row } from "components/List";
import Sheet from "components/Sheet";
import learn from "store/learn.store";
import { SCHOOLS } from "../data/course";

const COPY = {
  lessons: { img: "ai_bek_good.webp", title: "Darslarni ochamiz!", sub: "Telefon raqam bilan ro'yxatdan o'ting — barcha darslar ochiladi, 7 kun bepul." },
  ai: { img: "child_hello.webp", title: "Bepul savollar tugadi", sub: "AI-Bek bilan cheksiz gaplashish uchun kiring." },
  locked: { img: "child_hello.webp", title: "Darslar yopiq", sub: "Ro'yxatdan o'tsangiz, barcha darsliklar va darslar darhol ochiladi. 7 kun bepul." },
  challenge: { img: "ai_bek_good.webp", title: "Kunlik challenge", sub: "Tanga yig'ish va reytingda qatnashish uchun kiring." },
  homework: { img: "child_hello.webp", title: "Uy vazifalari", sub: "Ustoz bergan vazifalar kirgandan keyin shu yerda chiqadi." },
  rating: { img: "ai_bek_good.webp", title: "Reytingda joyingni saqla", sub: "Natijang sinfdoshlaring orasida ko'rinishi uchun kiring." },
  generic: { img: "child_hello.webp", title: "AI-Bek'ga kirish", sub: "Faqat telefon raqam va SMS kod. Boshqa hech narsa so'ralmaydi." },
};
const PERKS = ["Barcha darslar: kitob, test va uy vazifasi", "AI-Bek bilan cheksiz suhbat", "Reyting, tangalar va sovg'alar", "Hozirgi progressing saqlanadi"];

// Mehmon chegarasiga yetganda: nima uchun kirish kerak + bitta asosiy tugma (pastda).
export const LoginSheet = observer(() => {
  const r = COPY[learn.login?.reason] || COPY.generic;
  return (
    <Sheet open={!!learn.login} onClose={() => learn.closeLogin()} title="">
      <VStack gap="0" textAlign="center" mt="-2">
        <Img src={r.img} size={120} />
        <Text mt="3" fontSize="24px" fontWeight="700" letterSpacing="-0.3px">{r.title}</Text>
        <Text mt="1" fontSize="17px" color="ab.text2" lineHeight="1.4">{r.sub}</Text>
      </VStack>
      <VStack align="stretch" gap="3" mt="5" mb="6" p="4" rounded="16px" bg="ab.surface">
        {PERKS.map((p) => (
          <HStack key={p} gap="3"><Box color="ab.success"><IoCheckmarkCircle size={22} /></Box><Text fontSize="17px">{p}</Text></HStack>
        ))}
      </VStack>
      <Button onClick={() => learn.startAuth()}>Telefon raqam bilan kirish</Button>
      <Button variant="plain" mt="1" onClick={() => learn.closeLogin()}>Keyinroq</Button>
    </Sheet>
  );
});

// Maktab — onboarding'da emas, reyting birinchi ochilganda.
export const SchoolSheet = observer(() => {
  const [q, setQ] = useState("");
  const list = useMemo(() => SCHOOLS.filter((s) => `${s.name} ${s.district}`.toLowerCase().includes(q.trim().toLowerCase())), [q]);
  return (
    <Sheet open={learn.schoolSheet} onClose={() => learn.openSchools(false)} title="Maktabingiz">
      <Text fontSize="15px" color="ab.text2" mb="3">Sinfdoshlar va maktab reytingini ko'rsatamiz</Text>
      <HStack h="44px" px="3" gap="2" rounded="12px" bg="ab.surface2" color="ab.text3" mb="3">
        <Icon name="search-outline" size={18} />
        <Box as="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Maktab raqami yoki tuman" flex="1" bg="transparent" border="0" outline="0"
          color="ab.text" fontSize="17px" />
      </HStack>
      <Group mb="3">
        {list.map((s) => <Row key={s.name + s.district} icon="school" title={s.name} sub={s.district} onClick={() => learn.setSchool(s)} />)}
      </Group>
      <Button variant="plain" onClick={() => learn.openSchools(false)}>Keyinroq</Button>
    </Sheet>
  );
});
