import { Box } from "@chakra-ui/react";
import {
  IoAccessibility,
  IoApps,
  IoBatteryFull,
  IoCamera,
  IoLocation,
  IoLockClosed,
  IoMic,
  IoNotifications,
  IoNotificationsOff,
  IoShieldCheckmark,
  IoStatsChart,
} from "react-icons/io5";

// AI-Bek maskotining boshi (mobil ilovadagi assets/images/icon.png — ovozli chat maskoti).
// speaking: sekin chayqaladi va atrofida "ovoz" halqalari tarqaladi; listening: halqa pulslaydi.
export default function Mascot({ size = 44, speaking = false, listening = false, ring = true, ...props }) {
  const s = `${size}px`;
  return (
    <Box position="relative" w={s} h={s} minW={s} {...props}>
      {ring && (speaking || listening) && (
        <>
          <Box position="absolute" inset="0" rounded="full" bg="app.primary" opacity={0.5}
            css={{ animation: `speak-ring ${listening ? 1.1 : 1.6}s var(--ease-dolly) infinite` }} />
          {speaking && (
            <Box position="absolute" inset="0" rounded="full" bg="app.primary" opacity={0.35}
              css={{ animation: "speak-ring 1.6s var(--ease-dolly) 0.8s infinite" }} />
          )}
        </>
      )}
      <Box position="absolute" inset="0" rounded="full" bg="app.primarySoft" overflow="hidden"
        boxShadow={listening ? "0 0 0 3px var(--chakra-colors-app-primary)" : "0 0 0 2px white"}
        transition="box-shadow 200ms">
        <Box as="img" src="/aibek/images/icon.png" alt="AI-Bek" w="full" h="full" objectFit="cover" transform="scale(1.08) translateY(4%)"
          css={{ animation: speaking ? "mascot-talk 0.9s var(--ease-steady) infinite" : "none" }} draggable={false} />
      </Box>
    </Box>
  );
}

const PERM_ICONS = {
  bell: IoNotifications,
  bellOff: IoNotificationsOff,
  mic: IoMic,
  camera: IoCamera,
  shield: IoShieldCheckmark,
  location: IoLocation,
  apps: IoApps,
  stats: IoStatsChart,
  accessibility: IoAccessibility,
  lock: IoLockClosed,
  battery: IoBatteryFull,
};

export function PermIcon({ name, size = 20 }) {
  const I = PERM_ICONS[name] || IoShieldCheckmark;
  return <I size={size} />;
}

// "Ovoz to'lqini" — AI gapirayotgan yoki foydalanuvchini tinglayotganda.
export function Wave({ bars = 24, active = true, color = "app.primary", h = 28 }) {
  return (
    <Box display="flex" alignItems="center" gap="3px" h={`${h}px`} aria-hidden>
      {Array.from({ length: bars }, (_, i) => (
        <Box key={i} w="3px" h="full" rounded="full" bg={color} transformOrigin="center"
          css={{
            transform: "scaleY(0.25)",
            animation: active ? `wave-bar ${0.7 + ((i * 37) % 9) / 14}s var(--ease-steady) ${(i % 7) * 0.08}s infinite` : "none",
          }} />
      ))}
    </Box>
  );
}
