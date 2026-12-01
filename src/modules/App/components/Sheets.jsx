import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useState } from "react";
import { IoCheckmarkCircle } from "react-icons/io5";
import Button from "components/Button";
import Icon, { Img } from "components/Icon";
import { Group, Row } from "components/List";
import Sheet from "components/Sheet";
import learn from "store/learn.store";
import { LETTERS, REGIONS } from "../data/course";

const COPY = {
  lessons: { img: "ai_bek_good.webp", title: "3 ta bepul dars tugadi!", sub: "Zo'r boshladingiz! Telefon raqam bilan ro'yxatdan o'ting — barcha darslar ochiladi." },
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

const PickRow = ({ label, value, disabled, onClick }) => (
  <HStack as="button" onClick={onClick} disabled={disabled} w="full" minH="56px" px="4" gap="3" textAlign="left" cursor={disabled ? "default" : "pointer"}
    opacity={disabled ? 0.45 : 1} _active={disabled ? {} : { bg: "ab.surface2" }}>
    <Text w="72px" fontSize="15px" color="ab.text2">{label}</Text>
    <Text flex="1" fontSize="17px" color={value ? "ab.text" : "ab.text3"} truncate>{value || "Tanlang"}</Text>
    <Icon name="chevron-right" size={18} color="ab.text3" />
  </HStack>
);

// Reyting birinchi ochilganda — bitta ekranda: viloyat → tuman → maktab, sinf va sinf harfi. Keyin o'zgarmaydi.
export const SchoolSheet = observer(() => {
  const [region, setRegion] = useState(null);
  const [district, setDistrict] = useState(null);
  const [school, setSchool] = useState(null);
  const [grade, setGrade] = useState(learn.grade);
  const [letter, setLetter] = useState("A");
  const [picker, setPicker] = useState(null);
  const r = REGIONS.find((x) => x.name === region);
  const d = r?.districts.find((x) => x.name === district);
  const options = picker === "region" ? REGIONS.map((x) => x.name) : picker === "district" ? r?.districts.map((x) => x.name) || [] : d?.schools || [];
  const pick = (v) => {
    if (picker === "region") { setRegion(v); setDistrict(null); setSchool(null); }
    if (picker === "district") { setDistrict(v); setSchool(null); }
    if (picker === "school") setSchool(v);
    setPicker(null);
  };

  return (
    <Sheet open={learn.schoolSheet} onClose={() => (picker ? setPicker(null) : learn.openSchools(false))} title={picker ? { region: "Viloyat", district: "Tuman", school: "Maktab" }[picker] : "Sinfdoshlar reytingi"}>
      {picker ? (
        <Group mb="2">
          {options.map((o) => (
            <HStack as="button" key={o} onClick={() => pick(o)} w="full" minH="52px" px="4" textAlign="left" cursor="pointer" _active={{ bg: "ab.surface2" }}>
              <Text flex="1" fontSize="17px">{o}</Text>
              {[region, district, school].includes(o) && <Icon name="check" size={18} color="ab.primary" />}
            </HStack>
          ))}
        </Group>
      ) : (
        <>
          <Text fontSize="15px" color="ab.text2" mb="3">Maktab va sinfingni tanla — sinfdoshlaring bilan reyting ochiladi. Keyin o'zgartirib bo'lmaydi.</Text>
          <Group>
            <PickRow label="Viloyat" value={region} onClick={() => setPicker("region")} />
            <PickRow label="Tuman" value={district} disabled={!region} onClick={() => setPicker("district")} />
            <PickRow label="Maktab" value={school} disabled={!district} onClick={() => setPicker("school")} />
          </Group>
          <Box mt="3" p="3" rounded="18px" bg="ab.surface">
            <Text mb="2" fontSize="13px" color="ab.text2">Sinf</Text>
            <Box display="grid" gridTemplateColumns="repeat(6, 1fr)" gap="2">
              {Array.from({ length: 11 }, (_, i) => i + 1).map((g) => (
                <Box as="button" key={g} onClick={() => setGrade(g)} h="44px" rounded="12px" fontSize="17px" fontWeight="700" cursor="pointer"
                  bg={grade === g ? "ab.primary" : "ab.surface2"} color={grade === g ? "white" : "ab.text"}>{g}</Box>
              ))}
            </Box>
            <Text mt="3" mb="2" fontSize="13px" color="ab.text2">Sinf harfi</Text>
            <HStack gap="2">
              {LETTERS.map((l) => (
                <Box as="button" key={l} onClick={() => setLetter(l)} flex="1" h="44px" rounded="12px" fontSize="17px" fontWeight="700" cursor="pointer"
                  bg={letter === l ? "ab.primary" : "ab.surface2"} color={letter === l ? "white" : "ab.text"}>{l}</Box>
              ))}
            </HStack>
          </Box>
          <Button mt="4" disabled={!school} onClick={() => learn.setSchool({ region, district, school, grade, letter })}>
            {school ? `Saqlash · ${grade}-«${letter}» sinf` : "Maktabni tanlang"}
          </Button>
          <Button variant="plain" mt="1" onClick={() => learn.openSchools(false)}>Keyinroq</Button>
        </>
      )}
    </Sheet>
  );
});
