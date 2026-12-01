import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { AnimatePresence, motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { IoBackspaceOutline, IoCheckmark, IoLockClosed } from "react-icons/io5";
import Button from "components/Button";
import Icon, { Img } from "components/Icon";
import { Group, GroupLabel, Row, Toggle } from "components/List";
import { Badge } from "components/Progress";
import Screen from "components/Screen";
import Sheet from "components/Sheet";
import appStore from "store/app.store";
import device from "store/device.store";
import family from "store/family.store";
import learn from "store/learn.store";
import { APPS, appById } from "../parent/data";

const MotionBox = motion.create(Box);
const back = { onClick: () => learn.pop() };

// ---------- QR (namuna: satrdan deterministik naqsh) ----------
export const QrCode = ({ value, size = 180 }) => {
  const n = 25;
  let h = 0;
  for (let i = 0; i < value.length; i += 1) h = (h * 31 + value.charCodeAt(i)) >>> 0;
  const cells = [];
  const finder = (x, y) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
  for (let y = 0; y < n; y += 1) {
    for (let x = 0; x < n; x += 1) {
      if (finder(x, y)) continue; // eslint-disable-line no-continue
      h = (h * 1103515245 + 12345) >>> 0;
      if ((h >>> 16) % 2) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
    }
  }
  const eye = (x, y) => (
    <g key={`e${x}${y}`}>
      <rect x={x} y={y} width="7" height="7" rx="1.6" fill="#101828" />
      <rect x={x + 1} y={y + 1} width="5" height="5" rx="1" fill="#fff" />
      <rect x={x + 2} y={y + 2} width="3" height="3" rx="0.6" fill="#101828" />
    </g>
  );
  return (
    <Box p="3" bg="white" rounded="18px" w="fit-content" boxShadow="0 8px 24px rgba(16,24,40,0.12)">
      <svg width={size} height={size} viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges" aria-label="QR kod">
        <g fill="#101828">{cells}</g>
        {eye(0, 0)}{eye(n - 7, 0)}{eye(0, n - 7)}
        <rect x={n / 2 - 2.5} y={n / 2 - 2.5} width="5" height="5" rx="1.2" fill="#4065F4" />
      </svg>
    </Box>
  );
};

// ---------- PIN klaviaturasi (ota-ona paroli) ----------
const PAD = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];

export const PinSheet = observer(({ open, onClose, onDone, title = "Ota-ona paroli", sub, check = true }) => {
  const [pin, setPin] = useState("");
  const [err, setErr] = useState(false);
  useEffect(() => { if (open) { setPin(""); setErr(false); } }, [open]);

  const key = (k) => {
    if (k === "del") return setPin((p) => p.slice(0, -1));
    const next = (pin + k).slice(0, 4);
    setPin(next);
    setErr(false);
    if (next.length === 4) {
      setTimeout(() => {
        if (check && !family.checkPin(next)) { setErr(true); setPin(""); return; }
        onDone(next);
      }, 160);
    }
    return null;
  };

  return (
    <Sheet open={open} onClose={onClose} title="">
      <VStack gap="1" textAlign="center" mt="-2">
        <Box w="56px" h="56px" rounded="full" bg="ab.primarySoft" color="ab.primary" display="grid" placeItems="center"><IoLockClosed size={26} /></Box>
        <Text mt="2" fontSize="22px" fontWeight="700">{title}</Text>
        <Text fontSize="15px" color={err ? "ab.error" : "ab.text2"}>{err ? "Parol noto'g'ri, qayta urinib ko'ring" : sub || "4 xonali parolni kiriting"}</Text>
        <MotionBox mt="4" display="flex" gap="4" animate={err ? { x: [0, -10, 10, -6, 6, 0] } : { x: 0 }} transition={{ duration: 0.35 }}>
          {[0, 1, 2, 3].map((i) => (
            <Box key={i} w="16px" h="16px" rounded="full" bg={i < pin.length ? "ab.primary" : "transparent"} borderWidth="2px" borderColor={err ? "ab.error" : "ab.primary"} />
          ))}
        </MotionBox>
        {check && <Text mt="2" fontSize="12.5px" color="ab.text3">Demo parol: {family.pin}</Text>}
      </VStack>
      <Box mt="4" display="grid" gridTemplateColumns="repeat(3, 1fr)" gap="2.5" pb="1">
        {PAD.map((k, i) => (!k ? <Box key={`b${i}`} /> : (
          <Box as="button" key={k} onClick={() => key(k)} h="60px" rounded="18px" bg={k === "del" ? "transparent" : "ab.surface"} fontSize="26px" fontWeight="500"
            display="grid" placeItems="center" cursor="pointer" _active={{ bg: "ab.surface2", transform: "scale(0.96)" }} transition="transform 100ms"
            aria-label={k === "del" ? "O'chirish" : k}>
            {k === "del" ? <IoBackspaceOutline size={26} /> : k}
          </Box>
        )))}
      </Box>
    </Sheet>
  );
});

// ---------- Rol almashish pardasi ----------
export const RoleCurtain = observer(() => (
  <AnimatePresence>
    {family.switching && (
      <MotionBox key="curtain" position="absolute" inset="0" zIndex={950} bg="ab.primary" color="white" display="grid" placeItems="center"
        bgImage="linear-gradient(160deg, #6F8DFF 0%, #4065F4 55%, #2F51DB 100%)"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
        <VStack gap="3">
          <MotionBox initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.1, type: "spring", damping: 16 }}>
            <Img src={family.switching === "parent" ? "app_icon.png" : "child_hello.webp"} size={96} rounded="24px" />
          </MotionBox>
          <Text fontSize="22px" fontWeight="700">{family.switching === "parent" ? "Ota-ona rejimi" : `${learn.name || "Bola"} rejimi`}</Text>
          <Text fontSize="15px" opacity={0.85}>Bitta ilova — rol almashmoqda…</Text>
        </VStack>
      </MotionBox>
    )}
  </AnimatePresence>
));

// ---------- Bola tomoni: ota-ona so'rovlari (joylashuv) ----------
// Ota-ona joylashuv so'rasa — bolada bitta native ruxsat oynasi. Qabul qilsa, ota-ona xaritasida ko'rinadi.
export const ChildFamilyBridge = observer(() => {
  const ready = family.role === "child" && learn.stage === "app" && family.locReq && !device.dialog && !learn.session && !family.switching;
  useEffect(() => {
    if (!ready) return undefined;
    const t = setTimeout(async () => {
      const ok = await device.askPermission("location");
      family.answerLocation(ok);
      appStore.showToast(ok ? "Joylashuv ota-onangga ulashildi 📍" : "Joylashuv ulashilmadi");
    }, 500);
    return () => clearTimeout(t);
  }, [ready]);
  return null;
});

// ---------- Bola profili → Ota-ona ----------
export const ParentLinkScreen = observer(() => {
  const [pin, setPin] = useState(false);
  const loc = family.location.me;
  const blocked = (device.isAndroid ? family.blocked.me : family.iosLinked.me) || [];
  const inviteCode = "AB-4827";
  return (
    <Screen title="Ota-ona" large={false} back={back}>
      <VStack mx="4" mt="2" p="5" gap="3" rounded="26px" bg="ab.surface" textAlign="center">
        <Text fontSize="20px" fontWeight="700">Ota-onangni taklif qil</Text>
        <Text fontSize="15px" color="ab.text2" mt="-2">Ota-onang AI-BEK ilovasida «Farzand qo'shish»ni bosib, shu QR kodni skanerlaydi.</Text>
        <QrCode value={`aibek://family/${inviteCode}`} size={170} />
        <HStack gap="2">
          <Text fontSize="13px" color="ab.text2">Kod:</Text>
          <Text fontSize="20px" fontWeight="800" letterSpacing="2px">{inviteCode}</Text>
        </HStack>
        <HStack w="full" gap="2.5">
          <Button flex="1" variant="secondary" onClick={() => appStore.showToast("Kod nusxalandi")}><Icon name="copy" size={18} /> Nusxalash</Button>
          <Button flex="1" onClick={() => appStore.showToast("Havola Telegram orqali ulashildi (demo)")}>Ulashish</Button>
        </HStack>
      </VStack>

      <GroupLabel>Ulangan ota-onalar</GroupLabel>
      <Group mx="4">
        {family.parents.map((p) => (
          <Row key={p.id} icon={<Text fontSize="14px" fontWeight="700">{p.name[0]}</Text>} iconBg="ab.success" title={p.name} sub={p.role} />
        ))}
      </Group>

      <GroupLabel>Ota-onam ko'radi</GroupLabel>
      <Group mx="4">
        <Row icon="location" iconBg="ab.primary" title="Joylashuv" sub={loc.status === "on" ? "Ulashilmoqda" : loc.status === "pending" ? "So'rov kutilmoqda" : "Ulashilmagan"}
          right={loc.status === "on" ? <Toggle on onChange={() => family.stopSharing()} label="Joylashuvni ulashish" /> : null} />
        <Row icon="graph" iconBg="ab.purple" title="Darslar va natijalar" sub="Progress, test va uy vazifalari" right={<Badge tone="success">Doim</Badge>} />
        <Row icon={<IoLockClosed size={16} />} iconBg="ab.warning" title="Ilovalar nazorati" value={blocked.length ? `${blocked.length} ta bloklangan` : "Yo'q"}
          onClick={() => learn.push("applock")} />
      </Group>

      <Group mx="4" mt="6">
        <Row icon="users-01" iconBg="ab.text3" title="Ota-ona rejimiga o'tish" sub="Ota-ona paroli bilan" onClick={() => setPin(true)} />
      </Group>
      <PinSheet open={pin} onClose={() => setPin(false)} sub="Ota-ona rejimiga o'tish uchun" onDone={() => { setPin(false); family.setRole("parent"); }} />
    </Screen>
  );
});

// ---------- Bola telefoni: ilovalar nazorati ----------
// iOS — Apple masofadan bloklashga ruxsat bermaydi: ota-onadagi kodni shu yerda kiritib, ilovalarni tanlaydi (Screen Time).
// Android — ota-ona masofadan bloklaydi, bola faqat ro'yxatni ko'radi.
export const AppLockScreen = observer(() => {
  const [code, setCode] = useState("");
  const [err, setErr] = useState(false);
  const [picker, setPicker] = useState(false);
  const [sel, setSel] = useState(["tiktok", "instagram", "roblox"]);
  const linked = family.iosLinked.me;

  if (device.isAndroid) {
    const list = family.blocked.me;
    return (
      <Screen title="Ilovalar nazorati" large={false} back={back}>
        <HStack mx="4" mt="2" p="4" gap="3" rounded="20px" bg="ab.skyBg">
          <Icon name="info" size={22} color="ab.primary" />
          <Text flex="1" fontSize="14.5px" color="ab.text2">Ota-onang qaysi ilovalar ochilishini boshqaradi. Bloklangan ilova ochilganda «AI-BEK: ota-ona nazorati» oynasi chiqadi.</Text>
        </HStack>
        <GroupLabel>Bloklangan ilovalar · {list.length}</GroupLabel>
        <Group mx="4">
          {list.map((id) => {
            const a = appById(id);
            return <Row key={id} icon={<Text fontSize="18px">{a.emoji}</Text>} iconBg={a.bg} title={a.name} right={<Badge tone="warning">Bloklangan</Badge>} />;
          })}
          {!list.length && <Text px="4" py="4" fontSize="15px" color="ab.text3">Hozircha bloklangan ilova yo'q</Text>}
        </Group>
      </Screen>
    );
  }

  const submit = (c) => {
    if (!family.iosCode || c !== family.iosCode.code) { setErr(true); return; }
    setPicker(true);
  };

  const onKey = (k) => {
    setErr(false);
    if (k === "del") return setCode((v) => v.slice(0, -1));
    const next = (code + k).slice(0, 5);
    setCode(next);
    if (next.length === 5) setTimeout(() => submit(next), 150);
    return null;
  };

  const confirm = () => {
    family.linkIos(code, sel);
    setPicker(false);
    setCode("");
    appStore.showToast(`${sel.length} ta ilova bloklandi 🔒`);
  };

  return (
    <Screen title="Ilovalar nazorati" large={false} back={back}>
      {linked ? (
        <>
          <VStack mx="4" mt="2" p="5" gap="2" rounded="24px" bg="ab.surface" textAlign="center">
            <Box w="56px" h="56px" rounded="full" bg="ab.successSoft" color="ab.success" display="grid" placeItems="center"><IoCheckmark size={30} /></Box>
            <Text fontSize="20px" fontWeight="700">Nazorat yoqilgan</Text>
            <Text fontSize="15px" color="ab.text2">Bu ilovalar Screen Time orqali bloklangan. O'zgartirish uchun ota-onangdan yangi kod so'ra.</Text>
          </VStack>
          <GroupLabel>Bloklangan · {linked.length}</GroupLabel>
          <Group mx="4">
            {linked.map((id) => {
              const a = appById(id);
              return <Row key={id} icon={<Text fontSize="18px">{a.emoji}</Text>} iconBg={a.bg} title={a.name} right={<IoLockClosed />} />;
            })}
          </Group>
          <Box mx="4" mt="4"><Button variant="secondary" onClick={() => family.resetIos("me")}>Qayta sozlash</Button></Box>
        </>
      ) : (
        <VStack mx="4" mt="2" gap="0" textAlign="center">
          <Box w="64px" h="64px" rounded="20px" bg="ab.primarySoft" color="ab.primary" display="grid" placeItems="center"><Icon name="phone-01" size={32} /></Box>
          <Text mt="3" fontSize="22px" fontWeight="700">Ota-ona kodini kiriting</Text>
          <Text mt="1" fontSize="15px" color={err ? "ab.error" : "ab.text2"}>
            {err ? "Kod noto'g'ri yoki eskirgan" : "Ota-onang ilovasida: Profil → Ilovalarni bloklash"}
          </Text>
          <MotionBox mt="5" display="flex" gap="2" animate={err ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <Box key={i} w="50px" h="60px" rounded="14px" bg="ab.surface" display="grid" placeItems="center" fontSize="26px" fontWeight="700"
                borderWidth="2px" borderColor={err ? "ab.error" : i === code.length ? "ab.primary" : "transparent"}>{code[i] || ""}</Box>
            ))}
          </MotionBox>
          {family.iosCode && <Text mt="2" fontSize="12.5px" color="ab.text3">Demo: ota-onadagi kod — {family.iosCode.code}</Text>}
          <Box mt="5" w="full" display="grid" gridTemplateColumns="repeat(3, 1fr)" gap="2.5">
            {PAD.map((k, i) => (!k ? <Box key={`b${i}`} /> : (
              <Box as="button" key={k} onClick={() => onKey(k)} h="56px" rounded="16px" bg={k === "del" ? "transparent" : "ab.surface"} fontSize="24px"
                display="grid" placeItems="center" cursor="pointer" _active={{ bg: "ab.surface2" }} aria-label={k === "del" ? "O'chirish" : k}>
                {k === "del" ? <IoBackspaceOutline size={24} /> : k}
              </Box>
            )))}
          </Box>
        </VStack>
      )}

      {/* iOS Screen Time — ilovalarni tanlash oynasi (FamilyActivityPicker) */}
      <Sheet open={picker} onClose={() => setPicker(false)} title="Ilovalarni tanlang">
        <Text fontSize="14px" color="ab.text2" mb="3">Tanlangan ilovalar shu iPhone'da ochilmaydi. Ota-onang ro'yxatni ko'radi.</Text>
        <Group>
          {APPS.slice(0, 9).map((a) => {
            const on = sel.includes(a.id);
            return (
              <Row key={a.id} icon={<Text fontSize="18px">{a.emoji}</Text>} iconBg={a.bg} title={a.name}
                onClick={() => setSel((s) => (on ? s.filter((x) => x !== a.id) : [...s, a.id]))} chevron={false}
                right={<Box w="24px" h="24px" rounded="full" borderWidth="2px" borderColor={on ? "ab.primary" : "ab.stroke2"} bg={on ? "ab.primary" : "transparent"}
                  color="white" display="grid" placeItems="center">{on && <IoCheckmark size={15} />}</Box>} />
            );
          })}
        </Group>
        <Box mt="4"><Button disabled={!sel.length} onClick={confirm}>{sel.length} ta ilovani bloklash</Button></Box>
      </Sheet>
    </Screen>
  );
});
