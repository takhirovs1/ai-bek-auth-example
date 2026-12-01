import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Button from "components/Button";
import Icon from "components/Icon";
import { APP_BAR_H, AppBar, TAB_BAR_H, GlassButton } from "components/Screen";
import appStore from "store/app.store";
import family from "store/family.store";
import { ChildAvatar } from "./Common";
import { PLACES, childInfo } from "./data";

const MotionBox = motion.create(Box);
const SIZE = 900;

// Namunaviy shahar xaritasi (haqiqiy ilovada — Yandex Maps). Ranglar mavzuga moslashadi.
const CityMap = () => (
  <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden style={{ display: "block" }}>
    <rect width={SIZE} height={SIZE} fill="var(--chakra-colors-ab-surface2)" />
    {/* bloklar */}
    {Array.from({ length: 36 }, (_, i) => {
      const x = (i % 6) * 150 + 18;
      const y = Math.floor(i / 6) * 150 + 18;
      return <rect key={i} x={x} y={y} width="114" height="114" rx="10" fill="var(--chakra-colors-ab-bg)" opacity="0.55" />;
    })}
    {/* bog'lar va suv */}
    <rect x="318" y="468" width="114" height="114" rx="12" fill="#17B26A" opacity="0.22" />
    <rect x="618" y="618" width="264" height="114" rx="12" fill="#17B26A" opacity="0.22" />
    <path d="M-20 760 C 160 700, 260 820, 420 780 S 700 700, 920 820" stroke="#4FA3FF" strokeOpacity="0.35" strokeWidth="38" fill="none" />
    {/* ko'chalar */}
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <g key={i}>
        <rect x={i * 150 - 9} y="0" width="18" height={SIZE} fill="var(--chakra-colors-ab-surface)" />
        <rect x="0" y={i * 150 - 9} width={SIZE} height="18" fill="var(--chakra-colors-ab-surface)" />
      </g>
    ))}
    <path d="M0 120 L 900 520" stroke="var(--chakra-colors-ab-surface)" strokeWidth="30" />
    <path d="M0 120 L 900 520" stroke="#FDB022" strokeOpacity="0.5" strokeWidth="4" strokeDasharray="14 12" />
    {[["Amir Temur shoh ko'chasi", 470, 300, 24], ["Yunusobod", 120, 470, 0], ["Bodomzor", 640, 120, 0], ["Minor", 780, 300, 0], ["Ecopark", 650, 680, 0]].map(([t, x, y, r]) => (
      <text key={t} x={x} y={y} fill="var(--chakra-colors-ab-text3)" fontSize="15" fontWeight="600" textAnchor="middle" transform={`rotate(${r} ${x} ${y})`}>{t}</text>
    ))}
    {Object.values(PLACES).map((p) => (
      <text key={p.place} x={p.x + 34} y={p.y - 30} fontSize="22">{p.poi}</text>
    ))}
  </svg>
);

const STATUS = {
  on: ["ab.success", "Joylashuv ulashilmoqda"],
  pending: ["ab.warning", "So'rov yuborildi — bola tasdiqlashi kerak"],
  denied: ["ab.error", "Bola rad etdi"],
  off: ["ab.text3", "Joylashuv ulashilmagan"],
};

// Kuzatuv: bir nechta bolani bir vaqtda xaritada ko'rish. Joylashuv — faqat bola ruxsat bergandan keyin.
const ParentMap = observer(() => {
  const box = useRef(null);
  const [vp, setVp] = useState({ w: 393, h: 600 });
  const [focus, setFocus] = useState(null); // null — hammasi
  const [jitter, setJitter] = useState({});

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(() => setVp({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Jonli harakat (demo): ulashayotgan bolalar biroz siljiydi.
  useEffect(() => {
    const t = setInterval(() => setJitter(Object.fromEntries(Object.keys(PLACES).map((k) => [k, [(Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14]]))), 2600);
    return () => clearInterval(t);
  }, []);

  const visible = family.children.filter((c) => family.location[c.id]?.status === "on" && PLACES[c.id]);
  const panelH = 74 * Math.min(family.children.length, 3) + 24;
  const mapH = vp.h - panelH - TAB_BAR_H;
  const top = 170; // sarlavha va bolalar chiplari ostidan
  const view = (() => {
    const pts = (focus ? visible.filter((c) => c.id === focus) : visible).map((c) => PLACES[c.id]);
    if (!pts.length) return { s: 0.8, x: vp.w / 2 - 450 * 0.8, y: top + (mapH - top) / 2 - 450 * 0.8 };
    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.y);
    const bw = Math.max(...xs) - Math.min(...xs) + 160;
    const bh = Math.max(...ys) - Math.min(...ys) + 120;
    const s = Math.max(0.45, Math.min(focus || pts.length === 1 ? 1.25 : 1.1, vp.w / bw, (mapH - top - 90) / bh));
    const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
    const cy = (Math.max(...ys) + Math.min(...ys)) / 2;
    return { s, x: vp.w / 2 - cx * s, y: top + (mapH - top) / 2 + 40 - cy * s }; // +40: pin yuqoriga cho'zilgan
  })();

  return (
    <Box ref={box} position="absolute" inset="0" overflow="hidden" bg="ab.surface2">
      <MotionBox position="absolute" top="0" left="0" w={`${SIZE}px`} h={`${SIZE}px`} style={{ transformOrigin: "0 0" }}
        animate={{ x: view.x, y: view.y, scale: view.s }} transition={{ type: "spring", damping: 30, stiffness: 160 }}>
        <CityMap />
        {visible.map((c) => {
          const i = childInfo(c.id);
          const p = PLACES[c.id];
          const [jx, jy] = jitter[c.id] || [0, 0];
          const on = focus === c.id;
          return (
            <MotionBox key={c.id} position="absolute" left="0" top="0" animate={{ x: p.x + jx - 30, y: p.y + jy - 74, scale: 1 }} transition={{ duration: 2.4, ease: "easeInOut", scale: { type: "spring", damping: 14 } }}
              initial={{ scale: 0 }} style={{ zIndex: on ? 3 : 2 }}>
              <VStack as="button" onClick={() => setFocus(c.id)} gap="1" cursor="pointer" style={{ transform: `scale(${1 / view.s})`, transformOrigin: "30px 74px" }}>
                <Text px="2.5" py="0.5" rounded="full" bg="ab.primary" color="white" fontSize="12px" fontWeight="700" whiteSpace="nowrap" boxShadow="0 4px 10px rgba(0,0,0,0.2)">{i.name}</Text>
                <Box position="relative">
                  {on && <Box position="absolute" inset="-10px" rounded="full" bg="ab.primary" opacity={0.25} css={{ animation: "pulse-ring 1.6s ease-out infinite" }} />}
                  <Box p="3px" rounded="full" bg="white" boxShadow="0 6px 16px rgba(0,0,0,0.25)"><ChildAvatar info={i} size={48} /></Box>
                </Box>
                <Box w="10px" h="10px" rounded="full" bg="ab.primary" borderWidth="2px" borderColor="white" mt="-1" />
              </VStack>
            </MotionBox>
          );
        })}
      </MotionBox>

      {/* Navigatsiya: sarlavha + hammasini ko'rsatish */}
      <AppBar title="Kuzatuv" glass right={<GlassButton icon="location_tracking" label="Hammasini ko'rsatish" onClick={() => setFocus(null)} />} />
      <Box position="absolute" top={`calc(var(--sat) + ${APP_BAR_H + 8}px)`} left="0" right="0" zIndex={5}>
        <HStack px="4" gap="2" overflowX="auto" className="no-scrollbar">
          {[{ id: null, name: "Hammasi" }, ...family.children.map((c) => ({ id: c.id, name: childInfo(c.id).name }))].map((c) => (
            <Box as="button" key={c.id || "all"} onClick={() => setFocus(c.id)} className={focus === c.id ? undefined : "liquid"} h="36px" px="3.5" rounded="full"
              fontSize="14px" fontWeight="600" whiteSpace="nowrap" cursor="pointer" bg={focus === c.id ? "ab.primary" : undefined} color={focus === c.id ? "white" : "ab.text"}>
              {c.name}
            </Box>
          ))}
        </HStack>
      </Box>

      {/* Bolalar paneli: holat va amal */}
      <Box position="absolute" left="3" right="3" bottom={`calc(var(--sab) + ${TAB_BAR_H + 4}px)`} zIndex={5} rounded="24px" bg="ab.surface" p="2"
        boxShadow="0 -6px 30px rgba(16,24,40,0.16)" maxH={`${panelH + 8}px`} overflowY="auto" className="no-scrollbar">
        {family.children.map((c) => {
          const i = childInfo(c.id);
          const st = family.location[c.id]?.status || "off";
          const p = PLACES[c.id];
          return (
            <HStack key={c.id} role={st === "on" ? "button" : undefined} onClick={st === "on" ? () => setFocus(c.id) : undefined} w="full" minH="70px" px="2" gap="3"
              rounded="16px" textAlign="left" cursor={st === "on" ? "pointer" : "default"} bg={focus === c.id ? "ab.primaryTint" : "transparent"}>
              <Box position="relative">
                <ChildAvatar info={i} size={46} />
                <Box position="absolute" bottom="0" right="0" w="14px" h="14px" rounded="full" bg={STATUS[st][0]} borderWidth="2.5px" borderColor="ab.surface" />
              </Box>
              <Box flex="1" minW="0">
                <Text fontSize="16px" fontWeight="700" truncate>{i.name}</Text>
                <Text fontSize="13px" color={st === "on" ? "ab.text2" : STATUS[st][0]} truncate>{st === "on" && p ? `${p.place} · ${family.location[c.id].at}` : STATUS[st][1]}</Text>
                {st === "on" && p && <Text fontSize="12px" color="ab.text3" truncate>{p.addr}</Text>}
              </Box>
              {st === "on" ? (
                <Box as="button" onClick={(e) => { e.stopPropagation(); appStore.showToast(`${p.place} — yo'nalish xaritada ochildi (demo)`); }} aria-label="Yo'nalish"
                  w="40px" h="40px" rounded="full" bg="ab.primary" color="white" display="grid" placeItems="center" cursor="pointer"><Icon name="sent-icon" size={18} /></Box>
              ) : st === "pending" ? (
                <Box w="40px" h="40px" display="grid" placeItems="center">
                  <Box w="24px" h="24px" rounded="full" borderWidth="3px" borderColor="ab.primarySoft" borderTopColor="ab.primary" css={{ animation: "spin 0.9s linear infinite" }} />
                </Box>
              ) : (
                <Button size="sm" onClick={() => {
                  family.requestLocation(c.id);
                  appStore.showToast(c.id === "me" ? `${i.name}ning telefonida ruxsat oynasi chiqdi` : "So'rov yuborildi");
                }}>{st === "denied" ? "Qayta so'rash" : "So'rash"}</Button>
              )}
            </HStack>
          );
        })}
      </Box>
    </Box>
  );
});

export default ParentMap;
