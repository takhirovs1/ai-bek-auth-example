import { Box } from "@chakra-ui/react";

// AI-Bek mobil ilovasining SVG ikonkalari (assets/icons) — CSS mask orqali, rang `color` dan olinadi.
export default function Icon({ name, size = 24, color = "currentColor", ...props }) {
  const url = `url("/aibek/icons/${name}.svg")`;
  return (
    <Box as="span" display="inline-block" flexShrink={0} w={`${size}px`} h={`${size}px`} bg={color} aria-hidden
      css={{ maskImage: url, WebkitMaskImage: url, maskSize: "contain", WebkitMaskSize: "contain", maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat", maskPosition: "center", WebkitMaskPosition: "center" }}
      {...props} />
  );
}

// Rangli rasm-ikonka (coin, bolt, crown …) — maskasiz.
export function Img({ src, size = 24, ...props }) {
  return <Box as="img" src={`/aibek/images/${src}`} alt="" w={`${size}px`} h={`${size}px`} objectFit="contain" flexShrink={0} draggable={false} {...props} />;
}
