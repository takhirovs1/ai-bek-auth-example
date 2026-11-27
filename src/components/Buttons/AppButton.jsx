import { Box } from "@chakra-ui/react";

// AI-Bek mobil ilovasidagi CustomButton (core/widget/button/custom_button.dart):
// balandligi 44, radius 16, Inter 600 16px. primary — ko'k fon; secondary — och ko'k fon, ko'k matn; ghost — fonsiz.
const VARIANTS = {
  primary: { bg: "app.primary", color: "white", _active: { bg: "brand.600" } },
  secondary: { bg: "app.primarySoft", color: "app.primary", _active: { bg: "brand.200" } },
  neutral: { bg: "app.scaffold", color: "app.text", _active: { bg: "app.stroke" } },
  ghost: { bg: "transparent", color: "app.hint", _active: { bg: "app.scaffold" } },
};

export default function AppButton({ variant = "primary", children, disabled, ...props }) {
  const v = VARIANTS[variant] || VARIANTS.primary;
  return (
    <Box as="button" type="button" disabled={disabled} w="full" h="44px" px="5" rounded="16px" fontSize="16px" fontWeight="600" lineHeight="1"
      display="flex" alignItems="center" justifyContent="center" gap="2" cursor={disabled ? "default" : "pointer"} whiteSpace="nowrap"
      transition="background 140ms, transform 120ms" _disabled={{ bg: "app.stroke", color: "app.hint" }}
      {...v} {...props}>
      {children}
    </Box>
  );
}
