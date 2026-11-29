import { Box, HStack, Text } from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import Button from "components/Button";
import Icon, { Img } from "components/Icon";
import { Chip } from "components/Progress";
import learn from "store/learn.store";

// Navigatsiya paneli o'ngida: streak va tangalar (faqat ma'lumot).
export const Stats = observer(() => (
  <HStack gap="1.5" pr="2">
    <Chip emoji="🔥" value={learn.streak} />
    <Chip img="coin.png" value={learn.coins} />
  </HStack>
));

// Mehmon rejimi banneri: nechta bepul imkoniyat qoldi + "Kirish".
export const GuestBanner = observer(({ kind = "lessons", ...props }) => {
  if (!learn.isGuest) return null;
  const left = kind === "ai" ? learn.aiLeft : learn.lessonsLeft;
  return (
    <HStack mx="4" p="3" pl="3.5" gap="3" rounded="16px" bg="ab.surface" {...props}>
      <Box w="40px" h="40px" minW="40px" rounded="full" bg="ab.primarySoft" color="ab.primary" display="grid" placeItems="center">
        <Icon name={kind === "ai" ? "star" : "book-opened"} size={22} />
      </Box>
      <Box flex="1" minW="0">
        <Text fontSize="15px" fontWeight="600">{kind === "ai" ? `${left} ta bepul savol qoldi` : `${left} ta bepul dars qoldi`}</Text>
        <Text fontSize="13px" color="ab.text2">Mehmon rejimi</Text>
      </Box>
      <Button size="md" variant="secondary" onClick={() => learn.askLogin("generic")}>Kirish</Button>
    </HStack>
  );
});

// Rangli darslik belgisi: rasm yoki emoji.
export const BookArt = ({ book, size = 64 }) => (
  <Box w={`${size}px`} h={`${size}px`} minW={`${size}px`} rounded={`${size * 0.28}px`} bg={book.soft} display="grid" placeItems="center" overflow="hidden">
    {book.img ? <Img src={book.img} size={size * 0.86} /> : <Text fontSize={`${size * 0.5}px`} lineHeight="1">{book.emoji}</Text>}
  </Box>
);
