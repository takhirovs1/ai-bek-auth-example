import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { AnimatePresence, motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import { useEffect, useRef, useState } from "react";
import { IoArrowUp, IoBackspaceOutline, IoChatbubbles, IoMic, IoPlaySkipForward } from "react-icons/io5";
import AppButton from "components/Buttons/AppButton";
import { Wave } from "components/Mascot";
import onboard from "store/onboard.store";

const MotionBox = motion.create(Box);
const ease = [0.22, 1, 0.36, 1];

// ---------- Umumiy ----------
// Matn maydoni ichidagi o'ng tugma: bo'sh bo'lsa mikrofon (ovoz bilan javob), yozilgan bo'lsa yuborish.
const FieldAction = observer(({ ok, onSend }) => {
  const canVoice = onboard.micAllowed && !!onboard.input?.voice;
  if (!ok && canVoice)
    return (
      <Box as="button" aria-label="Ovoz bilan javob berish" onClick={() => onboard.listen()} w="36px" h="36px" minW="36px" rounded="full" display="grid" placeItems="center"
        bg="app.primarySoft" color="app.primary" cursor="pointer">
        <IoMic size={19} />
      </Box>
    );
  return (
    <Box as="button" aria-label="Yuborish" onClick={onSend} disabled={!ok} w="36px" h="36px" minW="36px" rounded="full" display="grid" placeItems="center"
      bg={ok ? "app.primary" : "app.stroke"} color="white" cursor={ok ? "pointer" : "default"} transition="background 160ms">
      <IoArrowUp size={19} />
    </Box>
  );
});

const Field = ({ children, focused }) => (
  <HStack flex="1" minW="0" h="48px" pl="3" pr="1.5" gap="2" rounded="16px" bg="app.scaffold" borderWidth="1.5px" borderColor={focused ? "app.primary" : "transparent"} transition="border-color 160ms">
    {children}
  </HStack>
);

// autoFocus mockup (iframe) ichida tashqi sahifani ham aylantirib yuboradi — preventScroll bilan fokus beramiz.
const useFocus = () => {
  const ref = useRef(null);
  useEffect(() => {
    const t = setTimeout(() => ref.current?.focus({ preventScroll: true }), 60);
    return () => clearTimeout(t);
  }, []);
  return ref;
};

const inputCss = { flex: 1, minWidth: 0, height: "100%", border: 0, outline: "none", background: "transparent", fontSize: 16, fontFamily: "inherit", color: "inherit" };

// Tugmali savollarda ham ovoz bilan javob berish mumkin (mikrofonga ruxsat berilgan bo'lsa).
const SpeakHint = observer(() =>
  onboard.micAllowed && onboard.input?.voice ? (
    <Box as="button" onClick={() => onboard.listen()} mx="auto" mt="2" display="flex" alignItems="center" gap="1.5" h="32px" px="3" rounded="full"
      color="app.primary" fontSize="13px" fontWeight="600" cursor="pointer" _hover={{ bg: "app.primaryGhost" }}>
      <IoMic size={15} /> yoki gapirib javob bering
    </Box>
  ) : null,
);

// ---------- Tanlov ----------
const Choices = ({ q }) => (
  <Box>
    <ChoiceList q={q} />
    <SpeakHint />
  </Box>
);

const ChoiceList = ({ q }) => {
  const pick = (o) => onboard.answer(o.value, q.labelFor ? q.labelFor(o.value) : `${o.emoji ? `${o.emoji} ` : ""}${o.label}`);
  if (q.layout === "grid")
    return (
      <Box display="grid" gridTemplateColumns="repeat(6, 1fr)" gap="2">
        {q.options.map((o) => (
          <Box as="button" key={o.value} onClick={() => pick(o)} h="44px" rounded="12px" bg="app.scaffold" fontWeight="600" fontSize="16px" cursor="pointer"
            _hover={{ bg: "app.primarySoft", color: "app.primary" }} _active={{ bg: "app.primarySoft" }} transition="all 120ms">
            {o.label}
          </Box>
        ))}
      </Box>
    );
  if (q.layout === "cards")
    return (
      <HStack gap="2" align="stretch">
        {q.options.map((o) => (
          <Box as="button" key={String(o.value)} onClick={() => pick(o)} flex="1" p="3" rounded="16px" bg="app.scaffold" borderWidth="1.5px" borderColor="transparent"
            cursor="pointer" textAlign="center" _hover={{ borderColor: "app.primary", bg: "app.primaryGhost" }} _active={{ bg: "app.primarySoft" }} transition="all 140ms">
            {o.img && <Box as="img" src={o.img} alt="" w="60px" h="60px" rounded="full" mx="auto" objectFit="cover" bg="app.primarySoft" />}
            <Text mt="2" fontWeight="600" fontSize="15px">{o.label}</Text>
            {o.sub && <Text fontSize="12px" color="app.hint" mt="0.5">{o.sub}</Text>}
          </Box>
        ))}
      </HStack>
    );
  // Tavsiya etilgan javob bo'lsa — mobil ilovadagidek: asosiy tugma, ostida ikkinchi darajali.
  if (q.options.some((o) => o.primary))
    return (
      <VStack gap="2" align="stretch">
        {[...q.options].sort((x, y) => Number(!!y.primary) - Number(!!x.primary)).map((o) => (
          <AppButton key={String(o.value)} variant={o.primary ? "primary" : "neutral"} onClick={() => pick(o)}>{o.label}</AppButton>
        ))}
      </VStack>
    );
  // Teng qiymatli variantlar — bir qatorda, bir xil kenglikda.
  return (
    <Box display="grid" gridTemplateColumns={`repeat(${q.options.length}, 1fr)`} gap="2">
      {q.options.map((o) => (
        <AppButton key={String(o.value)} variant="neutral" px="2" onClick={() => pick(o)}>
          {o.emoji && <span aria-hidden>{o.emoji}</span>}{o.label}
        </AppButton>
      ))}
    </Box>
  );
};

// ---------- Telefon ----------
const fmtPhone = (digits) => {
  const d = digits.slice(0, 9);
  return [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(" ");
};

const PhoneInput = () => {
  const [digits, setDigits] = useState("");
  const [focus, setFocus] = useState(true);
  const ref = useFocus();
  const ok = digits.length === 9;
  const send = () => ok && onboard.answer(`+998 ${fmtPhone(digits)}`, `+998 ${fmtPhone(digits)}`);
  return (
    <Box>
      <HStack gap="2">
        <Field focused={focus}>
          <HStack gap="1.5" pr="2" borderRightWidth="1px" borderColor="app.stroke" h="24px">
            <img src="/aibek/icons/flag_uz.svg" alt="" style={{ width: 20, height: 20, borderRadius: 10 }} />
            <Text fontWeight="600" fontSize="16px">+998</Text>
          </HStack>
          <input ref={ref} inputMode="numeric" aria-label="Telefon raqam" placeholder="90 123 45 67" value={fmtPhone(digits)} style={inputCss}
            onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
            onChange={(e) => setDigits(e.target.value.replace(/\D/g, "").slice(0, 9))} onKeyDown={(e) => e.key === "Enter" && send()} />
          <FieldAction ok={ok} onSend={send} />
        </Field>
      </HStack>
      <Text mt="2" fontSize="11.5px" color="app.hint" textAlign="center" lineHeight="1.4">
        Davom etish orqali <Box as="span" color="app.primary" fontWeight="600">shaxsiy ma'lumotlarni qayta ishlash siyosatiga</Box> rozilik bildirasiz
      </Text>
    </Box>
  );
};

// ---------- SMS kod (avto-to'ldirish bilan) ----------
const DEMO_CODE = "482913";
const OtpInput = observer(({ q }) => {
  const [code, setCode] = useState("");
  const [banner, setBanner] = useState(false);
  const [left, setLeft] = useState(59);
  const [checking, setChecking] = useState(false);
  const hidden = useFocus();

  useEffect(() => {
    const t1 = setTimeout(() => setBanner(true), 1800);
    const tick = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => { clearTimeout(t1); clearInterval(tick); };
  }, []);

  useEffect(() => {
    if (!banner) return;
    let i = 0;
    const t = setInterval(() => {
      i += 1;
      setCode(DEMO_CODE.slice(0, i));
      if (i >= 6) clearInterval(t);
    }, 110);
    const hide = setTimeout(() => setBanner(false), 2600);
    return () => { clearInterval(t); clearTimeout(hide); };
  }, [banner]);

  useEffect(() => {
    if (code.length !== 6) return undefined;
    setChecking(true);
    const t = setTimeout(() => onboard.answer(code, `Kod: ${code.slice(0, 3)} ${code.slice(3)}`), 650);
    return () => clearTimeout(t);
  }, [code]);

  return (
    <Box onClick={() => hidden.current?.focus({ preventScroll: true })}>
      <AnimatePresence>
        {banner && (
          <MotionBox position="fixed" top="calc(var(--sat) + 4px)" left="10px" right="10px" zIndex={400} className="glass" rounded="22px" px="3.5" py="3"
            initial={{ y: -90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -90, opacity: 0 }} transition={{ type: "spring", damping: 26, stiffness: 300 }}>
            <HStack gap="2.5" align="flex-start">
              <Box w="38px" h="38px" minW="38px" rounded="10px" bg="app.ok" color="white" display="grid" placeItems="center"><IoChatbubbles size={20} /></Box>
              <Box flex="1" minW="0">
                <HStack justify="space-between"><Text fontSize="13px" fontWeight="700">Xabarlar · AI-BEK</Text><Text fontSize="12px" color="app.hint">hozir</Text></HStack>
                <Text fontSize="13.5px">AI-BEK tasdiqlash kodi: <b>{DEMO_CODE}</b>. Kodni hech kimga bermang.</Text>
              </Box>
            </HStack>
          </MotionBox>
        )}
      </AnimatePresence>
      <input ref={hidden} inputMode="numeric" autoComplete="one-time-code" aria-label="SMS kod" value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
        style={{ position: "absolute", opacity: 0, width: 1, height: 1, pointerEvents: "none" }} />
      <HStack gap="2" justify="center">
        {Array.from({ length: 6 }, (_, i) => {
          const filled = !!code[i];
          const active = i === code.length && !checking;
          return (
            <Box key={i} w="46px" h="54px" rounded="14px" display="grid" placeItems="center" fontSize="22px" fontWeight="700"
              bg={checking ? "app.okSoft" : "app.scaffold"} color={checking ? "app.ok" : "app.text"}
              borderWidth="1.5px" borderColor={active ? "app.primary" : filled ? "app.stroke" : "transparent"} transition="all 160ms">
              {code[i] || ""}
            </Box>
          );
        })}
      </HStack>
      <Text mt="3" textAlign="center" fontSize="13px" color={checking ? "app.ok" : "app.hint"} fontWeight="500">
        {checking ? "Tekshirilmoqda…" : left > 0 ? `Kodni qayta yuborish: 0:${String(left).padStart(2, "0")}` : "Kodni qayta yuborish"}
      </Text>
      <Text mt="1" textAlign="center" fontSize="11.5px" color="app.subtle">SMS kelganda kod avtomatik to'ldiriladi · {q.phone}</Text>
    </Box>
  );
});

// ---------- Matn ----------
const TextInput = observer(({ q }) => {
  const [v, setV] = useState("");
  const [focus, setFocus] = useState(true);
  const ref = useFocus();
  const ok = v.trim().length >= (q.min || 1);
  const send = () => ok && onboard.answer(v.trim(), v.trim());
  return (
    <Field focused={focus}>
        <input ref={ref} aria-label={q.placeholder} placeholder={q.placeholder} value={v} style={inputCss}
          onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} />
        <FieldAction ok={ok} onSend={send} />
    </Field>
  );
});

// ---------- PIN ----------
const PinInput = observer(({ q }) => {
  const [pin, setPin] = useState("");
  useEffect(() => {
    if (pin.length !== 6) return;
    const t = setTimeout(() => onboard.answer(pin, q.step === "confirm" ? "●●●●●● ✓" : "●●●●●●"), 280);
    return () => clearTimeout(t);
  }, [pin, q.step]);
  const press = (k) => setPin((p) => (k === "del" ? p.slice(0, -1) : p.length < 6 ? p + k : p));
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];
  return (
    <Box>
      <HStack justify="center" gap="3" mb="3">
        {Array.from({ length: 6 }, (_, i) => (
          <Box key={i} w="14px" h="14px" rounded="full" bg={i < pin.length ? "app.primary" : "app.stroke"} transition="background 120ms" />
        ))}
      </HStack>
      <Box display="grid" gridTemplateColumns="repeat(3, 1fr)" gap="1.5">
        {keys.map((k, i) =>
          k === "" ? <Box key={i} /> : (
            <Box as="button" key={i} aria-label={k === "del" ? "O'chirish" : k} onClick={() => press(k)} h="48px" rounded="14px" bg={k === "del" ? "transparent" : "app.scaffold"}
              fontSize="21px" fontWeight="600" display="grid" placeItems="center" cursor="pointer" _active={{ bg: "app.primarySoft" }}>
              {k === "del" ? <IoBackspaceOutline size={24} /> : k}
            </Box>
          ),
        )}
      </Box>
    </Box>
  );
});

// ---------- Harakat tugmasi ----------
const ActionInput = observer(({ q }) => (
  <Box>
    {q.hint && <Text fontSize="13px" color="app.hint" textAlign="center" mb="3" lineHeight="1.4">{q.hint}</Text>}
    <VStack gap="2" align="stretch">
      <AppButton onClick={() => onboard.answer("go", null)}>{q.primary}</AppButton>
      {q.secondary && <AppButton variant="neutral" onClick={() => onboard.answer("later", q.secondary)}>{q.secondary}</AppButton>}
    </VStack>
    <SpeakHint />
  </Box>
));

// ---------- Maktab (ixtiyoriy) ----------
const REGIONS = {
  "Toshkent shahri": { "Yunusobod tumani": ["110-maktab", "274-maktab", "Prezident maktabi"], "Chilonzor tumani": ["45-maktab", "251-maktab"] },
  "Samarqand viloyati": { "Samarqand shahri": ["12-maktab", "37-maktab"] },
};
const Select = ({ label, value, options, onChange }) => (
  <Box flex="1" minW="0">
    <Text fontSize="11.5px" color="app.hint" fontWeight="600" mb="1">{label}</Text>
    <Box as="select" value={value} onChange={(e) => onChange(e.target.value)} w="full" h="44px" px="2.5" rounded="12px" bg="app.scaffold" border="0" fontSize="14px" fontWeight="500" fontFamily="inherit" color="app.text">
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </Box>
  </Box>
);
const SchoolInput = () => {
  const [region, setRegion] = useState("Toshkent shahri");
  const districts = Object.keys(REGIONS[region]);
  const [district, setDistrict] = useState(districts[0]);
  const schools = REGIONS[region][district] || REGIONS[region][districts[0]];
  const [school, setSchool] = useState(schools[0]);
  return (
    <Box>
      <HStack gap="2">
        <Select label="Hudud" value={region} options={Object.keys(REGIONS)} onChange={(r) => { setRegion(r); const d = Object.keys(REGIONS[r])[0]; setDistrict(d); setSchool(REGIONS[r][d][0]); }} />
        <Select label="Tuman" value={district} options={districts} onChange={(d) => { setDistrict(d); setSchool(REGIONS[region][d][0]); }} />
      </HStack>
      <Box mt="2"><Select label="Maktab" value={school} options={schools} onChange={setSchool} /></Box>
      <VStack mt="4" gap="2" align="stretch">
        <AppButton onClick={() => onboard.answer(school, `${school}, ${district}`)}>Tasdiqlash</AppButton>
        <AppButton variant="neutral" onClick={() => onboard.answer(null, "Keyinroq")}>Keyinroq</AppButton>
      </VStack>
    </Box>
  );
};

const INPUTS = { choices: Choices, phone: PhoneInput, otp: OtpInput, text: TextInput, pin: PinInput, action: ActionInput, school: SchoolInput };

// ---------- Pastki panel ----------
const InputDock = observer(() => {
  const q = onboard.input;
  const Input = q ? INPUTS[q.type] : null;
  const mode = onboard.listening ? "listen" : Input ? "input" : onboard.speaking ? "speak" : "idle";
  return (
    <Box position="relative" zIndex={6} bg="app.bubble" roundedTop="24px" boxShadow="0 -4px 16px rgba(0,0,0,0.08)" px="4" pt="4" pb="calc(var(--sab) + 16px)">
      <AnimatePresence mode="wait" initial={false}>
        {mode === "listen" && (
          <MotionBox key="listen" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease }}
            display="flex" flexDirection="column" alignItems="center" gap="2" py="2">
            <Wave bars={28} h={34} />
            <Text fontSize="13.5px" color="app.primary" fontWeight="600">Tinglayapman… gapiring</Text>
          </MotionBox>
        )}
        {mode === "input" && (
          <MotionBox key={q.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.28, ease }}>
            <Input q={q} />
          </MotionBox>
        )}
        {mode === "speak" && (
          <MotionBox key="speak" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <HStack gap="3" h="44px">
              <Box flex="1" overflow="hidden"><Wave bars={34} h={30} /></Box>
              <Box as="button" onClick={() => onboard.skipSpeech()} h="38px" px="3" rounded="full" bg="app.scaffold" display="flex" alignItems="center" gap="1.5"
                fontSize="13px" fontWeight="600" color="app.hint" cursor="pointer">
                <IoPlaySkipForward /> O'tkazish
              </Box>
            </HStack>
          </MotionBox>
        )}
        {mode === "idle" && (
          <MotionBox key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} h="44px" display="flex" alignItems="center" justifyContent="center">
            <Wave bars={20} h={18} active={false} color="app.stroke" />
          </MotionBox>
        )}
      </AnimatePresence>
    </Box>
  );
});

export default InputDock;
