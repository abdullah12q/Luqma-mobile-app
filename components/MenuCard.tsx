import { useCartStore } from "@/store/cart";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Platform, Text, TouchableOpacity } from "react-native";
import { MenuItem } from "../type";

export default function MenuCard({ item }: { item: MenuItem }) {
  const { addItem } = useCartStore();

  return (
    <TouchableOpacity
      className="menu-card"
      style={
        Platform.OS === "android" && { elevation: 10, shadowColor: "#878787" }
      }
      onPress={() => router.push(`/item/${item.$id}`)}
    >
      <Image
        source={{ uri: item.image_url }}
        style={{ width: 128, height: 128, position: "absolute", top: -40 }}
        contentFit="contain"
      />
      <Text
        className="mb-2 text-center base-bold text-dark-100"
        numberOfLines={1}
      >
        {item.name}
      </Text>
      <Text className="mb-4 text-gray-100 body-regular">
        From ${item.price}
      </Text>
      <TouchableOpacity
        onPress={() =>
          addItem({
            id: item.$id,
            name: item.name,
            price: item.price,
            image_url: item.image_url,
            customizations: [],
          })
        }
      >
        <Text className="paragraph-bold text-primary">+ Add to Cart</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}
