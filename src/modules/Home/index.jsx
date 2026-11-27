import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { IoBook, IoMic, IoQrCode, IoRefresh, IoShieldCheckmark, IoTime } from "react-icons/io5";
import Mascot from "components/Mascot";
import onboard from "store/onboard.store";

const IMG = "/aibek/images";

const Tile = ({ icon, title, sub, tone = "app.primary", bg = "app.primarySoft" }) => (
  <HStack bg="app.bubble" rounded="20px" p="4" gap="3" borderWidth="1px" borderColor="app.stroke">
    <Box w="44px" h="44px" rounded="14px" bg={bg} color={tone} display="grid" placeItems="center">{icon}</Box>
    <Box flex="1"><Text fontWeight="700" fontSize="15px">{title}</Text><Text fontSize="13px" color="app.hint">{sub}</Text></Box>
  </HStack>
);

const Restart = () => (
  <Box as="button" onClick={() => onboard.reset()} mx="auto" mt="2" display="flex" alignItems="center" gap="2" h="42px" px="4" rounded="full" bg="app.bubble"
    borderWidth="1px" borderColor="app.stroke" fontSize="13.5px" fontWeight="600" color="app.hint" cursor="pointer">
    <IoRefresh /> Demo'ni qayta boshlash
  </Box>
);

// Kirishdan keyingi bosh sahifa (mockup): faqat oqim qayerga olib kelishini ko'rsatadi.
const Home = observer(() => {
  const d = onboard.data;
  const child = d.child || { name: "Ali", grade: 5 };
  const isChild = d.role === "child";
  return (
    <Box h="full" overflowY="auto" className="no-scrollbar" bg="app.scaffold">
      <Box bg="app.primary" color="white" pt="calc(var(--sat) + 16px)" pb="6" px="5" roundedBottom="28px" position="relative" overflow="hidden">
        <Box position="absolute" w="260px" h="260px" rounded="full" bg="whiteAlpha.200" top="-120px" right="-80px" />
        <HStack position="relative" align="flex-end" justify="space-between">
          <Box pb="3">
            <Text fontSize="14px" color="whiteAlpha.800" fontWeight="500">Xush kelibsiz</Text>
            <Text fontSize="26px" fontWeight="700" letterSpacing="-0.4px">Salom, {isChild ? child.name : (d.name || "Siroj").split(" ")[0]}! 👋</Text>
            <Text mt="1" fontSize="13.5px" color="whiteAlpha.800">{isChild ? `${child.grade}-sinf · bugun 2 ta dars` : "Ota-ona hisobi"}</Text>
          </Box>
          <Box as="img" src={`${IMG}/${isChild ? "child_hello" : "welcome"}.webp`} alt="" h="120px" objectFit="contain" />
        </HStack>
      </Box>
      <VStack align="stretch" gap="3" px="4" py="4" pb="calc(var(--sab) + 24px)">
        {isChild ? (
          <>
            <Tile icon={<IoBook size={22} />} title="Bugungi dars: Matematika" sub="Kasrlarni qo'shish · 15 daqiqa" />
            <Tile icon={<IoMic size={22} />} title="AI-Bek bilan ovozli suhbat" sub="Uy vazifasini birga yechamiz" />
            <Tile icon={<IoShieldCheckmark size={22} />} title="Ota-ona nazorati yoqilgan" sub="Barcha ruxsatlar joyida" tone="app.ok" bg="app.okSoft" />
          </>
        ) : (
          <>
            <HStack bg="app.bubble" rounded="20px" p="4" gap="3" borderWidth="1px" borderColor="app.stroke">
              <Box as="img" src={`${IMG}/${child.gender === "girl" ? "child_girl_avatar" : "child_boy_avatar"}.png`} alt="" w="48px" h="48px" rounded="full" bg="app.primarySoft" />
              <Box flex="1"><Text fontWeight="700">{child.name} · {child.grade}-sinf</Text><Text fontSize="13px" color="app.warn" fontWeight="600">Telefon hali ulanmagan</Text></Box>
              <Box w="40px" h="40px" rounded="12px" bg="app.primarySoft" color="app.primary" display="grid" placeItems="center"><IoQrCode size={20} /></Box>
            </HStack>
            <Tile icon={<IoTime size={22} />} title="Ekran vaqti" sub="Ulangandan keyin statistika chiqadi" />
            <HStack bg="app.bubble" rounded="20px" p="4" gap="3" borderWidth="1px" borderColor="app.stroke">
              <Mascot size={44} ring={false} />
              <Box flex="1"><Text fontWeight="700" fontSize="15px">Savolingiz bormi?</Text><Text fontSize="13px" color="app.hint">AI-Bek'dan ovoz bilan so'rang</Text></Box>
            </HStack>
          </>
        )}
        <Restart />
      </VStack>
    </Box>
  );
});

export default Home;
