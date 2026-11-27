import { Box, HStack, Text } from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { IoChevronBack, IoVolumeHigh, IoVolumeMute } from "react-icons/io5";
import Mascot from "components/Mascot";
import onboard from "store/onboard.store";

const statusText = () => {
  if (onboard.listening) return "tinglayapman…";
  if (onboard.speaking) return "gapirmoqda…";
  return "onlayn";
};

const ChatHeader = observer(() => {
  const p = onboard.progress;
  const pct = p ? Math.round(((p.done - 1 + (p.sub ? p.sub.done / p.sub.total : 1)) / p.total) * 100) : 0;
  return (
    <Box position="relative" zIndex={5} bg="app.bubble" pt="calc(var(--sat) + 6px)" boxShadow="0 1px 0 var(--chakra-colors-app-stroke)">
      <HStack px="3" pb="2.5" gap="3">
        <Box as="button" aria-label="Orqaga" onClick={() => onboard.reset()} w="40px" h="40px" rounded="full" bg="app.scaffold"
          display="grid" placeItems="center" cursor="pointer" color="app.text">
          <IoChevronBack size={20} />
        </Box>
        <Mascot size={42} speaking={onboard.speaking} listening={onboard.listening} />
        <Box flex="1" minW="0">
          <Text fontSize="16px" fontWeight="700" lineHeight="1.2">AI-Bek</Text>
          <Text fontSize="12.5px" fontWeight="500" color={onboard.speaking || onboard.listening ? "app.primary" : "app.hint"} truncate>
            {statusText()}
          </Text>
        </Box>
        <Box as="button" aria-label={onboard.muted ? "Ovozni yoqish" : "Ovozni o'chirish"} onClick={() => onboard.toggleMute()}
          h="36px" px="3" rounded="full" display="flex" alignItems="center" gap="1.5" cursor="pointer" fontSize="13px" fontWeight="600"
          bg={onboard.muted ? "app.scaffold" : "app.primarySoft"} color={onboard.muted ? "app.hint" : "app.primary"}>
          {onboard.muted ? <IoVolumeMute size={17} /> : <IoVolumeHigh size={17} />}
          {onboard.muted ? "Ovozsiz" : "Ovoz"}
        </Box>
      </HStack>
      {p && (
        <Box px="4" pb="2.5">
          <HStack justify="space-between" mb="1.5">
            <Text fontSize="11.5px" fontWeight="600" color="app.hint" textTransform="uppercase" letterSpacing="0.4px">
              {p.label}{p.sub ? ` · ${Math.min(p.sub.done + 1, p.sub.total)}/${p.sub.total}` : ""}
            </Text>
            <Text fontSize="11.5px" fontWeight="600" color="app.hint">{pct}%</Text>
          </HStack>
          <Box h="4px" rounded="full" bg="app.scaffold" overflow="hidden">
            <Box h="full" w="full" bg="app.primary" rounded="full" transformOrigin="left"
              style={{ transform: `scaleX(${pct / 100})` }} transition="transform 500ms var(--ease-dolly)" />
          </Box>
        </Box>
      )}
    </Box>
  );
});

export default ChatHeader;
