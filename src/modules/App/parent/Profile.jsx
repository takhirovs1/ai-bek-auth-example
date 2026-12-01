import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { IoCheckmark, IoLockClosed, IoTrashOutline } from "react-icons/io5";
import Button from "components/Button";
import Icon, { Img } from "components/Icon";
import { Group, GroupLabel, Row, Toggle } from "components/List";
import { Badge, Bar } from "components/Progress";
import Screen from "components/Screen";
import Sheet from "components/Sheet";
import appStore from "store/app.store";
import family from "store/family.store";
import learn from "store/learn.store";
import { LETTERS, REGIONS } from "../data/course";
import { PinSheet, QrCode } from "../components/Family";
import { langTitle } from "../screens/Settings";
import { ChildAvatar, ParentAvatar, ProBadge } from "./Common";
import { APPS, childInfo } from "./data";
import { PARENT_NOTIFS } from "./Home";

const back = { onClick: () => learn.pop() };
const fmt = (n) => n.toLocaleString("ru-RU").replace(/,/g, " ");
const THEME = { system: "Tizim", light: "Yorug'", dark: "Qorong'i" };
const ALERTS = [[15, "Har 15 daqiqa"], [30, "Har 30 daqiqa"], [60, "Har 1 soat"], [0, "O'chiq"]];

// Akkauntni almashtirish: bolalar ro'yxati → shu qurilmadagi bolaga o'tish.
export const SwitchSheet = observer(({ open, onClose }) => (
  <Sheet open={open} onClose={onClose} title="Akkauntni almashtirish">
    <Text fontSize="14.5px" color="ab.text2" mb="3">Bitta ilova: farzandingizni tanlang — ilova uning rejimida ochiladi. Ota-onaga qaytish parol bilan.</Text>
    <Group>
      <Row icon={<ParentAvatar size={32} />} iconBg="transparent" title={`${family.parent.first} ${family.parent.last}`} sub="Ota-ona · hozirgi" chevron={false}
        right={<Box color="ab.primary"><IoCheckmark size={22} /></Box>} />
      {family.children.map((c) => {
        const i = childInfo(c.id);
        return (
          <Row key={c.id} icon={<ChildAvatar info={i} size={32} />} iconBg="transparent" title={i.name}
            sub={c.real ? `${i.grade}-sinf · shu qurilmada` : `${i.grade}-sinf · o'z telefonida`}
            onClick={() => {
              if (!c.real) { appStore.showToast(`${i.name} o'z telefonida kirgan — u yerda ochiladi`); return; }
              onClose();
              family.setRole("child");
            }} />
        );
      })}
    </Group>
  </Sheet>
));

// Profil (ota-ona): bola profili bilan bir xil UI kit — ma'lumotlar, oila, xavfsizlik, sozlamalar, yordam.
export const ParentProfile = observer(() => {
  const [sw, setSw] = useState(false);
  const [alert, setAlert] = useState(false);
  const pros = family.children.filter((c) => childInfo(c.id).pro).length;
  return (
    <Screen title="Profil" large={false}>
      <HStack mx="4" mt="2" p="4" gap="4" rounded="24px" bg="ab.surface">
        <ParentAvatar size={72} />
        <Box flex="1" minW="0">
          <Text fontSize="22px" fontWeight="700" truncate>{family.parent.first} {family.parent.last}</Text>
          <Text fontSize="15px" color="ab.text2">{family.parent.phone}</Text>
          <Badge mt="1.5" tone="success">Oila administratori</Badge>
        </Box>
      </HStack>

      {/* Farzandlar obunasi — ota-ona sotib oladi, bolalarda Pro bo'ladi */}
      <HStack as="button" onClick={() => learn.push("psub")} mx="4" mt="3" w="calc(100% - 32px)" p="4" gap="3.5" rounded="22px" textAlign="left" cursor="pointer" color="white"
        bg="ab.primary" bgImage="linear-gradient(135deg, #6F8DFF 0%, #4065F4 60%, #2F51DB 100%)" _active={{ transform: "scale(0.98)" }} transition="transform 120ms">
        <Box w="44px" h="44px" minW="44px" rounded="14px" className="liquid" display="grid" placeItems="center"><Icon name="star" size={22} color="white" /></Box>
        <Box flex="1">
          <Text fontSize="17px" fontWeight="700">Farzandlar obunasi</Text>
          <Text fontSize="13.5px" opacity={0.9}>{pros ? `${pros} ta farzandda Pro faol` : "Bolalaringizga Pro sotib oling"}</Text>
        </Box>
        <Icon name="chevron-right" size={18} color="white" />
      </HStack>

      <GroupLabel>Ma'lumotlar</GroupLabel>
      <Group mx="4">
        <Row icon="user-01" iconBg="ab.primary" title="Mening ma'lumotlarim" onClick={() => learn.push("pmydata")} />
      </Group>

      <GroupLabel>Oila va nazorat</GroupLabel>
      <Group mx="4">
        <Row icon="users-01" iconBg="ab.purple" title="Mening farzandlarim" value={`${family.children.length} ta`} onClick={() => learn.push("children")} />
        <Row icon="phone-01" iconBg="ab.warning" title="Ilovalarni bloklash" onClick={() => learn.push("apps", { id: family.childId })} />
        <Row icon="location" iconBg="ab.success" title="Joylashuv ogohlantirishi" value={ALERTS.find((a) => a[0] === family.alertEvery)?.[1]} onClick={() => setAlert(true)} />
      </Group>

      <GroupLabel>Hisob va xavfsizlik</GroupLabel>
      <Group mx="4">
        <Row icon="person2" iconBg="ab.primary" title="Akkauntni almashtirish" sub="Farzand rejimiga o'tish" onClick={() => setSw(true)} />
        <Row icon={<IoLockClosed size={16} />} iconBg="ab.text3" title="Parol" value={family.pinOn ? "Yoqilgan" : "O'chiq"} onClick={() => learn.push("ppassword")} />
      </Group>

      <Group mx="4" mt="6">
        <Row icon="settings-gear" iconBg="ab.text3" title="Sozlamalar" value={`${langTitle(appStore.language)} · ${THEME[appStore.theme]}`} onClick={() => learn.push("settings")} />
      </Group>

      <GroupLabel>Yordam</GroupLabel>
      <Group mx="4">
        <Row icon="info" iconBg="ab.primary" title="Ilova haqida" value="2.0.0" onClick={() => learn.push("about")} />
        <Row icon="message-question" iconBg="ab.success" title="Ko'p so'raladigan savollar" onClick={() => learn.push("faq")} />
      </Group>

      <Group mx="4" mt="6">
        <Row icon="log-out-03" iconBg="ab.error" title="Chiqish" chevron={false} danger onClick={() => family.setRole("child")} />
      </Group>

      <SwitchSheet open={sw} onClose={() => setSw(false)} />
      <Sheet open={alert} onClose={() => setAlert(false)} title="Joylashuv ogohlantirishi">
        <Text fontSize="14.5px" color="ab.text2" mb="3">Bola uydan yoki maktabdan chiqsa va belgilangan vaqtda joylashuv yangilanmasa — sizga bildirishnoma keladi.</Text>
        <Group>
          {ALERTS.map(([m, l]) => (
            <Row key={m} title={l} chevron={false} onClick={() => { family.setAlert(m); setAlert(false); }}
              right={family.alertEvery === m ? <Box color="ab.primary"><IoCheckmark size={22} /></Box> : null} />
          ))}
        </Group>
      </Sheet>
    </Screen>
  );
});

// ---------- Mening farzandlarim ----------
export const ChildrenScreen = observer(() => {
  const [qr, setQr] = useState(null);
  return (
    <Screen title="Mening farzandlarim" large={false} back={back}>
      <HStack mx="5" mt="3" mb="2" justify="space-between">
        <Text fontSize="20px" fontWeight="700">Ota-onalar</Text>
        <Button size="sm" variant="secondary" onClick={() => setQr({ name: "Ikkinchi ota-ona", code: "AB-PARENT-2" })}>+ Qo'shish</Button>
      </HStack>
      <Group mx="4">
        {family.parents.map((p) => <Row key={p.id} icon={<ParentAvatar size={32} />} iconBg="transparent" title={p.name} sub={p.role} />)}
      </Group>

      <HStack mx="5" mt="6" mb="2" justify="space-between">
        <Text fontSize="20px" fontWeight="700">Bolalar</Text>
        <Button size="sm" variant="secondary" onClick={() => learn.push("childedit", {})}>+ Qo'shish</Button>
      </HStack>
      <VStack mx="4" gap="2.5" align="stretch">
        {family.children.map((c) => {
          const i = childInfo(c.id);
          return (
            <Box key={c.id} p="3.5" rounded="22px" bg="ab.surface">
              <HStack gap="3">
                <ChildAvatar info={i} size={48} />
                <Box flex="1" minW="0">
                  <HStack gap="2"><Text fontSize="17px" fontWeight="700" truncate>{i.name}</Text><ProBadge info={i} /></HStack>
                  <Text fontSize="13.5px" color="ab.text2">{i.grade}-«{i.letter}» sinf · {i.school} · {i.os === "ios" ? "iPhone" : "Android"}</Text>
                </Box>
                <Box as="button" onClick={() => learn.push("childedit", { id: c.id })} aria-label="Tahrirlash" w="40px" h="40px" rounded="full" display="grid" placeItems="center"
                  color="ab.text2" cursor="pointer" _active={{ bg: "ab.surface2" }}><Icon name="pencil-outline" size={20} /></Box>
                {!c.real && (
                  <Box as="button" onClick={() => { family.removeChild(c.id); appStore.showToast(`${i.name} ro'yxatdan olib tashlandi`); }} aria-label="O'chirish"
                    w="40px" h="40px" rounded="full" display="grid" placeItems="center" color="ab.error" cursor="pointer" _active={{ bg: "ab.surface2" }}><IoTrashOutline size={20} /></Box>
                )}
              </HStack>
              <Button mt="3" size="md" w="full" onClick={() => setQr({ name: i.name, code: `AB-${c.id.toUpperCase()}-48` })}><Icon name="qr_code" size={18} /> O'quvchi QR</Button>
            </Box>
          );
        })}
      </VStack>

      <Sheet open={!!qr} onClose={() => setQr(null)} title={qr?.name || ""}>
        <VStack gap="3" pb="2" textAlign="center">
          <Text fontSize="15px" color="ab.text2">Bolaning telefonida AI-BEK → Profil → Ota-ona → «QR skanerlash». Ilovalar avtomatik bog'lanadi.</Text>
          {qr && <QrCode value={qr.code} size={200} />}
          <Text fontSize="18px" fontWeight="800" letterSpacing="2px">{qr?.code}</Text>
          <Button onClick={() => { setQr(null); appStore.showToast("Havola ulashildi (demo)"); }}>Havolani ulashish</Button>
        </VStack>
      </Sheet>
    </Screen>
  );
});

// ---------- Bolani tahrirlash / qo'shish ----------
const Field = ({ label, children }) => (
  <Box mx="4" mt="3.5">
    <Text mb="1.5" ml="1" fontSize="14px" color="ab.text2">{label}<Text as="span" color="ab.error">*</Text></Text>
    {children}
  </Box>
);
const inputCss = { h: "52px", w: "full", px: "4", rounded: "14px", bg: "ab.surface", border: "0", outline: "0", color: "ab.text", fontSize: "17px" };

export const ChildEditScreen = observer(({ params }) => {
  const editing = !!params.id;
  const i = editing ? childInfo(params.id) : null;
  const [name, setName] = useState(i?.name || "");
  const [region, setRegion] = useState(REGIONS[0].name);
  const [district, setDistrict] = useState(REGIONS[0].districts[0].name);
  const [school, setSchool] = useState(i?.school || REGIONS[0].districts[0].schools[0]);
  const [grade, setGrade] = useState(i?.grade || 5);
  const [letter, setLetter] = useState(i?.letter || "A");
  const [gender, setGender] = useState(i?.gender || "boy");
  const r = REGIONS.find((x) => x.name === region) || REGIONS[0];
  const d = r.districts.find((x) => x.name === district) || r.districts[0];
  useEffect(() => { if (!d.schools.includes(school)) setSchool(d.schools[0]); }, [d]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = () => {
    const avatar = gender === "girl" ? { avatar: "child_girl_avatar.png", avatarBg: "ab.avatarGirl" } : { avatar: "child_boy_avatar.png", avatarBg: "ab.avatarBoy" };
    family.saveChild(params.id, { name: name.trim(), grade: Number(grade), letter, school, gender, ...avatar });
    learn.pop();
    appStore.showToast(editing ? "Saqlandi" : `${name.trim()} qo'shildi — endi QR orqali bog'lang`);
  };

  return (
    <Screen title={editing ? "Bolani tahrirlash" : "Bola qo'shish"} large={false} back={back}
      footer={<Button disabled={!name.trim()} onClick={save}>Saqlash</Button>}>
      <VStack mt="2"><Img src={gender === "girl" ? "child_girl_avatar.png" : "child_boy_avatar.png"} size={88} rounded="full" bg={gender === "girl" ? "ab.avatarGirl" : "ab.avatarBoy"} /></VStack>
      <Field label="Bolaning F.I.SH"><Box as="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ism Familiya" {...inputCss} /></Field>
      <Field label="Hudud">
        <Box as="select" value={region} onChange={(e) => { setRegion(e.target.value); setDistrict(REGIONS.find((x) => x.name === e.target.value).districts[0].name); }} {...inputCss}>
          {REGIONS.map((x) => <option key={x.name}>{x.name}</option>)}
        </Box>
      </Field>
      <Field label="Tuman / shahar">
        <Box as="select" value={d.name} onChange={(e) => setDistrict(e.target.value)} {...inputCss}>{r.districts.map((x) => <option key={x.name}>{x.name}</option>)}</Box>
      </Field>
      <Field label="Maktab">
        <Box as="select" value={school} onChange={(e) => setSchool(e.target.value)} {...inputCss}>{d.schools.map((x) => <option key={x}>{x}</option>)}</Box>
      </Field>
      <HStack mx="4" mt="3.5" gap="3">
        <Box flex="1">
          <Text mb="1.5" ml="1" fontSize="14px" color="ab.text2">Sinf<Text as="span" color="ab.error">*</Text></Text>
          <Box as="select" value={grade} onChange={(e) => setGrade(e.target.value)} {...inputCss}>{Array.from({ length: 11 }, (_, k) => <option key={k} value={k + 1}>{k + 1}</option>)}</Box>
        </Box>
        <Box flex="1">
          <Text mb="1.5" ml="1" fontSize="14px" color="ab.text2">Guruh<Text as="span" color="ab.error">*</Text></Text>
          <Box as="select" value={letter} onChange={(e) => setLetter(e.target.value)} {...inputCss}>{LETTERS.map((x) => <option key={x}>{x}</option>)}</Box>
        </Box>
      </HStack>
      <Field label="Bolaning jinsi">
        <HStack gap="3">
          {[["boy", "O'g'il bola"], ["girl", "Qiz bola"]].map(([id, l]) => (
            <HStack as="button" key={id} onClick={() => setGender(id)} flex="1" h="52px" px="4" gap="2.5" rounded="14px" bg="ab.surface" cursor="pointer"
              borderWidth="2px" borderColor={gender === id ? "ab.primary" : "transparent"}>
              <Box w="20px" h="20px" rounded="full" borderWidth="2px" borderColor="ab.primary" display="grid" placeItems="center">
                {gender === id && <Box w="10px" h="10px" rounded="full" bg="ab.primary" />}
              </Box>
              <Text fontSize="16px">{l}</Text>
            </HStack>
          ))}
        </HStack>
      </Field>
    </Screen>
  );
});

// ---------- Ilovalarni bloklash ----------
// Android — ota-ona masofadan bloklaydi. iOS — Apple ruxsat bermaydi: kod bilan bola iPhone'ida bir marta sozlanadi.
const IosFlow = observer(({ info }) => {
  const [now, setNow] = useState(Date.now());
  const linked = family.iosLinked[info.id];
  useEffect(() => {
    if (linked) return undefined;
    if (!family.iosCode || family.iosCode.until < Date.now()) family.newIosCode();
    const t = setInterval(() => {
      setNow(Date.now());
      if (!family.iosCode || family.iosCode.until < Date.now()) family.newIosCode();
    }, 1000);
    return () => clearInterval(t);
  }, [linked]);

  if (linked) {
    return (
      <>
        <HStack mx="4" mt="3" p="4" gap="3" rounded="20px" bg="ab.successSoft">
          <Box color="ab.success"><IoCheckmark size={24} /></Box>
          <Text flex="1" fontSize="14.5px" color="ab.successText">{info.name}ning iPhone'ida {linked.length} ta ilova Screen Time orqali bloklangan.</Text>
        </HStack>
        <GroupLabel>Bloklangan ilovalar</GroupLabel>
        <Group mx="4">
          {linked.map((id) => {
            const a = APPS.find((x) => x.id === id);
            return <Row key={id} icon={<Text fontSize="18px">{a.emoji}</Text>} iconBg={a.bg} title={a.name} sub="iPhone'da bloklangan" right={<IoLockClosed />} />;
          })}
        </Group>
        <Box mx="4" mt="4"><Button variant="secondary" onClick={() => family.resetIos(info.id)}>Ro'yxatni o'zgartirish — yangi kod</Button></Box>
      </>
    );
  }

  const left = Math.max(0, Math.round(((family.iosCode?.until || now) - now) / 1000));
  return (
    <Box mx="4" mt="3" p="4" rounded="22px" bg="ab.surface">
      <HStack gap="3">
        <Box w="40px" h="40px" minW="40px" rounded="12px" bg="ab.primarySoft" color="ab.primary" display="grid" placeItems="center"><Icon name="phone-01" size={22} /></Box>
        <Text fontSize="16px" fontWeight="700" lineHeight="1.3">iPhone'da ilovalar telefonning o'zida bloklanadi</Text>
      </HStack>
      <Text mt="3" fontSize="14px" color="ab.text2">Apple ilovalarni masofadan bloklashga ruxsat bermaydi. Bolaning iPhone'ida bir marta sozlang:</Text>
      <VStack mt="3" align="stretch" gap="2.5">
        {["Bolaning iPhone'ida AI-BEK'ni oching", "Profil → Ota-ona → Ilovalar nazorati", "Quyidagi kodni kiriting va ilovalarni tanlang"].map((t, k) => (
          <HStack key={t} gap="3">
            <Box w="26px" h="26px" minW="26px" rounded="full" bg="ab.surface2" fontSize="13px" fontWeight="700" display="grid" placeItems="center">{k + 1}</Box>
            <Text fontSize="14.5px">{t}</Text>
          </HStack>
        ))}
      </VStack>
      <VStack mt="4" p="4" gap="1" rounded="18px" bg="ab.primaryTint">
        <Text fontSize="13px" fontWeight="600" color="ab.primary">Kirish kodi</Text>
        <Text fontSize="34px" fontWeight="800" letterSpacing="8px">{family.iosCode?.code}</Text>
        <Text fontSize="12.5px" color="ab.text2">0:{String(left).padStart(2, "0")} dan keyin yangi kod chiqadi</Text>
        <Bar mt="2" w="full" h={5} value={left / 60} track="ab.surface2" />
      </VStack>
    </Box>
  );
});

export const AppsScreen = observer(({ params }) => {
  const [id, setId] = useState(params.id || family.childId);
  const [q, setQ] = useState("");
  const [seg, setSeg] = useState("all");
  const info = childInfo(id);
  const blocked = family.blocked[id] || [];
  const apps = APPS.filter((a) => a.name.toLowerCase().includes(q.trim().toLowerCase()));
  const list = apps.filter((a) => (seg === "all" ? true : seg === "blocked" ? blocked.includes(a.id) : !blocked.includes(a.id)));
  return (
    <Screen title="Ilovalarni bloklash" large={false} back={back}>
      <HStack px="4" mt="2" gap="2.5" overflowX="auto" className="no-scrollbar">
        {family.children.map((c) => {
          const i = childInfo(c.id);
          const on = c.id === id;
          return (
            <HStack as="button" key={c.id} onClick={() => setId(c.id)} minW="150px" p="3" gap="2.5" rounded="18px" textAlign="left" cursor="pointer"
              bg={on ? "ab.primaryTint" : "ab.surface"} borderWidth="2px" borderColor={on ? "ab.primary" : "transparent"}>
              <ChildAvatar info={i} size={36} />
              <Box minW="0">
                <Text fontSize="15px" fontWeight="700" truncate>{i.name}</Text>
                <Text fontSize="12px" color="ab.text2">{i.os === "ios" ? "iPhone" : "Android"} · {i.grade}-sinf</Text>
              </Box>
            </HStack>
          );
        })}
      </HStack>

      {info.os === "ios" ? <IosFlow key={id} info={info} /> : (
        <>
          <HStack mx="4" mt="3" h="44px" px="3" gap="2" rounded="12px" bg="ab.surface" color="ab.text3">
            <Icon name="search-outline" size={18} />
            <Box as="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ilova nomini qidiring" flex="1" bg="transparent" border="0" outline="0" color="ab.text" fontSize="17px" />
          </HStack>
          <HStack mx="4" mt="3" p="1" rounded="16px" bg="ab.surface" gap="1">
            {[["all", "Barchasi", apps.length, "ab.text"], ["blocked", "Bloklangan", apps.filter((a) => blocked.includes(a.id)).length, "ab.error"], ["allowed", "Ruxsat berilgan", apps.filter((a) => !blocked.includes(a.id)).length, "ab.success"]].map(([k, l, n, c]) => (
              <Box as="button" key={k} onClick={() => setSeg(k)} flex="1" py="2" rounded="12px" cursor="pointer" bg={seg === k ? "ab.primary" : "transparent"} color={seg === k ? "white" : c}>
                <Text fontSize="18px" fontWeight="800" lineHeight="1.2">{n}</Text>
                <Text fontSize="11.5px" fontWeight="600" color={seg === k ? "white" : "ab.text2"}>{l}</Text>
              </Box>
            ))}
          </HStack>
          <Text mx="5" mt="4" mb="2" fontSize="13px" color="ab.text2">{list.length} ta ilova · ko'p ishlatilgan bo'yicha</Text>
          <Group mx="4">
            {[...list].sort((a, b) => b.mins - a.mins).map((a) => {
              const off = blocked.includes(a.id);
              return (
                <Row key={a.id} icon={<Text fontSize="18px">{a.emoji}</Text>} iconBg={a.bg} title={a.name}
                  sub={`${off ? "Bloklangan" : "Ruxsat berilgan"} · ${a.mins ? `bugun ${a.mins} daq` : "bugun ishlatilmagan"}`}
                  right={<Toggle on={off} onChange={() => family.toggleApp(id, a.id)} label={`${a.name}ni bloklash`} />} />
              );
            })}
          </Group>
          <Text mx="5" mt="3" fontSize="12.5px" color="ab.text3">Yoqilgan ilova bolaning telefonida darhol bloklanadi. AI-BEK hech qachon bloklanmaydi.</Text>
        </>
      )}
    </Screen>
  );
});

// ---------- Parol ----------
export const ParentPasswordScreen = observer(() => {
  const [sheet, setSheet] = useState(false);
  return (
    <Screen title="Parol" large={false} back={back}>
      <VStack mx="4" mt="2" p="5" gap="2" rounded="24px" bg="ab.surface" textAlign="center">
        <Box w="56px" h="56px" rounded="full" bg="ab.primarySoft" color="ab.primary" display="grid" placeItems="center"><IoLockClosed size={26} /></Box>
        <Text fontSize="19px" fontWeight="700">Ota-ona paroli</Text>
        <Text fontSize="14.5px" color="ab.text2">Bola o'z profilidan ota-ona rejimiga o'tmoqchi bo'lsa, shu 4 xonali parol so'raladi.</Text>
      </VStack>
      <Group mx="4" mt="4">
        <Row title="Parol bilan himoyalash" right={<Toggle on={family.pinOn} onChange={(v) => family.setPinOn(v)} label="Parol" />} />
        <Row title="Parolni o'zgartirish" value="••••" onClick={() => setSheet(true)} />
      </Group>
      <PinSheet open={sheet} check={false} title="Yangi parol" sub="4 xonali yangi parolni kiriting" onClose={() => setSheet(false)}
        onDone={(p) => { family.setPin(p); setSheet(false); appStore.showToast("Parol o'zgartirildi"); }} />
    </Screen>
  );
});

// ---------- Mening ma'lumotlarim ----------
export const ParentDataScreen = observer(() => {
  const [first, setFirst] = useState(family.parent.first);
  const [last, setLast] = useState(family.parent.last);
  return (
    <Screen title="Mening ma'lumotlarim" large={false} back={back}
      footer={<Button onClick={() => { Object.assign(family.parent, { first, last }); learn.pop(); appStore.showToast("Saqlandi"); }}>Saqlash</Button>}>
      <VStack mt="2" gap="1"><ParentAvatar size={88} /><Text mt="2" fontSize="20px" fontWeight="700">{first} {last}</Text><Text color="ab.text2">{family.parent.phone}</Text></VStack>
      <Field label="Ism"><Box as="input" value={first} onChange={(e) => setFirst(e.target.value)} {...inputCss} /></Field>
      <Field label="Familiya"><Box as="input" value={last} onChange={(e) => setLast(e.target.value)} {...inputCss} /></Field>
      <Field label="Telefon raqami"><Box {...inputCss} display="flex" alignItems="center" color="ab.text2">🇺🇿 {family.parent.phone}</Box></Field>
      <Group mx="4" mt="5">
        <Row icon="trash-01" iconBg="ab.error" title="Akkauntni o'chirish" danger onClick={() => appStore.showToast("Demo: akkaunt o'chirilmaydi")} />
      </Group>
    </Screen>
  );
});

// ---------- Bildirishnomalar ----------
export const ParentNotifsScreen = observer(() => (
  <Screen title="Bildirishnomalar" large={false} back={back}>
    <Group mx="4" mt="2">
      {PARENT_NOTIFS.map((n) => {
        const unread = !family.notifsRead.includes(n.id);
        return (
          <HStack as="button" key={n.id} onClick={() => family.readNotif(n.id)} w="full" px="4" py="3" gap="3" textAlign="left" align="flex-start" cursor="pointer">
            <Box w="36px" h="36px" minW="36px" rounded="10px" bg="ab.primarySoft" color="ab.primary" display="grid" placeItems="center"><Icon name={n.icon} size={19} /></Box>
            <Box flex="1" minW="0">
              <HStack justify="space-between"><Text fontSize="16px" fontWeight={unread ? "700" : "500"}>{n.title}</Text><Text fontSize="12px" color="ab.text3">{n.when}</Text></HStack>
              <Text fontSize="14px" color="ab.text2">{n.text}</Text>
            </Box>
            {unread && <Box mt="2" w="9px" h="9px" minW="9px" rounded="full" bg="ab.primary" />}
          </HStack>
        );
      })}
    </Group>
  </Screen>
));

// ---------- Farzandlar obunasi (ota-ona sotib oladi → bolalarda Pro) ----------
const TARIFFS = [
  { kids: 1, price: 100000, icon: "👤" },
  { kids: 2, price: 170000, icon: "👥" },
  { kids: 3, price: 200000, icon: "👨‍👩‍👧", tag: "Oilaviy tarif" },
];
const PERIODS = [{ months: 1, off: 0 }, { months: 6, off: 30 }, { months: 12, off: 50 }];

export const ParentSubScreen = observer(() => {
  const [t, setT] = useState(TARIFFS[0]);
  const [p, setP] = useState(PERIODS[1]);
  const [pick, setPick] = useState(false);
  const [sel, setSel] = useState([]);
  const perMonth = Math.round(t.price * (1 - p.off / 100));
  const total = perMonth * p.months;
  const pros = family.children.filter((c) => childInfo(c.id).pro);
  const toggle = (id) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length < t.kids ? [...s, id] : [...s.slice(1), id]));
  const pay = () => {
    setPick(false);
    learn.push("payment", { months: p.months, off: p.off, total, perMonth, base: t.price, family: sel, names: sel.map((id) => childInfo(id).name).join(", ") });
  };
  return (
    <Screen title="Obuna" large={false} back={back} footer={<Button onClick={() => { setSel(sel.length ? sel : [family.childId]); setPick(true); }}>Bolalarni tanlash · {fmt(total)} so'm</Button>}>
      <Box mx="4" mt="2" p="5" rounded="26px" color="white" position="relative" overflow="hidden" bg="ab.primary" bgImage="linear-gradient(135deg, #6F8DFF 0%, #4065F4 55%, #2F51DB 100%)">
        <Box position="absolute" w="220px" h="220px" rounded="full" right="-70px" top="-90px" bg="whiteAlpha.200" />
        <img src="/aibek/icons/logo.svg" alt="AI-BEK" style={{ height: 22, filter: "brightness(0) invert(1)" }} />
        <HStack mt="3" justify="space-between"><Text fontSize="22px" fontWeight="700">Farzandlar obunasi</Text><Text fontSize="14px" opacity={0.9}>{pros.length} bola</Text></HStack>
        <VStack mt="2" align="stretch" gap="2">
          {(pros.length ? pros : []).map((c) => {
            const i = childInfo(c.id);
            return (
              <HStack key={c.id} gap="3">
                <ChildAvatar info={i} size={40} />
                <Box flex="1"><Text fontSize="16px" fontWeight="600">{i.name}</Text><Text fontSize="13px" opacity={0.9}>{i.grade}-sinf · {i.pro} gacha</Text></Box>
                <Box px="3" py="1" rounded="full" bg="white" color="ab.successText" fontSize="13px" fontWeight="700">Pullik</Box>
              </HStack>
            );
          })}
          {!pros.length && <Text fontSize="14.5px" opacity={0.9}>Hozircha Pro yo'q. Tarif tanlang — bolalaringiz telefonida darhol Pro ochiladi.</Text>}
        </VStack>
      </Box>

      <GroupLabel>Tarifni tanlang</GroupLabel>
      <Box mx="4" display="grid" gridTemplateColumns="repeat(3, 1fr)" gap="2.5">
        {TARIFFS.map((x) => {
          const on = x.kids === t.kids;
          return (
            <VStack as="button" key={x.kids} onClick={() => { setT(x); setSel((s) => s.slice(0, x.kids)); }} py="3.5" px="1" gap="1" rounded="20px" bg="ab.surface" cursor="pointer" position="relative"
              borderWidth="2px" borderColor={on ? "ab.primary" : "transparent"}>
              {on && <Box position="absolute" top="6px" right="6px" w="20px" h="20px" rounded="full" bg="ab.primary" color="white" display="grid" placeItems="center"><IoCheckmark size={13} /></Box>}
              <Text fontSize="28px" lineHeight="1.2">{x.icon}</Text>
              <Text fontSize="15px" fontWeight="600">{x.kids} bola</Text>
              <Text fontSize="17px" fontWeight="800">{fmt(x.price)}</Text>
              <Text fontSize="12px" color="ab.text2">so'm / oy</Text>
              {x.tag && <Badge tone="warning" h="22px" fontSize="11px">{x.tag}</Badge>}
            </VStack>
          );
        })}
      </Box>

      <GroupLabel>Obuna muddati</GroupLabel>
      <HStack mx="4" p="1" rounded="16px" bg="ab.surface" gap="1">
        {PERIODS.map((x) => {
          const on = x.months === p.months;
          return (
            <Box as="button" key={x.months} onClick={() => setP(x)} flex="1" h="56px" rounded="13px" cursor="pointer" bg={on ? "ab.primary" : "transparent"} color={on ? "white" : "ab.text"}>
              <Text fontSize="17px" fontWeight="700">{x.months} oy</Text>
              {x.off > 0 && <Text fontSize="12px" fontWeight="700" color={on ? "white" : "ab.success"}>−{x.off}%</Text>}
            </Box>
          );
        })}
      </HStack>

      <Box mx="4" mt="3" p="4" rounded="20px" bg="ab.surface">
        <Text fontSize="15px" color="ab.text2">Sizning tanlovingiz · {t.kids} bola · {p.months} oy</Text>
        {p.off > 0 && <Badge tone="success" mt="2">Tejash {fmt((t.price - perMonth) * p.months)} so'm</Badge>}
        <HStack mt="2" align="baseline" gap="2">
          <Text fontSize="30px" fontWeight="800" color="ab.primary">{fmt(total)} so'm</Text>
          {p.off > 0 && <Text fontSize="15px" color="ab.text3" textDecoration="line-through">{fmt(t.price * p.months)}</Text>}
        </HStack>
        <Text fontSize="14px" color="ab.text2">{fmt(perMonth)} so'm / oy</Text>
      </Box>
      <Text mx="5" mt="3" fontSize="12.5px" color="ab.text3">Narxlar namuna. Haqiqiy tariflar ilova serveridan keladi.</Text>

      <Sheet open={pick} onClose={() => setPick(false)} title="Bolalar">
        <HStack justify="space-between" mb="3">
          <Text fontSize="15px" color="ab.text2">Maksimal {t.kids} ta bola</Text>
          <Text fontSize="15px" fontWeight="700" color="ab.primary">{sel.length} / {t.kids}</Text>
        </HStack>
        <VStack align="stretch" gap="2">
          {family.children.map((c) => {
            const i = childInfo(c.id);
            const on = sel.includes(c.id);
            return (
              <HStack as="button" key={c.id} onClick={() => toggle(c.id)} p="3" gap="3" rounded="18px" bg="ab.surface" textAlign="left" cursor="pointer"
                borderWidth="2px" borderColor={on ? "ab.primary" : "transparent"}>
                <ChildAvatar info={i} size={44} />
                <Box flex="1"><HStack gap="1.5"><Text fontSize="16px" fontWeight="700">{i.name}</Text>{i.pro && <Text>👑</Text>}</HStack><Text fontSize="13px" color="ab.text2">{i.grade}-sinf · {i.school}</Text></Box>
                <Box w="26px" h="26px" rounded="full" borderWidth="2px" borderColor={on ? "ab.primary" : "ab.stroke2"} bg={on ? "ab.primary" : "transparent"} color="white" display="grid" placeItems="center">
                  {on && <IoCheckmark size={16} />}
                </Box>
              </HStack>
            );
          })}
        </VStack>
        <Button mt="4" disabled={!sel.length} onClick={pay}>To'lov usulini tanlang</Button>
      </Sheet>
    </Screen>
  );
});
