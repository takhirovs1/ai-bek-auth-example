import { Box, HStack, Text } from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useState } from "react";
import { IoCheckmark } from "react-icons/io5";
import Icon, { Img } from "components/Icon";
import { Group, Row } from "components/List";
import { Badge } from "components/Progress";
import Sheet from "components/Sheet";
import family from "store/family.store";
import { childInfo } from "./data";

export const ChildAvatar = ({ info, size = 44, ring }) => (
  <Box w={`${size}px`} h={`${size}px`} minW={`${size}px`} rounded="full" bg={info.avatarBg} overflow="hidden" position="relative"
    boxShadow={ring ? "0 0 0 3px var(--chakra-colors-ab-bg), 0 0 0 5px var(--chakra-colors-ab-primary)" : "none"}>
    <Img src={info.avatar} size={size} />
  </Box>
);

export const ParentAvatar = ({ size = 40 }) => (
  <Box w={`${size}px`} h={`${size}px`} minW={`${size}px`} rounded="full" bg="ab.success" color="white" display="grid" placeItems="center"
    fontSize={`${size * 0.4}px`} fontWeight="700" bgImage="linear-gradient(135deg, #47CD89 0%, #17B26A 100%)">
    {family.parent.first[0]}{family.parent.last[0]}
  </Box>
);

export const ProBadge = ({ info }) => (info.pro
  ? <Badge tone="warning">👑 Pro</Badge>
  : info.trial ? <Badge tone="info">Sinov</Badge> : <Badge tone="neutral">Bepul</Badge>);

// Bolani tanlash (Darslik, AI, Ilovalar): kapsula → ro'yxat.
export const ChildPicker = observer(({ value = family.childId, onChange = (id) => family.selectChild(id) }) => {
  const [open, setOpen] = useState(false);
  const info = childInfo(value);
  return (
    <>
      <HStack as="button" onClick={() => setOpen(true)} className="liquid" h="44px" pl="1" pr="3" gap="2" rounded="full" cursor="pointer" _active={{ transform: "scale(0.96)" }}>
        <ChildAvatar info={info} size={34} />
        <Text fontSize="15px" fontWeight="600" maxW="110px" truncate>{info.name}</Text>
        <Icon name="chevron-down" size={16} />
      </HStack>
      <Sheet open={open} onClose={() => setOpen(false)} title="Farzandni tanlang">
        <Group mb="2">
          {family.children.map((c) => {
            const i = childInfo(c.id);
            return (
              <Row key={c.id} icon={<ChildAvatar info={i} size={32} />} iconBg="transparent" title={i.name} sub={`${i.grade}-sinf · ${i.school}`} chevron={false}
                onClick={() => { onChange(c.id); setOpen(false); }}
                right={c.id === value ? <Box color="ab.primary"><IoCheckmark size={22} /></Box> : null} />
            );
          })}
        </Group>
      </Sheet>
    </>
  );
});
