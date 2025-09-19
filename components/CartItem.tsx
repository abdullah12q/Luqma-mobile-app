import { images } from "@/constants";
import { useCartStore } from "@/store/cart";
import { CartItemType } from "@/type";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";

export default function CartItem({ item }: { item: CartItemType }) {
  const { increaseQty, decreaseQty, removeItem } = useCartStore();

  const hasCustomizations =
    item.customizations && item.customizations.length > 0;

  return (
    <TouchableOpacity
      className="cart-item"
      onPress={() => router.push(`/item/${item.id}`)}
    >
      <View className="flex-row items-center gap-x-3">
        <View className="cart-item__image">
          <Image
            source={{ uri: item.image_url }}
            style={{ width: "80%", height: "80%", borderRadius: 8 }}
            contentFit="cover"
          />
        </View>

        <View>
          <Text className="base-bold text-dark-100">{item.name}</Text>
          <Text className="mt-1 paragraph-bold text-primary">
            ${(item.price * item.quantity!).toFixed(2)} ({item.price} x{" "}
            {item.quantity})
          </Text>

          {hasCustomizations && (
            <View className="mt-1">
              {item.customizations!.map((c) => (
                <Text key={c.$id} className="text-xs text-gray-100">
                  + {c.name} (${c.price})
                  {c.quantity > 1 ? ` x ${c.quantity}` : ""}
                </Text>
              ))}
            </View>
          )}

          <View className="flex-row items-center mt-2 gap-x-4">
            <TouchableOpacity
              onPress={() => decreaseQty(item.id, item.customizations!)}
              className="cart-item__actions"
            >
              <Image
                source={images.minus}
                style={{ width: "50%", height: "50%" }}
                contentFit="contain"
                tintColor="#FF9C01"
              />
            </TouchableOpacity>

            <Text className="base-bold text-dark-100">{item.quantity}</Text>

            <TouchableOpacity
              onPress={() => increaseQty(item.id, item.customizations!)}
              className="cart-item__actions"
            >
              <Image
                source={images.plus}
                style={{ width: "50%", height: "50%" }}
                contentFit="contain"
                tintColor="#FF9C01"
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <TouchableOpacity
        onPress={() => removeItem(item.id, item.customizations!)}
        className="flex-center"
      >
        <Image
          source={images.trash}
          style={{ width: 20, height: 20 }}
          contentFit="contain"
        />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}
