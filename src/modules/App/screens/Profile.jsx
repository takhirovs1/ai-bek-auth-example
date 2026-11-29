import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import Button from "components/Button";
import { Img } from "components/Icon";
import { Group, GroupLabel, Row } from "components/List";
import Screen from "components/Screen";
import appStore from "store/app.store";
import learn from "store/learn.store";
import { langTitle } from "./Settings";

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
  return (
    <Screen title="Profil">
      <HStack mx="4" mt="1" p="4" gap="4" rounded="24px" bg="ab.surface">
        <Img src="child_boy_avatar.png" size={72} rounded="full" bg="ab.avatarBoy" />
        <Box flex="1" minW="0">
          <Text fontSize="22px" fontWeight="700" truncate>{learn.name || "O'quvchi"}</Text>
          <Text fontSize="15px" color="ab.text2">{learn.grade}-sinf · {guest ? "mehmon" : `${learn.level}-daraja`}</Text>
        </Box>
        {!guest && <Button size="sm" variant="secondary" onClick={() => learn.push("mydata")}>Tahrirlash</Button>}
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

      <HStack mx="4" mt="2.5" gap="2.5">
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

      <GroupLabel>Ma'lumotlar</GroupLabel>
      <Group mx="4">
        <Row icon="user-01" iconBg="ab.primary" title="Mening ma'lumotlarim" onClick={() => learn.push("mydata")} />
        <Row icon="school" iconBg="ab.success" title="Maktab" value={learn.school?.name || "Tanlanmagan"} onClick={() => learn.openSchools(true)} />
        <Row icon="bolt2" iconBg="ab.warning" title="Do'kon va xaridlarim" value={`${learn.purchases.length} ta`} onClick={() => learn.push("market")} />
      </Group>

      <GroupLabel>Hisob va xavfsizlik</GroupLabel>
      <Group mx="4">
        <Row icon="settings-gear" iconBg="ab.text3" title="Ruxsatlar" onClick={() => learn.push("permissions")} />
        <Row icon="users-01" iconBg="ab.purple" title="Ota-ona bilan bog'lanish" value={guest ? "Kirish kerak" : "QR kod"}
          onClick={() => (guest ? learn.askLogin("generic") : appStore.showToast("Ota-ona telefonidagi QR kodni skanerlang"))} />
        {!guest && <Row icon="user-01" iconBg="ab.primary" title="Akkauntni almashtirish" onClick={() => appStore.showToast("Boshqa akkaunt — telefon va SMS kod")} />}
      </Group>

      <GroupLabel>Ilova sozlamalari</GroupLabel>
      <Group mx="4">
        <Row icon="globe-02" iconBg="ab.success" title="Til" value={langTitle(appStore.language)} onClick={() => learn.push("language")} />
        <Row icon="moon-01" iconBg="ab.purple" title="Mavzu" value={THEME[appStore.theme]} onClick={() => learn.push("theme")} />
        <Row icon="message-question" iconBg="ab.primary" title="Chat sozlamalari" onClick={() => learn.push("chatsettings")} />
        <Row icon="notification" iconBg="ab.error" title="Bildirishnomalar" onClick={() => learn.push("notifications")} />
      </Group>

      <GroupLabel>Yordam</GroupLabel>
      <Group mx="4">
        <Row icon="info" iconBg="ab.primary" title="Ilova haqida" value="2.0.0" onClick={() => learn.push("about")} />
        <Row icon="message-question" iconBg="ab.success" title="Ko'p so'raladigan savollar" onClick={() => learn.push("faq")} />
        <Row icon="file" iconBg="ab.text3" title="Maxfiylik siyosati" onClick={() => learn.push("doc", { doc: "privacy" })} />
        <Row icon="file" iconBg="ab.text3" title="Foydalanish shartlari" onClick={() => learn.push("doc", { doc: "terms" })} />
      </Group>

      <Group mx="4" mt="6">
        {guest
          ? <Row title="Demo'ni qayta boshlash" chevron={false} onClick={() => learn.reset()} />
          : <Row icon="log-out-03" iconBg="ab.error" title="Chiqish" chevron={false} danger onClick={() => learn.reset()} />}
      </Group>
    </Screen>
  );
});

export default Profile;
