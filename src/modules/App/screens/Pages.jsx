import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useState } from "react";
import { IoChevronDown, IoLockClosed } from "react-icons/io5";
import Button from "components/Button";
import Icon, { Img } from "components/Icon";
import { Group, GroupLabel, Row, Toggle } from "components/List";
import Screen, { GlassButton } from "components/Screen";
import Sheet from "components/Sheet";
import appStore from "store/app.store";
import learn from "store/learn.store";

const back = { onClick: () => learn.pop() };

// ---------- Profil → Ma'lumotlar ----------
export const MyDataScreen = observer(() => (
  <Screen title="Mening ma'lumotlarim" large={false} back={back}>
    <VStack mt="2" gap="2">
      <Img src="child_boy_avatar.png" size={96} rounded="full" bg="ab.avatarBoy" />
      <Button size="sm" variant="plain" onClick={() => appStore.showToast("Rasm tanlash")}>Rasmni o'zgartirish</Button>
    </VStack>
    <GroupLabel>Shaxsiy</GroupLabel>
    <Group mx="4">
      <Row title="Ism" value={learn.name || "—"} onClick={() => appStore.showToast("Ismni tahrirlash")} />
      <Row title="Sinf" value={`${learn.grade}-sinf`} onClick={() => appStore.showToast("Sinfni o'zgartirish")} />
      <Row title="Maktab" value={learn.school?.name || "Tanlanmagan"} onClick={() => learn.openSchools(true)} />
    </Group>
    <GroupLabel>Hisob</GroupLabel>
    <Group mx="4">
      <Row title="Telefon" value={learn.isGuest ? "Kirilmagan" : learn.phone} chevron={false} />
      <Row title="Daraja" value={`${learn.level}-daraja · ${learn.xp} XP`} chevron={false} />
    </Group>
  </Screen>
));

// ---------- Profil → Ruxsatlar ----------
const PERMS = [
  { key: "notifOn", icon: "notification", bg: "ab.error", title: "Bildirishnomalar", sub: "Dars eslatmalari va yutuqlar" },
  { key: "micOn", icon: "mic-outline", bg: "ab.warning", title: "Mikrofon", sub: "AI-Bek bilan ovozli suhbat" },
  { key: "cameraOn", icon: "camera", bg: "ab.text3", title: "Kamera", sub: "Uy vazifasini rasmga olish" },
];

export const PermissionsScreen = observer(() => (
  <Screen title="Ruxsatlar" large={false} back={back}>
    <Text mx="5" mt="2" fontSize="15px" color="ab.text2">Ilova faqat kerak bo'lganda so'raydi. O'zgartirish uchun telefon Sozlamalari ochiladi.</Text>
    <Group mx="4" mt="4">
      {PERMS.map((p) => (
        <HStack key={p.key} minH="64px" px="4" gap="3.5">
          <Box w="32px" h="32px" minW="32px" rounded="9px" bg={p.bg} color="white" display="grid" placeItems="center"><Icon name={p.icon} size={19} /></Box>
          <Box flex="1"><Text fontSize="17px">{p.title}</Text><Text fontSize="13px" color="ab.text2">{p.sub}</Text></Box>
          <Toggle on={!!learn[p.key]} onChange={(v) => learn.setFlag(p.key, v)} label={p.title} />
        </HStack>
      ))}
    </Group>
  </Screen>
));

// ---------- Yordam ----------
const FAQ = [
  { q: "AI-Bek nima?", a: "AI-Bek — maktab darsliklari asosidagi shaxsiy ustoz: darslik sahifasi, test, uy vazifasi va AI yordamchi bir joyda." },
  { q: "Mehmon rejimida nima qila olaman?", a: "Har darslikdan 1 ta dars (jami 3 ta) va AI-Bek'ga 3 ta savol bepul. Keyin telefon raqam bilan kirasiz — progress saqlanadi." },
  { q: "BekCoin qanday yig'iladi?", a: "Dars, test va uy vazifalarini bajarib. Tangalarni Do'konda sovg'alarga almashtirish mumkin." },
  { q: "Boshqa sinf darsliklarini ko'ra olamanmi?", a: "Ha, o'z sinfingiz va undan pastki sinflarni takrorlash uchun ochishingiz mumkin. Yuqori sinflar yopiq." },
];

export const FaqScreen = () => {
  const [open, setOpen] = useState(0);
  return (
    <Screen title="Ko'p so'raladigan savollar" large={false} back={back}>
      <VStack mx="4" mt="2" gap="2.5" align="stretch">
        {FAQ.map((f, i) => (
          <Box key={f.q} rounded="18px" bg="ab.surface" overflow="hidden">
            <HStack as="button" onClick={() => setOpen(open === i ? -1 : i)} w="full" minH="60px" px="4" gap="3" textAlign="left" cursor="pointer">
              <Text flex="1" fontSize="17px" fontWeight="600">{f.q}</Text>
              <Box color="ab.text3" transform={open === i ? "rotate(180deg)" : "none"} transition="transform 160ms"><IoChevronDown size={18} /></Box>
            </HStack>
            {open === i && <Text px="4" pb="4" fontSize="15px" color="ab.text2" lineHeight="1.5">{f.a}</Text>}
          </Box>
        ))}
      </VStack>
    </Screen>
  );
};

const DOCS = {
  privacy: { title: "Maxfiylik siyosati", body: ["AI-Bek bolalar ma'lumotlarini himoya qiladi. Biz faqat o'qish uchun zarur ma'lumotlarni (ism, sinf, natijalar) saqlaymiz.", "Ma'lumotlar uchinchi shaxslarga sotilmaydi va reklama uchun ishlatilmaydi.", "Istalgan vaqt hisobni o'chirishni so'rashingiz mumkin."] },
  terms: { title: "Foydalanish shartlari", body: ["Ilovadan foydalanib, siz ushbu shartlarga rozilik bildirasiz.", "Darslik materiallari faqat shaxsiy o'qish uchun mo'ljallangan.", "BekCoin pul emas va boshqa foydalanuvchiga o'tkazilmaydi."] },
};

export const DocScreen = observer(({ params }) => {
  const d = DOCS[params.doc] || DOCS.privacy;
  return (
    <Screen title={d.title} large={false} back={back}>
      <Box mx="4" mt="2" p="5" rounded="20px" bg="ab.surface">
        {d.body.map((p) => <Text key={p} mb="3" fontSize="16px" lineHeight="1.6">{p}</Text>)}
        <Text fontSize="13px" color="ab.text3">Oxirgi yangilanish: 2026-yil noyabr</Text>
      </Box>
    </Screen>
  );
});

// ---------- Bildirishnomalar ----------
export const NOTIFS = [
  { id: "n1", icon: "book-opened", bg: "ab.primary", title: "Bugungi dars tayyor", body: "Matematika: «Natural sonlar» — 15 daqiqalik dars seni kutyapti. Streakni saqlab qol! 🔥", time: "09:00", action: { label: "Darsni boshlash", book: "math" } },
  { id: "n2", icon: "pencil-outline", bg: "ab.warning", title: "Yangi uy vazifasi", body: "Ingliz tili: 6-bet, 2-mashq. Muddati — 2 kun. Bajarsang +10 BekCoin.", time: "Kecha", action: { label: "Uy vazifasini ochish", book: "eng" } },
  { id: "n3", img: "achievement_goal.webp", title: "Yangi yutuq: Birinchi dars", body: "Tabriklaymiz! Birinchi darsingni tugatding va «Birinchi dars» nishonini olding.", time: "Kecha", action: { label: "Yutuqlarni ko'rish", tab: "profile" } },
  { id: "n4", icon: "graph", bg: "ab.success", title: "Reytingda ko'tarilding", body: "Sinfdoshlaring orasida 3 pog'ona yuqoriga chiqding. Davom et!", time: "27-noy", action: { label: "Reytingni ko'rish", tab: "rating" } },
];

const NotifIcon = ({ n, size = 44 }) => (n.img ? <Img src={n.img} size={size} /> : (
  <Box w={`${size}px`} h={`${size}px`} minW={`${size}px`} rounded="14px" bg={n.bg} color="white" display="grid" placeItems="center"><Icon name={n.icon} size={size * 0.5} /></Box>
));

export const NotificationsScreen = observer(() => (
  <Screen title="Bildirishnomalar" large={false} back={back}
    right={<GlassButton icon="check" label="Hammasini o'qilgan qilish" onClick={() => { NOTIFS.forEach((n) => learn.readNotif(n.id)); appStore.showToast("Hammasi o'qildi"); }} />}>
    <VStack mx="4" mt="2" gap="2.5" align="stretch">
      {NOTIFS.map((n) => {
        const unread = !learn.readNotifs.includes(n.id);
        return (
          <HStack as="button" key={n.id} onClick={() => { learn.readNotif(n.id); learn.push("notification", { id: n.id }); }} w="full" p="3.5" gap="3" align="flex-start"
            rounded="20px" bg="ab.surface" textAlign="left" cursor="pointer" _active={{ transform: "scale(0.98)" }} transition="transform 120ms">
            <NotifIcon n={n} />
            <Box flex="1" minW="0">
              <HStack justify="space-between" gap="2">
                <Text fontSize="16px" fontWeight={unread ? "700" : "500"} truncate>{n.title}</Text>
                <Text fontSize="12.5px" color="ab.text3" whiteSpace="nowrap">{n.time}</Text>
              </HStack>
              <Text mt="0.5" fontSize="14px" color="ab.text2" lineClamp={2}>{n.body}</Text>
            </Box>
            {unread && <Box mt="2" w="9px" h="9px" minW="9px" rounded="full" bg="ab.primary" />}
          </HStack>
        );
      })}
    </VStack>
  </Screen>
));

export const NotificationScreen = observer(({ params }) => {
  const n = NOTIFS.find((x) => x.id === params.id) || NOTIFS[0];
  const act = () => {
    learn.pop();
    learn.pop();
    if (n.action.book) {
      learn.setTab("home");
      learn.openBook(n.action.book);
    } else learn.setTab(n.action.tab);
  };
  return (
    <Screen title="Bildirishnoma" large={false} back={back} footer={<Button onClick={act}>{n.action.label}</Button>}>
      <VStack mx="4" mt="3" p="6" gap="3" rounded="26px" bg="ab.surface" textAlign="center">
        <NotifIcon n={n} size={72} />
        <Text fontSize="13px" color="ab.text3">{n.time}</Text>
        <Text fontSize="22px" fontWeight="700" letterSpacing="-0.3px">{n.title}</Text>
        <Text fontSize="17px" color="ab.text2" lineHeight="1.5">{n.body}</Text>
      </VStack>
    </Screen>
  );
});

// ---------- Market (BekCoin do'koni) ----------
const CATS = ["Hammasi", "Gadjetlar", "Kitoblar", "Sport", "O'yinchoqlar"];
export const PRODUCTS = [
  { id: "p1", name: "Samsung Galaxy Buds", cat: "Gadjetlar", price: 1500, img: "samsung_buds.png", left: 3 },
  { id: "p2", name: "Ertaklar to'plami", cat: "Kitoblar", price: 120, emoji: "📚", left: 12 },
  { id: "p3", name: "Futbol to'pi", cat: "Sport", price: 200, emoji: "⚽", left: 8 },
  { id: "p4", name: "Rangli qalamlar", cat: "O'yinchoqlar", price: 60, emoji: "🖍️", left: 20 },
  { id: "p5", name: "Maktab ryukzagi", cat: "O'yinchoqlar", price: 350, emoji: "🎒", left: 5 },
  { id: "p6", name: "Ensiklopediya", cat: "Kitoblar", price: 240, emoji: "📖", left: 0 },
];

const ProductArt = ({ p, h = 110 }) => (
  <Box h={`${h}px`} rounded="16px" bg="ab.surface2" display="grid" placeItems="center">
    {p.img ? <Img src={p.img} size={h * 0.8} /> : <Text fontSize={`${h * 0.48}px`} lineHeight="1">{p.emoji}</Text>}
  </Box>
);

export const MarketScreen = observer(() => {
  const [cat, setCat] = useState("Hammasi");
  const [sel, setSel] = useState(null);
  const list = PRODUCTS.filter((p) => cat === "Hammasi" || p.cat === cat);
  const buy = () => {
    if (learn.isGuest) { setSel(null); return learn.askLogin("generic"); }
    if (learn.buy(sel)) { appStore.showToast(`Tabriklaymiz! «${sel.name}» sotib olindi 🎉`); setSel(null); }
    return null;
  };
  return (
    <Screen title="Do'kon" large={false} back={back}>
      <Box mx="4" mt="2" p="5" rounded="24px" color="white" position="relative" overflow="hidden" bg="ab.primary"
        bgImage="linear-gradient(135deg, #6F8DFF 0%, #4065F4 60%, #2F51DB 100%)">
        <Img src="money.png" size={96} position="absolute" right="-4px" top="-4px" opacity={0.95} />
        <Text fontSize="13px" fontWeight="600" opacity={0.85}>Mening balansim</Text>
        <HStack mt="1" gap="2"><Img src="coin.png" size={30} /><Text fontSize="32px" fontWeight="800">{learn.coins}</Text></HStack>
        <Text mt="1" fontSize="14px" opacity={0.9}>Dars va vazifalarni bajarib BekCoin yig'</Text>
      </Box>

      <HStack px="4" mt="4" gap="2" overflowX="auto" className="no-scrollbar">
        {CATS.map((c) => (
          <Box as="button" key={c} onClick={() => setCat(c)} h="40px" px="4" rounded="full" whiteSpace="nowrap" fontSize="15px" fontWeight="600" cursor="pointer"
            bg={cat === c ? "ab.primary" : "ab.surface"} color={cat === c ? "white" : "ab.text"}>{c}</Box>
        ))}
      </HStack>

      <Box mx="4" mt="3" display="grid" gridTemplateColumns="1fr 1fr" gap="3">
        {list.map((p) => (
          <Box as="button" key={p.id} onClick={() => setSel(p)} p="2.5" rounded="22px" bg="ab.surface" textAlign="left" cursor="pointer" _active={{ transform: "scale(0.97)" }} transition="transform 120ms">
            <ProductArt p={p} />
            <Text mt="2.5" px="1" fontSize="15px" fontWeight="600" lineClamp={1}>{p.name}</Text>
            <Text px="1" fontSize="12.5px" color={p.left ? "ab.text2" : "ab.errorText"}>{p.left ? `Qoldi: ${p.left} ta` : "Tugagan"}</Text>
            <HStack mt="2" h="36px" rounded="12px" bg="ab.surface2" justify="center" gap="1.5"><Img src="coin.png" size={18} /><Text fontWeight="700">{p.price}</Text></HStack>
          </Box>
        ))}
      </Box>

      <Sheet open={!!sel} onClose={() => setSel(null)} title="">
        {sel && (
          <VStack align="stretch" gap="3" pb="2">
            <ProductArt p={sel} h={180} />
            <Text fontSize="24px" fontWeight="700">{sel.name}</Text>
            <HStack justify="space-between" p="4" rounded="16px" bg="ab.surface">
              <Box><Text fontSize="13px" color="ab.text2">Narxi</Text><HStack gap="1.5"><Img src="coin.png" size={20} /><Text fontSize="20px" fontWeight="700">{sel.price}</Text></HStack></Box>
              <Box textAlign="right"><Text fontSize="13px" color="ab.text2">Balansingiz</Text><Text fontSize="20px" fontWeight="700">{learn.coins}</Text></Box>
            </HStack>
            {sel.left === 0 ? (
              <Button disabled>Vaqtincha mavjud emas</Button>
            ) : learn.coins < sel.price && !learn.isGuest ? (
              <Button disabled><IoLockClosed /> Yana {sel.price - learn.coins} BekCoin kerak</Button>
            ) : (
              <Button onClick={buy}>Sotib olish</Button>
            )}
          </VStack>
        )}
      </Sheet>
    </Screen>
  );
});

// ---------- Ilova haqida (AI-Bek haqida + Udevs) ----------
const FEATURES = [
  { icon: "book-opened", bg: "ab.primary", t: "Maktab darsliklari", d: "1–11-sinf darsliklari: sahifa, test va uy vazifasi bir joyda" },
  { icon: "star", bg: "ab.purple", t: "Shaxsiy AI ustoz", d: "Tushunmagan mavzuni oddiy tilda, ovoz yoki matn bilan tushuntiradi" },
  { icon: "graph", bg: "ab.success", t: "Reyting va mukofotlar", d: "XP, streak, BekCoin va sinfdoshlar bilan musobaqa" },
  { icon: "users-01", bg: "ab.warning", t: "Ota-ona nazorati", d: "Ota-ona farzandining natijasi va xavfsizligini kuzatadi" },
];

export const AboutScreen = () => (
  <Screen title="Ilova haqida" large={false} back={back}>
    <VStack mt="3" gap="2" textAlign="center" px="6">
      <Img src="app_icon.png" size={96} rounded="22px" boxShadow="0 12px 30px rgba(64,101,244,0.3)" />
      <Text mt="2" fontSize="26px" fontWeight="700" letterSpacing="-0.4px">AI-Bek</Text>
      <Text fontSize="15px" color="ab.text2">Versiya 2.0.0 (redizayn) · 2026</Text>
    </VStack>

    <Box mx="4" mt="5" p="5" rounded="22px" bg="ab.surface">
      <Text fontSize="17px" fontWeight="700">AI-Bek nima?</Text>
      <Text mt="2" fontSize="15px" color="ab.text2" lineHeight="1.6">
        AI-Bek — o'quvchilar uchun sun'iy intellektga asoslangan ta'lim ilovasi. U O'zbekiston maktab darsliklari bo'yicha har bir mavzuni
        sahifa, test va uy vazifasi orqali o'rgatadi, AI-Bek esa tushunmagan joyni bolaga mos tilda tushuntirib beradi.
        Ilova o'zbek, rus, qoraqalpoq va ingliz tillarida ishlaydi.
      </Text>
    </Box>

    <GroupLabel>Imkoniyatlar</GroupLabel>
    <Group mx="4">
      {FEATURES.map((f) => (
        <HStack key={f.t} px="4" py="3" gap="3.5" align="flex-start">
          <Box w="32px" h="32px" minW="32px" rounded="9px" bg={f.bg} color="white" display="grid" placeItems="center"><Icon name={f.icon} size={19} /></Box>
          <Box><Text fontSize="17px">{f.t}</Text><Text fontSize="13px" color="ab.text2">{f.d}</Text></Box>
        </HStack>
      ))}
    </Group>

    <GroupLabel>Ishlab chiquvchi</GroupLabel>
    <HStack mx="4" p="4" gap="4" rounded="20px" bg="ab.surface">
      <Box w="92px" h="56px" minW="92px" rounded="14px" bg="white" display="grid" placeItems="center" boxShadow="0 0 0 1px var(--chakra-colors-ab-stroke)">
        <Box as="img" src="/aibek/images/udevs.png" alt="Udevs" w="72px" h="auto" />
      </Box>
      <Box>
        <Text fontSize="17px" fontWeight="600">Udevs tomonidan ishlab chiqilgan</Text>
        <Text fontSize="13px" color="ab.text2">O'zbekistonda yaratilgan · udevs.io</Text>
      </Box>
    </HStack>

    <Group mx="4" mt="3">
      <Row icon="globe-02" iconBg="ab.primary" title="Veb-sayt" value="ai-bek.com" onClick={() => appStore.showToast("ai-bek.com")} />
      <Row icon="star_fill" iconBg="ab.warning" title="Ilovani baholash" onClick={() => appStore.showToast("App Store'da baholash")} />
      <Row icon="file" iconBg="ab.text3" title="Maxfiylik siyosati" onClick={() => learn.push("doc", { doc: "privacy" })} />
      <Row icon="file" iconBg="ab.text3" title="Foydalanish shartlari" onClick={() => learn.push("doc", { doc: "terms" })} />
    </Group>
    <Text mt="4" fontSize="12.5px" color="ab.text3" textAlign="center">© 2026 AI-Bek · Udevs. Barcha huquqlar himoyalangan.</Text>
  </Screen>
);
