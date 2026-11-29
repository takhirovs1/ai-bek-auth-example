import { Box, Text, VStack } from "@chakra-ui/react";
import { useNavigate } from "react-router";
import Button from "components/Button";

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <VStack h="100dvh" justify="center" gap="3" px="8" textAlign="center" bg="ab.bg" color="ab.text">
      <Text fontSize="48px">🧭</Text>
      <Text fontWeight="700" fontSize="20px">Sahifa topilmadi</Text>
      <Box w="240px"><Button onClick={() => navigate("/app")}>Ilovaga qaytish</Button></Box>
    </VStack>
  );
}
