import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { AnimatePresence, motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import { IoCheckmark, IoCheckmarkCircle } from "react-icons/io5";
import Icon, { Img } from "components/Icon";
import { Group, Row, Toggle } from "components/List";
import Screen from "components/Screen";
import appStore from "store/app.store";
import device from "store/device.store";
import learn from "store/learn.store";

const MotionBox = motion.create(Box);

// AI-Bek ilovasidagi tillar (lib/src/core/localization/app_language_options.dart) + "Telefon tili".
export const LANGUAGES = [
  { id: "auto", title: "Telefon tili", sub: "Avtomatik", icon: "globe-02", hello: "Til telefon sozlamasidan olinadi" },
  { id: "uz", title: "O‘zbekcha", sub: "Lotin", flag: "flag_uz", hello: "Salom! Bugun nimani o‘rganamiz?" },
  { id: "uz_cyrl", title: "Ўзбекча", sub: "Кирилл", flag: "flag_uz", hello: "Салом! Бугун нимани ўрганамиз?" },
  { id: "kaa", title: "Qaraqalpaqsha", sub: "Qaraqalpaq tili", flag: "flag_kz", hello: "Sálem! Búgin neni úyrenemiz?" },
  { id: "ru", title: "Русский", sub: "Rus tili", flag: "flag_ru", hello: "Привет! Что будем изучать сегодня?" },
  { id: "en", title: "English", sub: "Ingliz tili", flag: "flag_us", hello: "Hi! What shall we learn today?" },
];

export const langTitle = (id) => LANGUAGES.find((l) => l.id === id)?.title || "Telefon tili";

const Flag = ({ l, size = 32 }) => (l.flag ? (
  <Box as="img" src={`/aibek/icons/${l.flag}.svg`} alt="" w={`${size}px`} h={`${size}px`} rounded="full" objectFit="cover" boxShadow="0 0 0 1px var(--chakra-colors-ab-stroke)" />
) : (
  <Box w={`${size}px`} h={`${size}px`} rounded="full" bg="ab.primary" color="white" display="grid" placeItems="center"><Icon name={l.icon} size={size * 0.6} /></Box>
));

// Til: tepada jonli namuna (AI-Bek shu tilda salomlashadi), pastda ro'yxat. Tanlov darrov qo'llanadi.
export const LanguageScreen = observer(() => {
  const cur = LANGUAGES.find((l) => l.id === appStore.language) || LANGUAGES[0];
  return (
    <Screen title="Til" large={false} back={{ onClick: () => learn.pop() }}>
      <Box mx="4" mt="2" p="5" rounded="26px" position="relative" overflow="hidden" color="white"
        bg="ab.primary" bgImage="linear-gradient(135deg, #6F8DFF 0%, #4065F4 60%, #2F51DB 100%)">
        <Img src="child_hello.webp" size={110} position="absolute" right="-4px" bottom="-8px" />
        <HStack gap="2"><Flag l={cur} size={24} /><Text fontSize="13px" fontWeight="600" opacity={0.9}>{cur.title}</Text></HStack>
        <AnimatePresence mode="wait">
          <MotionBox key={cur.id} mt="3" maxW="66%" className="liquid" rounded="18px" roundedBottomLeft="6px" px="4" py="3"
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
            <Text fontSize="17px" fontWeight="600" lineHeight="1.35">{cur.hello}</Text>
          </MotionBox>
        </AnimatePresence>
      </Box>

      <Text mx="5" mt="6" mb="2" fontSize="13px" color="ab.text2" textTransform="uppercase" letterSpacing="0.4px">Ilova tili</Text>
      <Group mx="4">
        {LANGUAGES.map((l) => {
          const on = l.id === cur.id;
          return (
            <HStack as="button" key={l.id} onClick={() => appStore.setLanguage(l.id)} w="full" minH="60px" px="4" gap="3.5" textAlign="left" cursor="pointer"
              _active={{ bg: "ab.surface2" }}>
              <Flag l={l} />
              <Box flex="1">
                <Text fontSize="17px" fontWeight={on ? "600" : "400"}>{l.title}</Text>
                <Text fontSize="13px" color="ab.text2">{l.sub}</Text>
              </Box>
              {on && <Box color="ab.primary"><IoCheckmark size={24} /></Box>}
            </HStack>
          );
        })}
      </Group>
      <Text mx="5" mt="2" fontSize="13px" color="ab.text2">AI-Bek siz bilan tanlangan tilda gaplashadi.</Text>
    </Screen>
  );
});

// Mini telefon mockup: shu mavzudagi bosh sahifaning sxematik ko'rinishi.
const PALETTE = {
  light: { bg: "#F2F4F8", wash: "#E3E8FF", card: "#FFFFFF", line: "#EAECF0", text: "#101828", bar: "rgba(255,255,255,0.75)" },
  dark: { bg: "#0B1026", wash: "#18214F", card: "#161D3D", line: "#27305A", text: "#F4F6FF", bar: "rgba(34,44,96,0.7)" },
};

const MiniPhone = ({ mode }) => {
  const p = PALETTE[mode];
  return (
    <Box position="absolute" inset="0" bg={p.bg} bgImage={`linear-gradient(180deg, ${p.wash} 0%, ${p.bg} 45%)`} p="7px" pt="16px">
      <Box w="34%" h="5px" rounded="full" bg={p.text} opacity={0.85} />
      <Box mt="6px" h="34px" rounded="8px" bgImage="linear-gradient(135deg, #6F8DFF, #4065F4)" position="relative">
        <Box position="absolute" left="6px" top="6px" w="40%" h="4px" rounded="full" bg="whiteAlpha.800" />
        <Box position="absolute" left="6px" top="14px" w="26%" h="3px" rounded="full" bg="whiteAlpha.600" />
      </Box>
      <HStack mt="5px" gap="4px">
        <Box flex="1" h="20px" rounded="6px" bg="#F79009" />
        <Box flex="1" h="20px" rounded="6px" bg={p.card} />
        <Box flex="1" h="20px" rounded="6px" bg={p.card} />
      </HStack>
      {[0, 1].map((i) => (
        <HStack key={i} mt="5px" h="18px" px="4px" gap="4px" rounded="6px" bg={p.card}>
          <Box w="10px" h="10px" rounded="3px" bg={i ? "#17B26A" : "#4065F4"} opacity={0.8} />
          <Box flex="1" h="3px" rounded="full" bg={p.line} />
        </HStack>
      ))}
      <HStack position="absolute" left="6px" right="6px" bottom="7px" h="14px" rounded="full" bg={p.bar} border={`1px solid ${p.line}`} justify="space-around" px="5px">
        {[0, 1, 2, 3].map((i) => <Box key={i} w="5px" h="5px" rounded="full" bg={i ? p.line : "#4065F4"} />)}
      </HStack>
    </Box>
  );
};

const THEMES = [
  { id: "system", title: "Tizim", sub: "Telefon kabi" },
  { id: "light", title: "Yorug'", sub: "Kunduzgi" },
  { id: "dark", title: "Qorong'i", sub: "Tungi" },
];

// Mavzu: 3 ta telefon mockup — Tizim (yarmi yorug', yarmi qorong'i), Yorug', Qorong'i.
export const ThemeScreen = observer(() => (
  <Screen title="Mavzu" large={false} back={{ onClick: () => learn.pop() }}>
    <HStack mx="4" mt="3" gap="3" align="stretch">
      {THEMES.map((t) => {
        const on = appStore.theme === t.id;
        return (
          <VStack as="button" key={t.id} onClick={() => appStore.setTheme(t.id)} flex="1" gap="2.5" cursor="pointer" _active={{ transform: "scale(0.97)" }} transition="transform 120ms">
            <Box w="full" style={{ aspectRatio: "9 / 17" }} rounded="18px" p="3px" bg={on ? "ab.primary" : "ab.stroke"} transition="background 160ms"
              boxShadow={on ? "0 10px 24px rgba(64,101,244,0.35)" : "none"}>
              <Box position="relative" w="full" h="full" rounded="15px" overflow="hidden" bg="#000">
                {t.id === "system" ? (
                  <>
                    <Box position="absolute" inset="0" css={{ clipPath: "polygon(0 0, 100% 0, 0 100%)" }}><MiniPhone mode="light" /></Box>
                    <Box position="absolute" inset="0" css={{ clipPath: "polygon(100% 0, 100% 100%, 0 100%)" }}><MiniPhone mode="dark" /></Box>
                  </>
                ) : <MiniPhone mode={t.id} />}
                <Box position="absolute" top="4px" left="50%" transform="translateX(-50%)" w="30%" h="7px" rounded="full" bg="#000" />
              </Box>
            </Box>
            <VStack gap="0">
              <Text fontSize="16px" fontWeight="600">{t.title}</Text>
              <Text fontSize="12.5px" color="ab.text2">{t.sub}</Text>
            </VStack>
            <Box color={on ? "ab.primary" : "ab.stroke2"}>
              {on ? <IoCheckmarkCircle size={26} /> : <Box w="22px" h="22px" m="2px" rounded="full" borderWidth="2px" borderColor="ab.stroke2" />}
            </Box>
          </VStack>
        );
      })}
    </HStack>
    <Text mx="5" mt="5" fontSize="13px" color="ab.text2" textAlign="center">
      «Tizim» tanlansa, ilova telefon kabi kunduzi yorug', kechasi qorong'i bo'ladi.
    </Text>
  </Screen>
));

// Chat sozlamalari (ai-bek: Ko'rinish → Matn o'lchami, Ovoz → AI ovozi, ovoz bilan chaqirish) — til/mavzu ekranlari uslubida.
const SIZES = [
  { label: "Juda kichik", px: 13 },
  { label: "Kichik", px: 15 },
  { label: "O'rtacha", px: 17 },
  { label: "Katta", px: 19 },
  { label: "Juda katta", px: 22 },
];

const VOICES = [
  { id: "dilnoza", name: "Dilnoza", group: "Ayol ovozlari", note: "Mayin, tinch" },
  { id: "madina", name: "Madina", group: "Ayol ovozlari", note: "Quvnoq" },
  { id: "jasur", name: "Jasur", group: "Erkak ovozlari", note: "Do'stona" },
  { id: "bek", name: "Bek", group: "Erkak ovozlari", note: "Ustoz ohangida" },
];

// Yoqilganda — mikrofonga bitta native ruxsat (agar hali berilmagan bo'lsa).
const toggleWake = async (v) => {
  if (v && !learn.micOn) {
    const ok = await device.askPermission("microphone");
    learn.setFlag("micAsked", true);
    learn.setFlag("micOn", ok);
    if (!ok) return appStore.showToast("Mikrofonsiz ovoz bilan chaqirib bo'lmaydi");
  }
  learn.setFlag("wakeWord", v);
  return appStore.showToast(v ? "«AI-BEK» deb chaqirish yoqildi" : "O'chirildi");
};

export const ChatSettingsScreen = observer(() => {
  const size = SIZES[learn.textSize];
  return (
    <Screen title="Chat sozlamalari" large={false} back={{ onClick: () => learn.pop() }}>
      {/* Jonli namuna: balandligi qotgan — o'lcham o'zgarsa faqat matn o'zgaradi, sahifa siljimaydi */}
      <Box mx="4" mt="2" p="4" h="272px" overflow="hidden" rounded="24px" bg="ab.surface" display="flex" flexDirection="column" justifyContent="center">
        <Box ml="auto" w="fit-content" maxW="80%" px="3.5" py="2" rounded="18px" roundedBottomRight="6px" bg="ab.primary" color="white" fontSize={`${size.px}px`}>
          Kasrlarni qanday qo'shaman?
        </Box>
        <HStack mt="2.5" align="flex-end" gap="2">
          <Box w="28px" h="28px" minW="28px" rounded="full" bg="ab.primary" color="white" display="grid" placeItems="center"><Icon name="star" size={16} /></Box>
          <Box px="3.5" py="2.5" rounded="18px" roundedBottomLeft="6px" bg="ab.surface2" fontSize={`${size.px}px`} lineHeight="1.45">
            Maxrajlar bir xil bo'lsa, suratlarni qo'shamiz: 1/5 + 2/5 = 3/5.
          </Box>
        </HStack>
      </Box>

      <Text mx="5" mt="6" mb="2" fontSize="13px" color="ab.text2" textTransform="uppercase" letterSpacing="0.4px">Ko'rinish · Matn o'lchami</Text>
      <Box mx="4" p="4" rounded="20px" bg="ab.surface">
        <HStack justify="space-between" align="flex-end">
          <Text fontSize="14px" fontWeight="600">A</Text>
          <Text fontSize="15px" fontWeight="600" color="ab.primary">{size.label}</Text>
          <Text fontSize="24px" fontWeight="600">A</Text>
        </HStack>
        <HStack mt="3" gap="0" position="relative" h="44px">
          <Box position="absolute" left="22px" right="22px" top="50%" h="4px" mt="-2px" rounded="full" bg="ab.surface2" />
          {SIZES.map((s, i) => (
            <Box as="button" key={s.label} onClick={() => learn.setFlag("textSize", i)} aria-label={s.label} flex="1" h="44px" display="grid" placeItems="center" cursor="pointer" position="relative">
              <Box w={i === learn.textSize ? "26px" : "12px"} h={i === learn.textSize ? "26px" : "12px"} rounded="full"
                bg={i <= learn.textSize ? "ab.primary" : "ab.stroke2"} boxShadow={i === learn.textSize ? "0 0 0 5px var(--chakra-colors-ab-primary-tint)" : "none"} transition="all 160ms" />
            </Box>
          ))}
        </HStack>
        <Text mt="1" fontSize="13px" color="ab.text2" textAlign="center">Faqat chat xabarlariga ta'sir qiladi</Text>
      </Box>

      <Text mx="5" mt="6" mb="2" fontSize="13px" color="ab.text2" textTransform="uppercase" letterSpacing="0.4px">Ovoz · AI ovozi</Text>
      <Group mx="4">
        {VOICES.map((v) => {
          const on = learn.aiVoice === v.id;
          return (
            <HStack as="button" key={v.id} onClick={() => { learn.setFlag("aiVoice", v.id); appStore.showToast(`${v.name} ovozi saqlandi`); }} w="full" minH="60px" px="4" gap="3.5"
              textAlign="left" cursor="pointer" _active={{ bg: "ab.surface2" }}>
              <Box w="36px" h="36px" minW="36px" rounded="full" bg={v.group.startsWith("Ayol") ? "ab.avatarGirl" : "ab.avatarBoy"} display="grid" placeItems="center">
                <Icon name="audio-lines" size={18} color="ab.primary" />
              </Box>
              <Box flex="1">
                <Text fontSize="17px" fontWeight={on ? "600" : "400"}>{v.name}</Text>
                <Text fontSize="13px" color="ab.text2">{v.group} · {v.note}</Text>
              </Box>
              {on && <Box color="ab.primary"><IoCheckmark size={24} /></Box>}
            </HStack>
          );
        })}
      </Group>

      <Text mx="5" mt="6" mb="2" fontSize="13px" color="ab.text2" textTransform="uppercase" letterSpacing="0.4px">Ovoz bilan chaqirish</Text>
      <Group mx="4">
        <HStack minH="64px" px="4" py="3" gap="3.5">
          <Box w="32px" h="32px" minW="32px" rounded="9px" bg="ab.purple" color="white" display="grid" placeItems="center"><Icon name="mic-outline" size={19} /></Box>
          <Box flex="1" minW="0">
            <Text fontSize="17px">AI-BEKni ovoz bilan chaqirish</Text>
            <Text fontSize="13px" color="ab.text2">“AI-BEK” desangiz, ovozli chat ochiladi</Text>
          </Box>
          <Toggle on={learn.wakeWord} onChange={toggleWake} label="Ovoz bilan chaqirish" />
        </HStack>
      </Group>
      {learn.wakeWord && (
        <HStack mx="4" mt="2.5" p="3.5" gap="3" rounded="16px" bg="ab.skyBg">
          <Box className="liquid" px="3" py="1.5" rounded="full" fontSize="15px" fontWeight="700" color="ab.primary">“AI-BEK!”</Box>
          <Text flex="1" fontSize="14px" color="ab.text2">Ilova ochiq bo'lsa, shunday deng — jonli suhbat darrov ochiladi.</Text>
        </HStack>
      )}
    </Screen>
  );
});

// Sozlamalar — bitta ekran, bo'limlarga ajratilgan (iOS Settings kabi).
const THEME_NAME = { system: "Tizim", light: "Yorug'", dark: "Qorong'i" };
const SIZE_NAME = ["Juda kichik", "Kichik", "O'rtacha", "Katta", "Juda katta"];

export const SettingsHomeScreen = observer(() => (
  <Screen title="Sozlamalar" large={false} back={{ onClick: () => learn.pop() }}>
    <Text mx="5" mt="4" mb="2" fontSize="13px" color="ab.text2" textTransform="uppercase" letterSpacing="0.4px">Umumiy</Text>
    <Group mx="4">
      <Row icon="globe-02" iconBg="ab.success" title="Til" value={langTitle(appStore.language)} onClick={() => learn.push("language")} />
      <Row icon="moon-01" iconBg="ab.purple" title="Mavzu" value={THEME_NAME[appStore.theme]} onClick={() => learn.push("theme")} />
    </Group>
    <Text mx="5" mt="6" mb="2" fontSize="13px" color="ab.text2" textTransform="uppercase" letterSpacing="0.4px">AI-Bek chat</Text>
    <Group mx="4">
      <Row icon="text-size" iconBg="ab.primary" title="Matn o'lchami" value={SIZE_NAME[learn.textSize]} onClick={() => learn.push("chatsettings")} />
      <Row icon="audio-lines" iconBg="ab.warning" title="AI ovozi" value={learn.aiVoice[0].toUpperCase() + learn.aiVoice.slice(1)} onClick={() => learn.push("chatsettings")} />
      <Row icon="mic-outline" iconBg="ab.purple" title="Ovoz bilan chaqirish" value={learn.wakeWord ? "Yoqilgan" : "O'chiq"} onClick={() => learn.push("chatsettings")} />
    </Group>
    <Text mx="5" mt="6" mb="2" fontSize="13px" color="ab.text2" textTransform="uppercase" letterSpacing="0.4px">Ruxsatlar</Text>
    <Group mx="4">
      <Row icon="notification" iconBg="ab.error" title="Bildirishnomalar" value={learn.notifOn ? "Yoqilgan" : "O'chiq"} onClick={() => learn.push("permissions")} />
      <Row icon="mic-outline" iconBg="ab.warning" title="Mikrofon" value={learn.micOn ? "Yoqilgan" : "O'chiq"} onClick={() => learn.push("permissions")} />
      <Row icon="camera" iconBg="ab.text3" title="Kamera" value={learn.cameraOn ? "Yoqilgan" : "O'chiq"} onClick={() => learn.push("permissions")} />
    </Group>
  </Screen>
));
