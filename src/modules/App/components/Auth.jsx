import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { IoBackspaceOutline } from "react-icons/io5";
import { useSendOtpMutation, useVerifyOtpMutation } from "api/services/auth.service";
import Button from "components/Button";
import Icon, { Img } from "components/Icon";
import { DEMO_OTP } from "config/runtime-config";
import appStore from "store/app.store";
import learn from "store/learn.store";

const MotionBox = motion.create(Box);
const OTP_LEN = DEMO_OTP.length;
const fmt = (d) => [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(" ");

const KEYS = [["1", ""], ["2", "ABC"], ["3", "DEF"], ["4", "GHI"], ["5", "JKL"], ["6", "MNO"], ["7", "PQRS"], ["8", "TUV"], ["9", "WXYZ"], ["", ""], ["0", ""], ["del", ""]];

// iOS raqamli klaviaturasi — butunlay pastki barmoq zonasida.
const Keypad = ({ onKey }) => (
  <Box display="grid" gridTemplateColumns="repeat(3, 1fr)" gap="1.5" px="1.5" pt="1.5" pb="calc(var(--sab) + 6px)" bg="ab.surface2">
    {KEYS.map(([k, sub]) =>
      !k ? <Box key="blank" /> : (
        <Box as="button" key={k} onClick={() => onKey(k)} h="50px" rounded="8px" bg={k === "del" ? "transparent" : "ab.surface"}
          boxShadow={k === "del" ? "none" : "0 1px 0 var(--chakra-colors-ab-stroke2)"} display="flex" flexDirection="column" alignItems="center"
          justifyContent="center" cursor="pointer" _active={{ bg: "ab.stroke" }} aria-label={k === "del" ? "O'chirish" : k}>
          {k === "del" ? <IoBackspaceOutline size={26} /> : (
            <>
              <Text fontSize="25px" lineHeight="1">{k}</Text>
              {sub && <Text fontSize="9px" fontWeight="700" letterSpacing="1.5px" color="ab.text2">{sub}</Text>}
            </>
          )}
        </Box>
      ),
    )}
  </Box>
);

// Telegram uslubidagi kirish: telefon → SMS kod → tayyor. Rol, til, ism, maktab so'ralmaydi.
const Auth = observer(() => {
  const [step, setStep] = useState("phone");
  const [digits, setDigits] = useState("");
  const [code, setCode] = useState("");
  const [timer, setTimer] = useState(59);
  const sendOtp = useSendOtpMutation({ onSuccess: () => setStep("otp") });
  const verify = useVerifyOtpMutation({
    onSuccess: (u) => {
      learn.signIn(u.phone);
      appStore.showToast("Xush kelibsiz! Barcha darslar ochildi");
    },
    onError: () => setCode(""),
  });
  const phone = `+998 ${fmt(digits)}`;

  const onKey = (k) => {
    const set = step === "phone" ? setDigits : setCode;
    const max = step === "phone" ? 9 : OTP_LEN;
    set((v) => (k === "del" ? v.slice(0, -1) : v.length < max ? v + k : v));
  };

  // SMS avtomatik o'qiladi (iOS kod taklifi / Android SMS Retriever) — demo: 1.2 s.
  useEffect(() => {
    if (step !== "otp") return undefined;
    const t = setInterval(() => setTimer((s) => Math.max(0, s - 1)), 1000);
    const auto = setTimeout(() => setCode(DEMO_OTP), 1200);
    return () => { clearInterval(t); clearTimeout(auto); };
  }, [step]);

  useEffect(() => {
    if (code.length === OTP_LEN && !verify.isPending) verify.mutate({ phone, code });
  }, [code]); // eslint-disable-line react-hooks/exhaustive-deps

  const back = () => (step === "otp" ? (setStep("phone"), setCode("")) : learn.closeAuth());

  return (
    <MotionBox position="absolute" inset="0" zIndex={250} bg="ab.bg" color="ab.text" display="flex" flexDirection="column"
      initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 36, stiffness: 340 }}>
      <HStack px="2" pt="var(--sat)" h="calc(var(--sat) + 44px)">
        <HStack as="button" onClick={back} h="44px" px="1" gap="0.5" color="ab.primary" cursor="pointer" aria-label="Orqaga">
          <Icon name="arrow_back" size={24} /><Text fontSize="17px">Orqaga</Text>
        </HStack>
      </HStack>

      <VStack flex="1" minH="0" px="6" pt="4" gap="0" textAlign="center">
        <Img src="app_icon.png" size={80} rounded="20px" />
        <Text mt="5" fontSize="28px" fontWeight="700" letterSpacing="-0.4px">{step === "phone" ? "Telefon raqamingiz" : "Tasdiqlash kodi"}</Text>
        <Text mt="2" fontSize="17px" color="ab.text2" lineHeight="1.4">
          {step === "phone" ? "SMS orqali kod yuboramiz" : `${phone} raqamiga ${OTP_LEN} xonali kod yuborildi`}
        </Text>

        {step === "phone" ? (
          <HStack mt="7" w="full" h="56px" px="4" gap="3" rounded="14px" bg="ab.surface" borderWidth="2px" borderColor={digits.length === 9 ? "ab.primary" : "ab.stroke"}>
            <Text fontSize="20px">🇺🇿</Text>
            <Text fontSize="20px" fontWeight="600" color="ab.text2">+998</Text>
            <Box w="1px" h="24px" bg="ab.stroke" />
            <Text fontSize="20px" fontWeight="600" color={digits ? "ab.text" : "ab.text3"}>{digits ? fmt(digits) : "90 123 45 67"}</Text>
          </HStack>
        ) : (
          <HStack mt="7" gap="2">
            {Array.from({ length: OTP_LEN }, (_, i) => (
              <Box key={i} w="46px" h="56px" rounded="12px" bg="ab.surface" borderWidth="2px" display="grid" placeItems="center" fontSize="24px" fontWeight="700"
                borderColor={verify.isPending ? "ab.success" : i === code.length ? "ab.primary" : "ab.stroke"}>{code[i] || ""}</Box>
            ))}
          </HStack>
        )}
        {step === "otp" && (
          <Text mt="4" fontSize="15px" color={verify.isError ? "ab.error" : "ab.text2"}>
            {verify.isError ? "Kod noto'g'ri" : timer ? `Qayta yuborish 0:${String(timer).padStart(2, "0")}` : "Kodni qayta yuborish"}
          </Text>
        )}
      </VStack>

      {step === "phone" && (
        <Box px="4" pb="3">
          <Button disabled={digits.length !== 9} loading={sendOtp.isPending} onClick={() => sendOtp.mutate({ phone })}>Kod olish</Button>
          <Text mt="2" fontSize="12px" color="ab.text3" textAlign="center">Davom etib, foydalanish shartlariga rozilik bildirasiz</Text>
        </Box>
      )}
      <Keypad onKey={onKey} />
    </MotionBox>
  );
});

export default Auth;
