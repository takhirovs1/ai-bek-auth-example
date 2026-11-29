import { Box, HStack, Text } from "@chakra-ui/react";
import { AnimatePresence, motion } from "framer-motion";
import { createPortal } from "react-dom";
import Icon from "components/Icon";

const MotionBox = motion.create(Box);

// iOS sheet: grabber, sarlavha + yopish (44pt), asosiy amallar pastda.
// Portal orqali ilova ildiziga chiqariladi — ekran ichidan ochilsa ham tab bar ustida turadi.
export default function Sheet({ open, onClose, title, children, ...props }) {
  const root = typeof document !== "undefined" ? document.getElementById("app-root") : null;
  const node = (
    <AnimatePresence>
      {open && (
        <Box key="sheet" position="absolute" inset="0" zIndex={300}>
          <MotionBox position="absolute" inset="0" bg="ab.scrim" onClick={onClose}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
          <MotionBox position="absolute" left="0" right="0" bottom="0" bg="ab.bg" roundedTop="16px" pb="calc(var(--sab) + 16px)" color="ab.text"
            maxH="90%" display="flex" flexDirection="column"
            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 34, stiffness: 360 }} {...props}>
            <Box w="36px" h="5px" rounded="full" bg="ab.stroke2" mx="auto" mt="2" />
            <HStack px="4" pt="2" pb="1" justify="space-between" minH="44px">
              <Text fontSize="20px" fontWeight="700">{title}</Text>
              <Box as="button" onClick={onClose} aria-label="Yopish" w="44px" h="44px" mr="-2" display="grid" placeItems="center" cursor="pointer">
                <Box w="30px" h="30px" rounded="full" bg="ab.surface2" color="ab.text2" display="grid" placeItems="center"><Icon name="x-outline" size={16} /></Box>
              </Box>
            </HStack>
            <Box flex="1" minH="0" overflowY="auto" className="no-scrollbar" px="4" pt="1">{children}</Box>
          </MotionBox>
        </Box>
      )}
    </AnimatePresence>
  );
  return root ? createPortal(node, root) : node;
}
