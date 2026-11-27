import { Box } from "@chakra-ui/react";

// AI-Bek belgisi (vaqtinchalik): "B" harfi.
export function BMark({ size = 24, color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden>
      <path d="M20 10h16a11 11 0 0 1 0 22H20zM20 32h19a11 11 0 0 1 0 22H20z" stroke={color} strokeWidth="8" strokeLinejoin="round" />
    </svg>
  );
}

export default function Logo({ size = 40, glow, ...props }) {
  return (
    <Box
      w={`${size}px`}
      h={`${size}px`}
      rounded={`${size * 0.28}px`}
      display="grid"
      placeItems="center"
      color="white"
      bg="#0A0A0B"
      bgImage="linear-gradient(160deg, #2A2A2E 0%, #0A0A0B 60%)"
      boxShadow={glow ? "0 14px 40px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.25)" : "inset 0 1px 0 rgba(255,255,255,0.2)"}
      css={{ "html.dark &": { outline: "1px solid rgba(255,255,255,0.18)", outlineOffset: "-1px" } }}
      {...props}
    >
      <BMark size={size * 0.6} />
    </Box>
  );
}
