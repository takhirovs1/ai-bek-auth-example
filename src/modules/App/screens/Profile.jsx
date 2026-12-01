import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useState } from "react";
import Button from "components/Button";
import Icon, { Img } from "components/Icon";
import { Group, GroupLabel, Row } from "components/List";
import Screen from "components/Screen";
import appStore from "store/app.store";
import family from "store/family.store";
import learn from "store/learn.store";
import { langTitle } from "./Settings";
import { PinSheet } from "../components/Family";
import { Badge } from "components/Progress";

const BADGES = [
  { img: "achievement_goal.webp", t: "Birinchi dars", on: () => learn.done.length > 0 },
  { img: "achievement_coin.webp", t: "3 ta dars", on: () => learn.done.length >= 3 },
  { img: "achievement_watch.webp", t: "AI do'sti", on: () => learn.chat.length > 0 },
];

const THEME = { system: "Tizim", light: "Yorug'", dark: "Qorong'i" };

// Profil: sarlavha + ko'rsatkichlar, keyin ai-bek ilovasidagi bo'limlar:
// Ma'lumotlar · Hisob va xavfsizlik · Ilova sozlamalari · Yordam. Har bir qator — alohida ekran.
const Profile = observer(() => {
  const guest = learn.isGuest;
  const [pin, setPin] = useState(false);
  return (
    <Screen title="Profil">
      <HStack mx="4" mt="1" p="4" gap="4" rounded="24px" bg="ab.surface">
        <Img src="child_boy_avatar.png" size={72} rounded="full" bg="ab.avatarBoy" />
        <Box flex="1" minW="0">
          <Text fontSize="22px" fontWeight="700" truncate>{learn.name || "O'quvchi"}</Text>
          {learn.sub.status === "active" && <Badge tone="warning" mb="0.5">👑 Pro{learn.sub.by === "parent" ? " · ota-onadan sovg'a" : ""}</Badge>}
          <Text fontSize="15px" color="ab.text2">{learn.school ? `${learn.grade}-«${learn.letter}» ` : `${learn.grade}-`}sinf · {learn.school?.name || (guest ? "mehmon" : `${learn.level}-daraja`)}</Text>
        </Box>
      </HStack>
      {guest && <Box mx="4" mt="3"><Button onClick={() => learn.startAuth()}>Profil yaratish — telefon raqam bilan</Button></Box>}

      <HStack mx="4" mt="3" gap="2.5">
        {[
          { t: "Streak", v: learn.streak, e: "🔥" },
          { t: "XP", v: learn.xp, i: "bolt_big.png" },
          { t: "BekCoin", v: learn.coins, i: "coin.png" },
        ].map((s) => (
          <VStack key={s.t} flex="1" py="3" gap="0.5" rounded="18px" bg="ab.surface">
            {s.i ? <Img src={s.i} size={24} /> : <Text fontSize="20px" lineHeight="1.2">{s.e}</Text>}
            <Text fontSize="19px" fontWeight="700">{s.v}</Text>
            <Text fontSize="12px" color="ab.text2">{s.t}</Text>
          </VStack>
        ))}
      </HStack>

      <HStack as="button" onClick={() => learn.push("achievements")} mx="4" mt="2.5" w="calc(100% - 32px)" gap="2.5" cursor="pointer" textAlign="left">
        {BADGES.map((b) => {
          const on = b.on();
          return (
            <VStack key={b.t} flex="1" py="3" gap="1" rounded="18px" bg="ab.surface">
              <Img src={b.img} size={46} filter={on ? "none" : "grayscale(1) opacity(0.35)"} />
              <Text fontSize="12px" fontWeight="600" color={on ? "ab.text" : "ab.text3"}>{b.t}</Text>
            </VStack>
          );
        })}
      </HStack>

      {/* Obuna — bola o'zi uchun sotib oladi. Pro bo'lgach karta ko'rsatilmaydi. */}
      {learn.sub.status !== "active" && (
        <HStack as="button" onClick={() => (guest ? learn.askLogin("generic") : learn.push("subscription"))} mx="4" mt="3" w="calc(100% - 32px)" p="4" gap="3.5"
          rounded="22px" textAlign="left" cursor="pointer" color="white" bg="ab.primary" bgImage="linear-gradient(135deg, #6F8DFF 0%, #4065F4 60%, #2F51DB 100%)"
          _active={{ transform: "scale(0.98)" }} transition="transform 120ms">
          <Box w="44px" h="44px" minW="44px" rounded="14px" className="liquid" display="grid" placeItems="center"><Icon name="star" size={22} color="white" /></Box>
          <Box flex="1">
            <Text fontSize="17px" fontWeight="700">AI-BEK obunasi</Text>
            <Text fontSize="13.5px" opacity={0.9}>
              {guest ? "Ro'yxatdan o'ting — 7 kun bepul" : `Bepul sinov · ${learn.sub.daysLeft} kun qoldi`}
            </Text>
          </Box>
          <Icon name="chevron-right" size={18} color="white" />
        </HStack>
      )}

      <GroupLabel>Do'kon</GroupLabel>
      <Group mx="4">
        <Row icon="bolt2" iconBg="ab.warning" title="Do'kon va xaridlarim" value={`${learn.purchases.length} ta`} onClick={() => learn.push("market")} />
      </Group>

      <GroupLabel>Hisob va xavfsizlik</GroupLabel>
      <Group mx="4">
        <Row icon="users-01" iconBg="ab.purple" title="Ota-ona" sub="Taklif qilish, joylashuv, ilovalar nazorati" value={guest ? "Kirish kerak" : family.parents.length ? "Ulangan" : "QR kod"}
          onClick={() => (guest ? learn.askLogin("generic") : learn.push("family"))} />
        {!guest && <Row icon="person2" iconBg="ab.success" title="Ota-ona rejimiga o'tish" sub="Parol bilan" onClick={() => setPin(true)} />}
        {!guest && <Row icon="user-01" iconBg="ab.primary" title="Akkauntni almashtirish" onClick={() => appStore.showToast("Boshqa akkaunt — telefon va SMS kod")} />}
      </Group>

      {/* Barcha ilova sozlamalari — bitta joyda, ichida bo'limlarga ajratilgan */}
      <Group mx="4" mt="6">
        <Row icon="settings-gear" iconBg="ab.text3" title="Sozlamalar" value={`${langTitle(appStore.language)} · ${THEME[appStore.theme]}`} onClick={() => learn.push("settings")} />
      </Group>

      <GroupLabel>Yordam</GroupLabel>
      <Group mx="4">
        <Row icon="info" iconBg="ab.primary" title="Ilova haqida" value="2.0.0" onClick={() => learn.push("about")} />
        <Row icon="message-question" iconBg="ab.success" title="Ko'p so'raladigan savollar" onClick={() => learn.push("faq")} />
      </Group>

      <Group mx="4" mt="6">
        {guest
          ? <Row title="Demo'ni qayta boshlash" chevron={false} onClick={() => learn.reset()} />
          : <Row icon="log-out-03" iconBg="ab.error" title="Chiqish" chevron={false} danger onClick={() => learn.reset()} />}
      </Group>
      <PinSheet open={pin} onClose={() => setPin(false)} sub="Ota-ona rejimiga o'tish uchun" onDone={() => { setPin(false); family.setRole("parent"); }} />
    </Screen>
  );
});

export default Profile;
