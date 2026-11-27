import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useState } from "react";
import { IoCheckmark, IoCheckmarkCircle, IoChevronForward, IoCopyOutline, IoPaperPlane, IoTime } from "react-icons/io5";
import AppButton from "components/Buttons/AppButton";
import { PermIcon } from "components/Mascot";
import appStore from "store/app.store";
import { opensSettings } from "../data/perms";

const IMG = "/aibek/images";

const CardShell = ({ children, ...p }) => (
  <Box bg="app.bubble" rounded="20px" p="4" boxShadow="0 1px 2px rgba(16,24,40,0.05)" borderWidth="1px" borderColor="app.stroke" {...p}>
    {children}
  </Box>
);

// ---------- Rasmli karta (maskot + matn) ----------
export const ImageCard = ({ m }) => (
  <CardShell p="0" overflow="hidden">
    <Box bg="app.primary" h="150px" display="grid" placeItems="center" position="relative" overflow="hidden">
      <Box position="absolute" w="220px" h="220px" rounded="full" bg="whiteAlpha.200" top="-60px" right="-40px" />
      <Box as="img" src={m.src} alt="" h="140px" objectFit="contain" position="relative" css={{ animation: "float-y 4s var(--ease-steady) infinite" }} />
    </Box>
    <Box p="4">
      <Text fontWeight="700" fontSize="17px">{m.title}</Text>
      {m.text && <Text mt="1" fontSize="14px" color="app.hint">{m.text}</Text>}
    </Box>
  </CardShell>
);

// ---------- Ruxsat kartasi ----------
const STATUS = {
  pending: { label: "Kutilmoqda", color: "app.hint", bg: "app.scaffold" },
  open: { label: "So'ralmoqda…", color: "app.primary", bg: "app.primarySoft" },
  granted: { label: "Ruxsat berilgan", color: "app.ok", bg: "app.okSoft" },
  denied: { label: "Berilmadi", color: "app.danger", bg: "rgba(240,68,56,0.1)" },
  skipped: { label: "Keyinroq", color: "app.hint", bg: "app.scaffold" },
};

export const PermCard = observer(({ m }) => {
  const { perm } = m;
  const st = STATUS[m.status] || STATUS.pending;
  const steps = m.retrying && perm.retrySteps ? perm.retrySteps : perm.steps;
  // Sozlamalarga olib boradigan ruxsatlarda qadamlar oldindan ochiq — Sozlamalar ichida AI-Bek ko'rinmaydi.
  const [open, setOpen] = useState(() => opensSettings(perm));
  const isOpen = open || !!m.retrying;
  const granted = m.status === "granted";
  return (
    <CardShell borderColor={m.status === "pending" || m.status === "open" ? "app.primary" : "app.stroke"}
      css={{ animation: m.status === "pending" ? "glow-pulse 2.2s var(--ease-steady) infinite" : "none" }}>
      <HStack gap="3" align="flex-start">
        <Box w="44px" h="44px" minW="44px" rounded="14px" display="grid" placeItems="center"
          bg={granted ? "app.okSoft" : "app.primarySoft"} color={granted ? "app.ok" : "app.primary"}>
          {granted ? <IoCheckmark size={24} /> : <PermIcon name={perm.icon} size={22} />}
        </Box>
        <Box flex="1" minW="0">
          <HStack justify="space-between" gap="2" align="flex-start">
            <Text fontWeight="700" fontSize="15px" lineHeight="1.3">{perm.title}</Text>
            {m.total > 1 && <Text fontSize="12px" fontWeight="600" color="app.hint" whiteSpace="nowrap">{m.index}/{m.total}</Text>}
          </HStack>
          <Text mt="1" fontSize="13.5px" color="app.hint" lineHeight="1.45">{perm.why}</Text>
          <Box display="inline-flex" mt="2" px="2.5" py="1" rounded="full" bg={st.bg} color={st.color} fontSize="12px" fontWeight="600" alignItems="center" gap="1">
            {granted && <IoCheckmarkCircle size={14} />} {st.label}
          </Box>
        </Box>
      </HStack>

      {perm.disclosure && !granted && (
        <Box mt="3" p="3" rounded="14px" bg="app.scaffold">
          <Text fontSize="12px" fontWeight="700" color="app.hint" textTransform="uppercase" letterSpacing="0.4px" mb="1.5">Ochiq ma'lumot</Text>
          <VStack align="stretch" gap="1.5">
            {perm.disclosure.map((d) => (
              <HStack key={d} align="flex-start" gap="2" fontSize="13px" lineHeight="1.4">
                <Box mt="6px" w="5px" h="5px" minW="5px" rounded="full" bg="app.primary" />
                <Text>{d}</Text>
              </HStack>
            ))}
          </VStack>
        </Box>
      )}

      {steps && !granted && (
        <Box mt="3">
          <HStack as="button" onClick={() => setOpen((v) => !v)} gap="1" color="app.primary" fontSize="13.5px" fontWeight="600" cursor="pointer">
            {m.retrying ? "Sozlamalarda nima qilish kerak" : "Qanday qilinadi?"} <Box as="span" transform={isOpen ? "rotate(90deg)" : "none"} transition="transform 160ms"><IoChevronForward /></Box>
          </HStack>
          {isOpen && (
            <VStack align="stretch" gap="2" mt="2">
              {steps.map((s, i) => (
                <HStack key={s} gap="2.5" align="flex-start" fontSize="13px" lineHeight="1.4">
                  <Box w="20px" h="20px" minW="20px" rounded="full" bg="app.primary" color="white" fontSize="11px" fontWeight="700" display="grid" placeItems="center">{i + 1}</Box>
                  <Text pt="1px">{s}</Text>
                </HStack>
              ))}
              {perm.note && <Text fontSize="12px" color="app.hint" pl="7">💡 {perm.note}</Text>}
            </VStack>
          )}
        </Box>
      )}
    </CardShell>
  );
});

// ---------- Ruxsatlar rejasi (bola) ----------
export const PlanCard = ({ m }) => (
  <CardShell>
    <HStack justify="space-between" mb="2.5">
      <Text fontWeight="700" fontSize="15px">Ota-ona nazorati rejasi</Text>
      <HStack gap="1" color="app.hint" fontSize="12.5px" fontWeight="600"><IoTime /> ~2 daq</HStack>
    </HStack>
    <VStack align="stretch" gap="2">
      {m.perms.map((p, i) => (
        <HStack key={p.key} gap="2.5">
          <Box w="28px" h="28px" minW="28px" rounded="10px" bg="app.primarySoft" color="app.primary" display="grid" placeItems="center">
            <PermIcon name={p.icon} size={15} />
          </Box>
          <Text fontSize="13.5px" fontWeight="500" flex="1">{i + 1}. {p.title}</Text>
          {p.required && <Text fontSize="11px" color="app.hint" fontWeight="600">majburiy</Text>}
        </HStack>
      ))}
    </VStack>
  </CardShell>
);

// ---------- QR kod (soxta naqsh, markazda maskot) ----------
const N = 29;
const qrCells = (() => {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const finder = (x, y) =>
    [[0, 0], [N - 7, 0], [0, N - 7]].some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7);
  const finderOn = (x, y) => {
    for (const [fx, fy] of [[0, 0], [N - 7, 0], [0, N - 7]]) {
      const dx = x - fx, dy = y - fy;
      if (dx >= 0 && dx < 7 && dy >= 0 && dy < 7) {
        const edge = dx === 0 || dx === 6 || dy === 0 || dy === 6;
        const core = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
        return edge || core;
      }
    }
    return false;
  };
  const cells = [];
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const inLogo = x >= 11 && x <= 17 && y >= 11 && y <= 17;
      const nearFinder = [[0, 0], [N - 8, 0], [0, N - 8]].some(([fx, fy]) => x >= fx && x < fx + 8 && y >= fy && y < fy + 8);
      if (finder(x, y) ? finderOn(x, y) : !inLogo && !nearFinder && rnd() > 0.52) cells.push([x, y]);
    }
  return cells;
})();

export const QrSvg = ({ size = 180 }) => (
  <Box position="relative" w={`${size}px`} h={`${size}px`}>
    <svg viewBox={`0 0 ${N} ${N}`} width={size} height={size} shapeRendering="crispEdges" aria-label="QR kod">
      <rect width={N} height={N} fill="#fff" />
      {qrCells.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#141C5C" />)}
    </svg>
    <Box position="absolute" top="50%" left="50%" transform="translate(-50%,-50%)" w="22%" h="22%" rounded="8px" bg="white" p="2px">
      <Box as="img" src={`${IMG}/icon.png`} alt="" w="full" h="full" rounded="6px" bg="#E9ECF9" objectFit="cover" />
    </Box>
  </Box>
);

export const QrCard = ({ m }) => {
  const { child } = m;
  const copy = () => appStore.showToast("Taklif havolasi nusxalandi");
  const share = () => appStore.showToast("Telegram orqali yuborildi");
  return (
    <CardShell textAlign="center">
      <HStack gap="3" justify="center" mb="3">
        <Box as="img" src={`${IMG}/${child.gender === "girl" ? "child_girl_avatar" : "child_boy_avatar"}.png`} alt="" w="40px" h="40px" rounded="full" bg="app.primarySoft" />
        <Box textAlign="left">
          <Text fontWeight="700" fontSize="15px">{child.name}</Text>
          <Text fontSize="12.5px" color="app.hint">{child.grade}-sinf{child.school ? ` · ${child.school}` : ""}</Text>
        </Box>
      </HStack>
      <Box display="inline-flex" p="3" rounded="18px" borderWidth="1px" borderColor="app.stroke" bg="white">
        <QrSvg size={176} />
      </Box>
      <Text mt="2.5" fontSize="13px" color="app.hint">Farzandingiz telefonida: AI-Bek › «O'quvchiman» › skanerlash</Text>
      <HStack mt="3" gap="2">
        <AppButton variant="secondary" px="2" fontSize="14px" onClick={share}><IoPaperPlane /> Havola yuborish</AppButton>
        <AppButton variant="neutral" px="2" fontSize="14px" onClick={copy}><IoCopyOutline /> Nusxa olish</AppButton>
      </HStack>
    </CardShell>
  );
};

// ---------- Bola profili (QR skanerdan keyin) ----------
export const ProfileCard = ({ m }) => (
  <CardShell p="0" overflow="hidden">
    <Box bg="app.primary" h="160px" display="grid" placeItems="center" position="relative" overflow="hidden">
      <Box position="absolute" w="240px" h="240px" rounded="full" bg="whiteAlpha.200" bottom="-120px" left="-60px" />
      <Box as="img" src={`${IMG}/child_hello.webp`} alt="" h="150px" objectFit="contain" position="relative" css={{ animation: "float-y 4s var(--ease-steady) infinite" }} />
    </Box>
    <HStack p="4" gap="3">
      <Box as="img" src={`${IMG}/child_boy_avatar.png`} alt="" w="44px" h="44px" rounded="full" bg="app.primarySoft" />
      <Box flex="1">
        <Text fontWeight="700" fontSize="16px">{m.child.name} · {m.child.grade}-sinf</Text>
        <Text fontSize="13px" color="app.hint">Ota-ona: {m.child.parent}</Text>
      </Box>
      <Box px="2.5" py="1" rounded="full" bg="app.okSoft" color="app.ok" fontSize="12px" fontWeight="700">Ulandi</Box>
    </HStack>
  </CardShell>
);

// ---------- Yakuniy karta ----------
export const SummaryCard = ({ m }) => (
  <CardShell p="0" overflow="hidden">
    <Box bgImage="linear-gradient(160deg, #4065F4, #2A3BC4)" h="170px" display="grid" placeItems="center" position="relative" overflow="hidden">
      <Box as="img" src={m.img} alt="" h="160px" objectFit="contain" css={{ animation: "float-y 3.6s var(--ease-steady) infinite" }} />
    </Box>
    <Box p="4">
      <Text fontWeight="700" fontSize="18px" letterSpacing="-0.2px">{m.title}</Text>
      <VStack align="stretch" gap="2" mt="3">
        {m.items.map((it) => (
          <HStack key={it} gap="2.5" fontSize="14px">
            <Box w="22px" h="22px" minW="22px" rounded="full" bg="app.okSoft" color="app.ok" display="grid" placeItems="center"><IoCheckmark size={14} /></Box>
            <Text>{it}</Text>
          </HStack>
        ))}
      </VStack>
    </Box>
  </CardShell>
);

const CARDS = { image: ImageCard, perm: PermCard, plan: PlanCard, qr: QrCard, profile: ProfileCard, summary: SummaryCard };

export const MessageCard = ({ m }) => {
  const C = CARDS[m.type];
  return C ? <C m={m} /> : null;
};
