import { Box, Spinner } from "@chakra-ui/react";

export default function PrimaryButton({ children, loading, disabled, ...props }) {
  return (
    <Box
      as="button"
      type="button"
      h="50px"
      px="6"
      w="full"
      rounded="full"
      className="glass-tint"
      color="white"
      fontWeight="600"
      fontSize="17px"
      letterSpacing="-0.4px"
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      gap="2"
      cursor="pointer"
      transition="transform var(--dur-cut) var(--ease-dolly), background var(--dur-quick), opacity var(--dur-quick)"
      _hover={{ filter: "brightness(1.08)" }}
      _active={{ transform: "scale(0.98)" }}
      _disabled={{ opacity: 0.45, cursor: "not-allowed", transform: "none" }}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Spinner size="sm" /> : children}
    </Box>
  );
}
