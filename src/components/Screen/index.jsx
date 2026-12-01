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

// Yagona ekran qolipi — bitta appbar qoidasi (bola va ota-ona rejimida bir xil):
// - Tab ekrani (orqaga tugmasi yo'q): chapda sarlavha (22pt) yoki `left` (avatar + ism), o'ngda amallar.
// - Ichki ekran (`back`): chapda orqaga tugmasi, sarlavha markazda (17pt), o'ngda amallar.
// - Balandlik doim 56pt, scroll qilinganda shisha fon; kontent appbardan keyin darhol boshlanadi.
// - `footer` — asosiy amal, pastki barmoq zonasida, tab bar ustida qotib turadi.
export const APP_BAR_H = 56;

export default function Screen({ title, back, left, right, footer, tabBar = true, children, header }) {
  const [scrolled, setScrolled] = useState(false);
  const onScroll = (e) => setScrolled(e.currentTarget.scrollTop > 4);
  const bottom = tabBar ? `calc(var(--sab) + ${TAB_BAR_H}px)` : "var(--sab)";
  return (
    <Box position="absolute" inset="0" bg="ab.bg" color="ab.text" isolation="isolate"
      bgImage="linear-gradient(180deg, var(--chakra-colors-ab-wash) 0px, var(--chakra-colors-ab-bg) 340px)">
      <AppBar title={title} back={back} left={left} right={right} scrolled={scrolled} />

      <Box position="absolute" inset="0" overflowY="auto" className="no-scrollbar" onScroll={onScroll} pt={`calc(var(--sat) + ${APP_BAR_H + 8}px)`}>
        {header}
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

// Appbar alohida ham ishlatiladi (xarita kabi to'liq ekranli sahifalarda).
export function AppBar({ title, back, left, right, scrolled = false, glass = false }) {
  return (
    <Box position="absolute" top="0" left="0" right="0" zIndex={20} pt="var(--sat)" pointerEvents="none">
      <Box position="absolute" inset="0" opacity={scrolled || glass ? 1 : 0} transition="opacity 180ms" bg="ab.navBar"
        backdropFilter="blur(24px) saturate(180%)" borderBottomWidth="0.5px" borderColor="ab.separator" />
      <HStack h={`${APP_BAR_H}px`} pl={back ? "3" : "4"} pr="3" gap="2" position="relative" pointerEvents="auto">
        {back ? (
          <>
            <GlassButton label="Orqaga" onClick={back.onClick} />
            <Text position="absolute" left="50%" transform="translateX(-50%)" maxW="52%" truncate fontSize="17px" fontWeight="600" pointerEvents="none">{title}</Text>
            <Box flex="1" />
          </>
        ) : (
          <Box flex="1" minW="0">
            {left || <Text fontSize="22px" fontWeight="700" letterSpacing="-0.4px" truncate>{title}</Text>}
          </Box>
        )}
        <HStack justify="flex-end" gap="2" flexShrink={0}>{right}</HStack>
      </HStack>
    </Box>
  );
}
