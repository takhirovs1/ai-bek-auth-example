import { Box, HStack, Text } from "@chakra-ui/react";
import { Img } from "components/Icon";

export function Bar({ value, color = "ab.primary", track = "ab.primarySoft", h = 8, ...props }) {
  return (
    <Box h={`${h}px`} rounded="full" bg={track} overflow="hidden" {...props}>
      <Box h="full" w={`${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`} rounded="full" bg={color} transition="width 400ms var(--ease-dolly)" />
    </Box>
  );
}

// Kichik ko'rsatkich: tanga, XP, streak (navigatsiya paneli o'ngida).
export function Chip({ img, emoji, value, ...props }) {
  return (
    <HStack className="liquid" h="36px" px="3" gap="1.5" rounded="full" {...props}>
      {img ? <Img src={img} size={20} /> : <Text fontSize="16px" lineHeight="1">{emoji}</Text>}
      <Text fontSize="15px" fontWeight="700">{value}</Text>
    </HStack>
  );
}

export function Badge({ children, tone = "info", ...props }) {
  const t = {
    info: ["ab.primaryTint", "ab.primary"],
    success: ["ab.successSoft", "ab.successText"],
    warning: ["ab.warningSoft", "ab.warningText"],
    purple: ["ab.purpleSoft", "ab.purpleText"],
    neutral: ["ab.surface2", "ab.text2"],
  }[tone];
  return (
    <Text as="span" display="inline-flex" alignItems="center" h="24px" px="2.5" rounded="full" bg={t[0]} color={t[1]} fontSize="12.5px" fontWeight="600" whiteSpace="nowrap" {...props}>
      {children}
    </Text>
  );
}

// Progress halqasi (darslik kartalari).
export function Ring({ value, size = 56, stroke = 6, color = "var(--chakra-colors-ab-primary)", children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <Box position="relative" w={`${size}px`} h={`${size}px`} minW={`${size}px`}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--chakra-colors-ab-surface2)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, Math.max(0, value)))} style={{ transition: "stroke-dashoffset 500ms" }} />
      </svg>
      <Box position="absolute" inset="0" display="grid" placeItems="center">{children}</Box>
    </Box>
  );
}

// "Ovoz to'lqini" — tinglash animatsiyasi.
export function Wave({ bars = 22, color = "ab.primary", h = 26 }) {
  return (
    <Box display="flex" alignItems="center" gap="3px" h={`${h}px`} aria-hidden>
      {Array.from({ length: bars }, (_, i) => (
        <Box key={i} w="3px" h="full" rounded="full" bg={color}
          css={{ transform: "scaleY(0.25)", animation: `wave-bar ${0.7 + ((i * 37) % 9) / 14}s var(--ease-steady) ${(i % 7) * 0.08}s infinite` }} />
      ))}
    </Box>
  );
}
