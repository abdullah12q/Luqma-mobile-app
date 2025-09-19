import { images } from "@/constants";
import { useCartStore } from "@/store/cart";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";

export default function CartButton() {
  const { getTotalItems } = useCartStore();
  const totalCartItems = getTotalItems();

  return (
    <TouchableOpacity className="cart-btn" onPress={() => router.push("/cart")}>
      <Image
        source={images.bag}
        style={{ width: 20, height: 20 }}
        contentFit="contain"
      />

      {totalCartItems > 0 && (
        <View className="cart-badge">
          <Text className="text-white small-bold">{totalCartItems}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}
