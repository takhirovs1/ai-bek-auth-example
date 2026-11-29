import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import Button from "components/Button";
import { Img } from "components/Icon";
import { Group, Row, Section } from "components/List";
import Screen from "components/Screen";
import appStore from "store/app.store";
import learn from "store/learn.store";

const BADGES = [
  { img: "achievement_goal.webp", t: "Birinchi dars", on: () => learn.done.length > 0 },
  { img: "achievement_coin.webp", t: "3 ta dars", on: () => learn.done.length >= 3 },
  { img: "achievement_watch.webp", t: "AI do'sti", on: () => learn.chat.length > 0 },
];

// Profil: ism ixtiyoriy, statistika, yutuqlar, sozlamalar (iOS inset grouped).
const Profile = observer(() => {
  const guest = learn.isGuest;
  const stats = [
    { t: "Kun ketma-ket", v: learn.streak, e: "🔥" },
    { t: "Jami XP", v: learn.xp, i: "bolt_big.png" },
    { t: "Tangalar", v: learn.coins, i: "coin.png" },
    { t: "Darslar", v: learn.done.length, e: "📘" },
  ];
  return (
    <Screen title="Profil">
      <VStack mx="4" mt="1" p="5" gap="0" rounded="24px" bg="ab.surface">
        <Img src="child_boy_avatar.png" size={88} rounded="full" bg="ab.avatarBoy" />
        <Text mt="3" fontSize="22px" fontWeight="700">{learn.name || "O'quvchi"}</Text>
        <Text fontSize="15px" color="ab.text2">{guest ? `${learn.grade}-sinf · mehmon rejimi` : `${learn.grade}-sinf · ${learn.phone}`}</Text>
        {guest ? (
          <Button mt="4" onClick={() => learn.startAuth()}>Profil yaratish</Button>
        ) : null}
      </VStack>

      <Box display="grid" gridTemplateColumns="1fr 1fr" gap="2.5" mx="4" mt="3">
        {stats.map((s) => (
          <HStack key={s.t} p="3.5" gap="3" rounded="16px" bg="ab.surface">
            {s.i ? <Img src={s.i} size={26} /> : <Text fontSize="22px" lineHeight="1">{s.e}</Text>}
            <Box><Text fontSize="20px" fontWeight="700" lineHeight="1.15">{s.v}</Text><Text fontSize="13px" color="ab.text2">{s.t}</Text></Box>
          </HStack>
        ))}
      </Box>

      <Section title="Yutuqlar">
        <HStack gap="2.5">
          {BADGES.map((b) => {
            const on = b.on();
            return (
              <VStack key={b.t} flex="1" py="3.5" gap="1.5" rounded="16px" bg="ab.surface">
                <Img src={b.img} size={52} filter={on ? "none" : "grayscale(1) opacity(0.35)"} />
                <Text fontSize="13px" fontWeight="600" color={on ? "ab.text" : "ab.text3"}>{b.t}</Text>
              </VStack>
            );
          })}
        </HStack>
      </Section>

      <Section title="Sozlamalar">
        <Group>
          <Row icon="school" iconBg="ab.primary" title="Maktab" value={learn.school?.name || "Tanlanmagan"} onClick={() => learn.openSchools(true)} />
          <Row icon="notification" iconBg="ab.error" title="Bildirishnomalar" value={learn.notifOn ? "Yoqilgan" : "O'chiq"}
            onClick={() => appStore.showToast(learn.notifOn ? "Bildirishnomalar yoqilgan" : "Telefon Sozlamalaridan yoqing")} />
          <Row icon="globe-02" iconBg="ab.success" title="Til" value="Telefon tili" onClick={() => appStore.showToast("Til telefon tilidan olinadi")} />
          <Row icon="moon-01" iconBg="ab.purple" title="Tungi rejim" value={appStore.theme === "dark" ? "Yoqilgan" : "O'chiq"}
            onClick={() => appStore.setTheme(appStore.theme === "dark" ? "light" : "dark")} />
        </Group>
      </Section>

      <Section>
        <Group>
          {!guest && <Row icon="log-out-03" iconBg="ab.error" title="Chiqish" chevron={false} danger onClick={() => learn.reset()} />}
          {guest && <Row icon="info" iconBg="ab.text3" title="Demo'ni qayta boshlash" chevron={false} onClick={() => learn.reset()} />}
        </Group>
      </Section>
    </Screen>
  );
});

export default Profile;
