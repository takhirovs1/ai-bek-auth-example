import { Text, VStack } from "@chakra-ui/react";
import { useNavigate } from "react-router";
import PrimaryButton from "components/Buttons/PrimaryButton";

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <VStack h="full" justify="center" gap="3" px="8" textAlign="center">
      <Text fontSize="48px">🧭</Text>
      <Text fontWeight="800" fontSize="20px">Sahifa topilmadi</Text>
      <PrimaryButton w="auto" onClick={() => navigate("/app")}>Bosh sahifaga qaytish</PrimaryButton>
    </VStack>
  );
}
