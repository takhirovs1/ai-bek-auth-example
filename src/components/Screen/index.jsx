import { Box, HStack, Text } from "@chakra-ui/react";
import { useState } from "react";
import Icon from "components/Icon";

export const TAB_BAR_H = 84; // suzib turuvchi Liquid Glass tab bar (64) + pastki oraliq (10) + zaxira

// Glass doira-tugma (orqaga, yopish) — 44pt.
export function GlassButton({ icon = "arrow_back", label, onClick, ...props }) {
  return (
    <Box as="button" onClick={onClick} aria-label={label} className="liquid" w="44px" h="44px" rounded="full" display="grid" placeItems="center"
      color="ab.text" cursor="pointer" _active={{ transform: "scale(0.92)" }} transition="transform 120ms" {...props}>
      <Icon name={icon} size={22} />
    </Box>
  );
}

// Yagona ekran qolipi (iOS 26):
// - navigatsiya paneli doim yuqorida qotib turadi; scroll qilinganda shisha fon va kichik sarlavha chiqadi;
// - katta sarlavha (34pt) kontent bilan birga;
// - `footer` — asosiy amal, pastki barmoq zonasida, tab bar ustida qotib turadi.
export default function Screen({ title, large = true, back, right, footer, tabBar = true, children, header }) {
  const [scrolled, setScrolled] = useState(false);
  const onScroll = (e) => setScrolled(e.currentTarget.scrollTop > (large ? 36 : 4));
  const bottom = tabBar ? `calc(var(--sab) + ${TAB_BAR_H}px)` : "var(--sab)";
  return (
    <Box position="absolute" inset="0" bg="ab.bg" color="ab.text" isolation="isolate"
      bgImage="linear-gradient(180deg, var(--chakra-colors-ab-wash) 0px, var(--chakra-colors-ab-bg) 340px)">
      <Box position="absolute" top="0" left="0" right="0" zIndex={20} pt="var(--sat)" pointerEvents="none">
        <Box position="absolute" inset="0" opacity={scrolled ? 1 : 0} transition="opacity 180ms" bg="ab.navBar"
          backdropFilter="blur(24px) saturate(180%)" borderBottomWidth="0.5px" borderColor="ab.separator" />
        <HStack h="52px" px="3" justify="space-between" position="relative" pointerEvents="auto">
          <Box minW="44px">{back && <GlassButton label="Orqaga" onClick={back.onClick} />}</Box>
          <Text position="absolute" left="50%" transform="translateX(-50%)" maxW="56%" truncate fontSize="17px" fontWeight="600"
            opacity={!large || scrolled ? 1 : 0} transition="opacity 160ms" pointerEvents="none">
            {title}
          </Text>
          <HStack minW="44px" justify="flex-end" gap="2">{right}</HStack>
        </HStack>
      </Box>

      <Box position="absolute" inset="0" overflowY="auto" className="no-scrollbar" onScroll={onScroll} pt="calc(var(--sat) + 52px)">
        {header}
        {large && title && (
          <Text px="4" pt="1" pb="2" fontSize="34px" fontWeight="700" letterSpacing="-0.6px" lineHeight="1.15">{title}</Text>
        )}
        {children}
        <Box h={footer ? "92px" : "24px"} />
        <Box h={bottom} />
      </Box>

      {footer && (
        <Box position="absolute" left="0" right="0" bottom={bottom} zIndex={15} px="4" pt="6" pb="2"
          bgImage="linear-gradient(180deg, transparent 0%, var(--chakra-colors-ab-bg) 45%)">
          {footer}
        </Box>
      )}
    </Box>
  );
}
