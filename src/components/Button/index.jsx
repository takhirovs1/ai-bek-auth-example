import { Box, Spinner } from "@chakra-ui/react";

// Yagona tugma (Apple HIG: katta tugma 50pt, radius 14, matn 17pt semibold). Barcha ekranlarda shu ishlatiladi.
const VARIANTS = {
  primary: { bg: "ab.primary", color: "ab.onPrimary", _active: { bg: "ab.primaryPressed" } },
  secondary: { bg: "ab.primarySoft", color: "ab.primary", _active: { opacity: 0.8 } },
  success: { bg: "ab.success", color: "white", _active: { opacity: 0.85 } },
  danger: { bg: "ab.error", color: "white", _active: { opacity: 0.85 } },
  tinted: { bg: "ab.surface", color: "ab.primary", _active: { bg: "ab.surface2" } },
  plain: { bg: "transparent", color: "ab.primary", _active: { opacity: 0.6 } },
};

export default function Button({ variant = "primary", size = "lg", loading, disabled, children, ...props }) {
  const v = VARIANTS[variant] || VARIANTS.primary;
  const h = size === "lg" ? "52px" : size === "md" ? "44px" : "36px";
  return (
    <Box as="button" type="button" disabled={disabled || loading} w={size === "lg" ? "full" : "auto"} h={h} minW="44px" px={size === "sm" ? "3.5" : "5"}
      rounded={size === "lg" ? "14px" : "full"} fontSize={size === "lg" ? "17px" : "15px"} fontWeight="600" letterSpacing="-0.2px"
      display="inline-flex" alignItems="center" justifyContent="center" gap="2" cursor="pointer" whiteSpace="nowrap" userSelect="none"
      transition="background 120ms, opacity 120ms, transform 120ms" _disabled={{ bg: "ab.surface2", color: "ab.text3", cursor: "default" }}
      {...v} {...props}>
      {loading ? <Spinner size="sm" /> : children}
    </Box>
  );
}
