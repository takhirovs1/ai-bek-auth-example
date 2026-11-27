import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { AnimatePresence, motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import { useEffect, useRef, useState } from "react";
import { IoArrowBack, IoCaretBack, IoCheckmarkCircle, IoChevronBack, IoChevronForward, IoLocation, IoScan, IoSearch } from "react-icons/io5";
import { PermIcon } from "components/Mascot";
import onboard from "store/onboard.store";

// Tizim oynalari va telefon Sozlamalari simulyatsiyasi.
// Bu ekranlar ilovaga tegishli emas — shuning uchun bu yerda AI-Bek, maslahat yoki ko'rsatkich chizilmaydi.
// Yo'l-yo'riq chatda, Sozlamalar ochilishidan OLDIN beriladi; foydalanuvchi o'zi kalitni topadi va ilovaga qaytadi.

const MotionBox = motion.create(Box);
const spring = { type: "spring", damping: 30, stiffness: 320 };

// ---------- iOS alert ----------
const IosDialog = ({ s, onPick }) => (
  <MotionBox w="272px" rounded="14px" overflow="hidden" bg="app.sysSheet" backdropFilter="blur(30px) saturate(180%)"
    initial={{ scale: 1.12, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.22 }}>
    <Box px="4" pt="5" pb="4" textAlign="center">
      <Text fontSize="16.5px" fontWeight="600" lineHeight="1.3">{s.title}</Text>
      {s.body && <Text mt="1.5" fontSize="13px" lineHeight="1.4">{s.body}</Text>}
      {s.map && (
        <Box mt="3" h="110px" rounded="10px" position="relative" overflow="hidden" bgImage="linear-gradient(135deg,#E8F0E3 0%,#DDE9F5 50%,#F1EBDD 100%)">
          <Box position="absolute" inset="0" opacity={0.6}
            bgImage="repeating-linear-gradient(90deg, transparent 0 28px, rgba(255,255,255,0.9) 28px 32px), repeating-linear-gradient(0deg, transparent 0 34px, rgba(255,255,255,0.9) 34px 38px)" />
          <Box position="absolute" top="50%" left="50%" transform="translate(-50%,-60%)" color="#FF3B30"><IoLocation size={30} /></Box>
          <Text position="absolute" top="2" left="2" fontSize="10px" fontWeight="600" bg="whiteAlpha.800" px="1.5" rounded="4px">Aniq: Yoqilgan</Text>
        </Box>
      )}
    </Box>
    <Box display={s.layout === "row" ? "flex" : "block"} borderTopWidth="0.5px" borderColor="rgba(60,60,67,0.29)">
      {s.buttons.map((b, i) => (
        <Box as="button" key={b.label} onClick={() => onPick(b)} flex="1" w="full" minH="44px" py="2.5" px="2" fontSize="16px" color="app.sysIosBlue"
          fontWeight={b.primary ? "600" : "400"} cursor="pointer" _active={{ bg: "rgba(0,0,0,0.06)" }}
          borderLeftWidth={s.layout === "row" && i > 0 ? "0.5px" : 0} borderTopWidth={s.layout !== "row" && i > 0 ? "0.5px" : 0} borderColor="rgba(60,60,67,0.29)">
          {b.label}
        </Box>
      ))}
    </Box>
  </MotionBox>
);

// ---------- Android (Material 3) dialog ----------
const AndroidDialog = ({ s, onPick }) => (
  <MotionBox w="300px" rounded="28px" bg="app.sysAndroid" p="6" pb="4"
    initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.22 }}>
    {s.icon && <Box color="app.sysAndroidAccent" display="flex" justifyContent="center" mb="3"><PermIcon name={s.icon} size={26} /></Box>}
    <Text fontSize="18px" lineHeight="1.35" textAlign="center" fontWeight="500">{s.title}</Text>
    {s.body && <Text mt="2.5" fontSize="14px" color="app.hint" textAlign="center" lineHeight="1.45">{s.body}</Text>}
    <VStack mt="5" gap="1" align="stretch">
      {s.buttons.map((b, i) => (
        <Box as="button" key={b.label} onClick={() => onPick(b)} h="48px" fontSize="15px" fontWeight="600" color="app.sysAndroidAccent" cursor="pointer"
          bg="whiteAlpha.700" _dark={{ bg: "whiteAlpha.100" }} _active={{ bg: "whiteAlpha.500" }}
          roundedTop={i === 0 ? "20px" : "4px"} roundedBottom={i === s.buttons.length - 1 ? "20px" : "4px"}>
          {b.label}
        </Box>
      ))}
    </VStack>
  </MotionBox>
);

// ---------- Ilova belgilari ----------
const AppIcon = ({ row, size = 36, radius = "10px" }) =>
  row.app ? (
    <Box as="img" src="/aibek/images/icon.png" alt="" w={`${size}px`} h={`${size}px`} minW={`${size}px`} rounded={radius} bg="app.primarySoft" objectFit="cover" />
  ) : row.sym ? (
    <Box w={`${size}px`} h={`${size}px`} minW={`${size}px`} rounded={radius} bg={row.color} color="white" display="grid" placeItems="center">
      <PermIcon name={row.sym} size={size * 0.55} />
    </Box>
  ) : (
    <Box w={`${size}px`} h={`${size}px`} minW={`${size}px`} rounded={radius} bg={row.color || "app.stroke"} color="white" fontWeight="700" display="grid" placeItems="center" fontSize="15px">
      {row.color ? row.label[0] : ""}
    </Box>
  );

const AndroidToggle = ({ on }) => (
  <Box w="46px" h="28px" minW="46px" rounded="full" bg={on ? "app.sysAndroidAccent" : "app.stroke"} position="relative" transition="background 200ms">
    <Box position="absolute" top="4px" left="4px" w="20px" h="20px" rounded="full" bg="white" boxShadow="0 1px 3px rgba(0,0,0,0.2)"
      transform={on ? "translateX(18px)" : "none"} transition="transform 220ms var(--ease-dolly)" />
  </Box>
);

const IosToggle = ({ on }) => (
  <Box w="51px" h="31px" minW="51px" rounded="full" bg={on ? "#34C759" : "rgba(120,120,128,0.16)"} position="relative" transition="background 200ms">
    <Box position="absolute" top="2px" left="2px" w="27px" h="27px" rounded="full" bg="white" boxShadow="0 3px 8px rgba(0,0,0,0.15)"
      transform={on ? "translateX(20px)" : "none"} transition="transform 220ms var(--ease-dolly)" />
  </Box>
);

const Radio = ({ on, ios }) =>
  ios ? (
    <Box w="22px" color="app.sysIosBlue" fontSize="18px" fontWeight="700" textAlign="center">{on ? "✓" : ""}</Box>
  ) : (
    <Box w="22px" h="22px" minW="22px" rounded="full" borderWidth="2px" borderColor={on ? "app.sysAndroidAccent" : "app.hint"} display="grid" placeItems="center">
      {on && <Box w="11px" h="11px" rounded="full" bg="app.sysAndroidAccent" />}
    </Box>
  );

const useRowState = (s, done) => {
  const [state, setState] = useState(() => s.rows.map((r) => !!r.on || (done && r.target && r.control !== "link")));
  return [state, setState];
};

// ---------- Android sozlamalar sahifasi ----------
const AndroidPage = ({ s, done, onTarget, onBack }) => {
  const [state, setState] = useRowState(s, done);
  const tap = (i) => {
    const r = s.rows[i];
    if (!r.target || done) return;
    setState((st) => st.map((v, j) => (r.control === "radio" ? j === i : j === i ? true : v)));
    setTimeout(onTarget, r.control === "link" ? 200 : 450);
  };
  const buttonRow = s.rows.find((r) => r.control === "button");
  return (
    <MotionBox position="absolute" inset="0" bg="app.scaffold" display="flex" flexDirection="column"
      initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "-30%", opacity: 0 }} transition={spring}>
      <Box pt="calc(var(--sat) + 8px)" px="2" pb="2">
        <HStack justify="space-between">
          <Box as="button" aria-label="Orqaga" onClick={onBack} w="44px" h="44px" display="grid" placeItems="center" cursor="pointer" rounded="full" _active={{ bg: "app.stroke" }}>
            <IoArrowBack size={22} />
          </Box>
          <Box w="44px" h="44px" display="grid" placeItems="center" color="app.hint"><IoSearch size={20} /></Box>
        </HStack>
        <Text px="3" mt="4" fontSize="26px" fontWeight="500" lineHeight="1.2">{s.title}</Text>
        {s.crumb && <Text px="3" mt="1.5" fontSize="12px" color="app.hint">{s.crumb}</Text>}
      </Box>
      <Box flex="1" overflowY="auto" className="no-scrollbar" px="3" pb="120px">
        {s.appHeader && (
          <HStack bg="app.bubble" rounded="22px" p="4" mt="2" gap="3">
            <AppIcon row={{ app: true }} />
            <Box><Text fontWeight="600">AI-BEK</Text><Text fontSize="12px" color="app.hint">Ota-ona nazorati</Text></Box>
          </HStack>
        )}
        {s.intro && <Text fontSize="13.5px" color="app.hint" px="2" mt="3" lineHeight="1.45">{s.intro}</Text>}
        {s.bullets && (
          <VStack align="stretch" gap="2" bg="app.bubble" rounded="22px" p="4" mt="2">
            {s.bullets.map((b) => <HStack key={b} gap="2" fontSize="13.5px"><IoCheckmarkCircle color="var(--chakra-colors-app-sys-android-accent)" /><Text>{b}</Text></HStack>)}
          </VStack>
        )}
        {!buttonRow && (
          <Box bg="app.bubble" rounded="22px" mt="3">
            {s.rows.map((r, i) => (
              <HStack key={r.label} as="button" onClick={() => tap(i)} w="full" textAlign="left" px="4" py="3" gap="3" cursor="pointer"
                borderTopWidth={i ? "1px" : 0} borderColor="app.stroke" _active={{ bg: "app.scaffold" }}
                roundedTop={i === 0 ? "22px" : 0} roundedBottom={i === s.rows.length - 1 ? "22px" : 0}>
                {r.control === "radio" ? <Radio on={state[i]} /> : <AppIcon row={r} />}
                <Box flex="1" minW="0">
                  <Text fontSize="15px" fontWeight={r.app ? "600" : "400"}>{r.label}</Text>
                  {(r.sub || r.value) && <Text fontSize="12px" color="app.hint">{r.target && done && r.done ? r.done : r.sub || r.value}</Text>}
                </Box>
                {r.control === "toggle" && <AndroidToggle on={state[i]} />}
              </HStack>
            ))}
          </Box>
        )}
      </Box>
      {buttonRow && (
        <Box position="absolute" left="4" right="4" bottom="calc(var(--sab) + 24px)">
          <Box as="button" onClick={() => tap(s.rows.indexOf(buttonRow))} w="full" h="48px" rounded="full" fontWeight="600" fontSize="15px" cursor="pointer"
            bg={done ? "app.stroke" : "app.sysAndroidAccent"} color={done ? "app.hint" : "white"}>
            {done ? "Faollashtirildi" : buttonRow.label}
          </Box>
        </Box>
      )}
    </MotionBox>
  );
};

// ---------- iOS Sozlamalar sahifasi ----------
const IosPage = ({ s, done, onTarget, onBack, onReturn }) => {
  const [state, setState] = useRowState(s, done);
  const tap = (i) => {
    const r = s.rows[i];
    if (!r.target || done) return;
    setState((st) => st.map((v, j) => (r.control === "radio" ? j === i : j === i ? true : v)));
    setTimeout(onTarget, r.control === "link" ? 200 : 450);
  };
  return (
    <MotionBox position="absolute" inset="0" bg="#F2F2F7" _dark={{ bg: "#000" }} display="flex" flexDirection="column"
      initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "-30%", opacity: 0 }} transition={spring}>
      {/* iOS: boshqa ilova Sozlamalarni ochganda status bar chap burchagida "◀ AI-BEK" qaytish tugmasi chiqadi */}
      <Box as="button" onClick={onReturn} position="absolute" top="calc(max(var(--sat), 36px) - 34px)" left="18px" zIndex={600} h="22px" px="1" display="flex" alignItems="center" gap="0.5"
        bg="#F2F2F7" _dark={{ bg: "#000" }} color="app.sysIosBlue" fontSize="12.5px" fontWeight="600" cursor="pointer" aria-label="AI-BEK ga qaytish">
        <IoCaretBack size={10} /> AI-BEK
      </Box>
      <HStack pt="calc(max(var(--sat), 36px) + 4px)" px="2" h="calc(max(var(--sat), 36px) + 48px)" position="relative">
        <HStack as="button" onClick={onBack} color="app.sysIosBlue" gap="0" fontSize="17px" cursor="pointer" zIndex={1}>
          <IoChevronBack size={26} /> {s.back || "Sozlamalar"}
        </HStack>
        <Text position="absolute" left="0" right="0" textAlign="center" fontSize="17px" fontWeight="600" pointerEvents="none">{s.title}</Text>
      </HStack>
      <Box flex="1" overflowY="auto" className="no-scrollbar" px="4" pt="3" pb="120px">
        {s.appHeader && (
          <VStack gap="1.5" mb="5">
            <AppIcon row={{ app: true }} size={64} radius="15px" />
            <Text fontWeight="600" fontSize="17px">AI-BEK</Text>
          </VStack>
        )}
        {s.group && <Text fontSize="13px" color="#6D6D72" px="4" mb="1.5" textTransform="uppercase">{s.group}</Text>}
        <Box bg="white" _dark={{ bg: "#1C1C1E" }} rounded="10px" overflow="hidden">
          {s.rows.map((r, i) => (
            <HStack key={r.label} as="button" onClick={() => tap(i)} w="full" textAlign="left" pl="4" pr="3" minH="44px" py="1.5" gap="3" cursor="pointer" _active={{ bg: "#E5E5EA" }}>
              {r.control !== "radio" && (r.sym || r.app) && <AppIcon row={r} size={29} radius="7px" />}
              <HStack flex="1" minW="0" minH="44px" borderBottomWidth={i < s.rows.length - 1 ? "0.5px" : 0} borderColor="rgba(60,60,67,0.29)" gap="2">
                <Text flex="1" fontSize="16px">{r.label}</Text>
                {r.value && <Text fontSize="16px" color="#8A8A8E">{r.target && done && r.done ? r.done : r.value}</Text>}
                {r.control === "toggle" && <IosToggle on={state[i]} />}
                {r.control === "radio" && <Radio ios on={state[i]} />}
                {r.control === "link" && <Box color="#C4C4C7"><IoChevronForward size={18} /></Box>}
              </HStack>
            </HStack>
          ))}
        </Box>
        {s.footer && <Text fontSize="13px" color="#6D6D72" px="4" mt="2" lineHeight="1.35">{s.footer}</Text>}
      </Box>
    </MotionBox>
  );
};

// ---------- Face ID / Apple ID tasdig'i ----------
const FaceId = ({ s, onDone }) => {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const a = setTimeout(() => setOk(true), 900);
    const b = setTimeout(onDone, 1700);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [onDone]);
  return (
    <MotionBox w="170px" h="170px" rounded="28px" bg="app.sysSheet" backdropFilter="blur(30px)" display="flex" flexDirection="column" alignItems="center" justifyContent="center" gap="3"
      initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
      <Box color={ok ? "app.ok" : "app.sysIosBlue"} transition="color 200ms">{ok ? <IoCheckmarkCircle size={58} /> : <IoScan size={58} />}</Box>
      <Text fontSize="13px" fontWeight="600" textAlign="center" px="3">{ok ? s.body : s.title}</Text>
    </MotionBox>
  );
};

// ---------- Simulyatsiya ----------
const SystemSim = observer(({ spec }) => {
  const steps = spec.steps || spec.perm.sim || [];
  const [i, setI] = useState(0);
  const [complete, setComplete] = useState(false);
  const busy = useRef(-1);
  const step = steps[i];
  const ios = onboard.platform === "ios";

  // Oxirgi qadam bajarildi: dialog bo'lsa tizim o'zi ilovaga qaytaradi, sahifa bo'lsa foydalanuvchi o'zi qaytadi.
  const next = () => {
    if (busy.current === i) return;
    busy.current = i;
    const lastPage = steps.reduce((acc, x, k) => (x.type === "page" ? k : acc), -1);
    if (i < steps.length - 1) setI(i + 1);
    else if (lastPage >= 0) {
      // Sozlamalarda tasdiqlangach foydalanuvchi o'sha sahifada qoladi (kalit yoqilgan) va o'zi qaytadi.
      if (lastPage !== i) setI(lastPage);
      setComplete(true);
    } else setTimeout(() => onboard.closeOverlay(true), 250);
  };
  const pick = (b) => {
    if (busy.current === i) return;
    if (b.ok) setTimeout(next, 150);
    else {
      busy.current = i;
      // Sahifadan keyingi tasdiqlash dialogi rad etilsa — foydalanuvchi sozlamada qoladi.
      if (steps.slice(0, i).some((x) => x.type === "page")) setI(i - 1);
      else onboard.closeOverlay(false);
      setTimeout(() => { busy.current = -1; }, 0);
    }
  };
  const goApp = () => onboard.closeOverlay(complete);
  const back = () => {
    if (complete || i === 0) return goApp();
    const prev = steps.slice(0, i).map((x, k) => (x.type === "page" ? k : -1)).filter((k) => k >= 0).pop();
    if (prev === undefined) return goApp();
    busy.current = -1;
    setI(prev);
  };

  const pageIdx = steps.reduce((acc, x, k) => (x.type === "page" && k <= i ? k : acc), -1);
  const onPage = step?.type === "page";
  const Page = ios ? IosPage : AndroidPage;

  return (
    <Box position="absolute" inset="0" zIndex={300}>
      {pageIdx < 0 && (
        <MotionBox position="absolute" inset="0" bg="app.sysScrim" backdropFilter="blur(2px)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      )}
      <AnimatePresence>
        {pageIdx >= 0 && (
          <Page key={pageIdx} s={steps[pageIdx]} done={pageIdx < i || (onPage && complete)} onTarget={next} onBack={back} onReturn={goApp} />
        )}
      </AnimatePresence>
      {step && !onPage && (
        <Box position="absolute" inset="0" display="grid" placeItems="center" bg={pageIdx >= 0 ? "app.sysScrim" : "transparent"} zIndex={10}>
          <AnimatePresence mode="wait">
            {step.type === "faceid" ? (
              <FaceId key={i} s={step} onDone={next} />
            ) : ios ? (
              <IosDialog key={i} s={step} onPick={pick} />
            ) : (
              <AndroidDialog key={i} s={step} onPick={pick} />
            )}
          </AnimatePresence>
        </Box>
      )}
    </Box>
  );
});

export default SystemSim;
