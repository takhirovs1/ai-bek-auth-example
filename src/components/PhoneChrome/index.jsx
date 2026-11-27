import { Box, HStack, Text } from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import onboard from "store/onboard.store";
import { isEmbedded } from "utils";

const Signal = () => (
  <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor" aria-hidden>
    <rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" />
    <rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" />
  </svg>
);
const Wifi = () => (
  <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor" aria-hidden>
    <path d="M8 2.2c2.3 0 4.4.9 6 2.4l1.2-1.3A10.3 10.3 0 0 0 8 .4C5.2.4 2.7 1.5.8 3.3L2 4.6a8.5 8.5 0 0 1 6-2.4Zm0 3.6c1.3 0 2.5.5 3.5 1.3l1.2-1.3A7 7 0 0 0 8 4c-1.8 0-3.4.7-4.7 1.8l1.2 1.3c1-.8 2.2-1.3 3.5-1.3Zm0 3.5c.5 0 1 .2 1.3.5L8 11.6 6.7 9.8c.3-.3.8-.5 1.3-.5Z" />
  </svg>
);
const Battery = () => (
  <svg width="27" height="13" viewBox="0 0 27 13" fill="none" aria-hidden>
    <rect x="0.5" y="0.5" width="23" height="12" rx="3.5" stroke="currentColor" opacity="0.4" />
    <rect x="2" y="2" width="17" height="9" rx="2" fill="currentColor" />
    <path d="M25 4.5v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2Z" fill="currentColor" opacity="0.5" />
  </svg>
);

const useLight = () => {
  const ov = onboard.overlay;
  if (ov?.type === "scanner") return true;
  if (ov?.type === "sim") return false;
  return onboard.stage !== "chat";
};

// Telefon status bar (iOS yoki Android ko'rinishi) — faqat mockup (iframe) ichida.
export const StatusBar = observer(() => {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 15_000);
    return () => clearInterval(t);
  }, []);
  const light = useLight();
  if (!isEmbedded()) return null;
  const hhmm = time.toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit", hour12: false });
  const android = onboard.isAndroid;
  return (
    <HStack position="absolute" top="0" left="0" right="0" h={android ? "36px" : "50px"} px={android ? "22px" : "30px"} pt={android ? "8px" : "14px"}
      justify="space-between" zIndex={500} pointerEvents="none" color={light ? "white" : "app.text"} transition="color 200ms">
      <Text fontWeight={android ? "500" : "700"} fontSize={android ? "13.5px" : "15px"} w={android ? "auto" : "54px"} textAlign="center">{hhmm}</Text>
      <HStack gap="5px">
        {android ? <><Wifi /><Signal /><Battery /></> : <><Signal /><Wifi /><Battery /></>}
      </HStack>
    </HStack>
  );
});

export const HomeIndicator = observer(() => {
  const light = useLight();
  if (!isEmbedded()) return null;
  return (
    <Box position="absolute" bottom="7px" left="50%" transform="translateX(-50%)" w={onboard.isAndroid ? "108px" : "134px"} h={onboard.isAndroid ? "4px" : "5px"}
      rounded="full" bg={light ? "whiteAlpha.800" : "app.text"} opacity={0.85} zIndex={500} pointerEvents="none" />
  );
});
