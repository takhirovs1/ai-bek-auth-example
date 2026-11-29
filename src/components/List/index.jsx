import { Box, HStack, Text } from "@chakra-ui/react";
import Icon from "components/Icon";

// iOS "inset grouped" ro'yxat: sarlavha, oq guruh, qatorlar orasida ingichka chiziq.
export function Section({ title, action, children, ...props }) {
  return (
    <Box mx="4" mt="6" {...props}>
      {(title || action) && (
        <HStack justify="space-between" mb="2" px="1" minH="28px">
          <Text fontSize="20px" fontWeight="700" letterSpacing="-0.3px">{title}</Text>
          {action}
        </HStack>
      )}
      {children}
    </Box>
  );
}

export function Group({ children, ...props }) {
  return (
    <Box rounded="16px" bg="ab.surface" overflow="hidden" css={{ "& > *:not(:last-child)": { borderBottom: "0.5px solid var(--chakra-colors-ab-separator)" } }} {...props}>
      {children}
    </Box>
  );
}

// Qator: chap ikonka (rangli kvadrat), sarlavha / izoh, o'ng qiymat, chevron. Balandligi ≥ 56pt.
export function Row({ icon, iconBg = "ab.primary", title, sub, value, right, onClick, chevron = !!onClick, danger, ...props }) {
  return (
    <HStack as={onClick ? "button" : "div"} onClick={onClick} w="full" minH="56px" px="4" py="2.5" gap="3" textAlign="left"
      cursor={onClick ? "pointer" : "default"} _active={onClick ? { bg: "ab.surface2" } : {}} {...props}>
      {icon && (
        <Box w="32px" h="32px" minW="32px" rounded="9px" bg={iconBg} color="white" display="grid" placeItems="center">
          {typeof icon === "string" ? <Icon name={icon} size={19} /> : icon}
        </Box>
      )}
      <Box flex="1" minW="0">
        <Text fontSize="17px" color={danger ? "ab.error" : "ab.text"} truncate>{title}</Text>
        {sub && <Text fontSize="13px" color="ab.text2" truncate>{sub}</Text>}
      </Box>
      {value != null && <Text fontSize="15px" color="ab.text3" truncate maxW="45%">{value}</Text>}
      {right}
      {chevron && <Icon name="chevron-right" size={18} color="ab.text3" />}
    </HStack>
  );
}

// Kartochka — bir xil radius va fon.
export function Card({ children, ...props }) {
  return <Box rounded="20px" bg="ab.surface" p="4" {...props}>{children}</Box>;
}
