import CartButton from "@/components/CartButton";
import CustomizationCard from "@/components/CustomizationCard";
import { images } from "@/constants";
import { getMenuItem } from "@/lib/appwrite";
import { useCartStore } from "@/store/cart";
import { CartCustomization } from "@/type";
import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ItemDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { addItem, increaseQty, decreaseQty } = useCartStore();

  const [appliedCustomizations, setAppliedCustomizations] = useState<
    CartCustomization[]
  >([]);

  const [itemQuantity, setItemQuantity] = useState<number>(1);

  const { data: item, isPending } = useQuery({
    queryKey: ["item", id],
    queryFn: () => getMenuItem(id),
  });

  const toppings = item?.customizations?.filter((c) => c.type === "topping");

  const sides = item?.customizations?.filter((c) => c.type === "side");

  function addCustomization(customization: CartCustomization) {
    setAppliedCustomizations((prev) => {
      const existing = prev.find((c) => c.$id === customization.$id);
      if (existing) {
        return prev.map((c) =>
          c.$id === customization.$id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { ...customization, quantity: 1 }];
    });
  }

  function removeCustomization(customization: CartCustomization) {
    setAppliedCustomizations((prev) => {
      const existing = prev.find((c) => c.$id === customization.$id);
      if (!existing) return prev;

      if (existing.quantity <= 1) {
        return prev.filter((c) => c.$id !== customization.$id);
      }

      return prev.map((c) =>
        c.$id === customization.$id ? { ...c, quantity: c.quantity - 1 } : c
      );
    });
  }

  function decreaseItemQty() {
    decreaseQty(item?.$id!, appliedCustomizations);
    setItemQuantity((prev) => prev - 1);
  }

  function increaseItemQty() {
    increaseQty(item?.$id!, appliedCustomizations);
    setItemQuantity((prev) => prev + 1);
  }

  const totalPrice = useMemo(() => {
    if (!item) return 0;

    const customizationsTotal = appliedCustomizations.reduce(
      (sum, c) => sum + c.price * c.quantity,
      0
    );

    return (item.price + customizationsTotal) * itemQuantity;
  }, [item, appliedCustomizations, itemQuantity]);

  return (
    <SafeAreaView className="flex-1 bg-white-100">
      <View className="flex-row items-center justify-between px-5 py-3 shadow-md bg-white-100">
        <TouchableOpacity className="mb-5" onPress={() => router.back()}>
          <Image source={images.arrowBack} style={{ width: 20, height: 20 }} />
        </TouchableOpacity>

        <CartButton />
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
        contentContainerClassName="pl-5"
      >
        {isPending ? (
          <ActivityIndicator size="large" color="#FE8C00" style={{ flex: 1 }} />
        ) : (
          <View>
            <View className="flex-row">
              <View className="flex-1 ">
                <Text className="h1-bold text-dark-100">{item?.name}</Text>
                <Text className="mt-1 text-gray-100">
                  {item?.category?.name}
                </Text>

                <View className="flex-row items-center mt-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Image
                      source={images.star}
                      key={i}
                      tintColor={
                        i < Math.floor(item?.rating || 0)
                          ? "#FE8C00"
                          : "#e5e7eb"
                      }
                      style={{ width: 18, height: 18 }}
                    />
                  ))}
                  <Text className="ml-2 text-gray-100">{item?.rating}/5 </Text>
                </View>

                <Text className="mt-3 text-2xl font-bold text-primary">
                  $<Text className="text-dark-100">{item?.price}</Text>
                </Text>

                <View className="flex-row mt-4 gap-x-6">
                  <View>
                    <Text className="text-gray-100">Calories</Text>
                    <Text className="h3-bold text-dark-100">
                      {item?.calories} Cal
                    </Text>
                  </View>
                  <View>
                    <Text className="text-gray-100">Protein </Text>
                    <Text className="h3-bold text-dark-100">
                      {item?.protein}g
                    </Text>
                  </View>
                </View>
              </View>

              <Image
                source={{ uri: item?.image_url }}
                style={{
                  width: 280,
                  height: 280,
                  marginRight: -90,
                }}
                contentFit="contain"
              />
            </View>

            <View className="flex-row items-center justify-between px-5 py-3 mt-4 mr-5 rounded-full bg-primary/10">
              <View className="flex-row items-center gap-x-2">
                <Image
                  source={images.dollar}
                  style={{ width: 10, height: 23 }}
                />
                <Text className="text-sm font-bold text-primary">
                  Free Delivery
                </Text>
              </View>

              <View className="flex-row items-center gap-x-2">
                <Image
                  source={images.clock}
                  style={{ width: 14, height: 14 }}
                />
                <Text className="text-sm font-bold text-primary">
                  20 - 30 mins
                </Text>
              </View>
            </View>

            <View className="mt-4">
              <Text className="text-gray-100">Description</Text>
              <Text className="mt-2 text-dark-100">{item?.description}</Text>
            </View>

            {toppings && toppings.length > 0 && (
              <View className="mt-6">
                <Text className="mb-3 h2-bold text-dark-100">Toppings</Text>
                <FlatList
                  data={toppings}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(item) => item.$id}
                  contentContainerStyle={{ gap: 14, paddingRight: 20 }}
                  renderItem={({ item }) => (
                    <CustomizationCard
                      item={item as unknown as CartCustomization}
                      handleMinus={() =>
                        removeCustomization(
                          item as unknown as CartCustomization
                        )
                      }
                      handlePlus={() =>
                        addCustomization(item as unknown as CartCustomization)
                      }
                      applied={appliedCustomizations.find(
                        (c) => c.$id === item.$id
                      )}
                    />
                  )}
                />
              </View>
            )}

            {sides && sides.length > 0 && (
              <View className="mt-6">
                <Text className="mb-3 h2-bold text-dark-100">Sides</Text>
                <FlatList
                  data={sides}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(item) => item.$id}
                  contentContainerStyle={{ gap: 14, paddingRight: 20 }}
                  renderItem={({ item }) => (
                    <CustomizationCard
                      item={item as unknown as CartCustomization}
                      handleMinus={() =>
                        removeCustomization(
                          item as unknown as CartCustomization
                        )
                      }
                      handlePlus={() =>
                        addCustomization(item as unknown as CartCustomization)
                      }
                      applied={appliedCustomizations.find(
                        (c) => c.$id === item.$id
                      )}
                    />
                  )}
                />
              </View>
            )}

            <View className="mt-4 rounded-3xl flex-row justify-between items-center bg-white px-[18px] py-4 mr-5 mb-5">
              <View className="flex-row items-center mt-2 gap-x-4">
                <TouchableOpacity
                  onPress={decreaseItemQty}
                  className="items-center justify-center rounded-md size-7 bg-primary/10 disabled:opacity-50"
                  disabled={itemQuantity <= 1}
                >
                  <Image
                    source={images.minus}
                    style={{ width: "50%", height: "50%" }}
                    contentFit="contain"
                    tintColor="#FF9C01"
                  />
                </TouchableOpacity>

                <Text className="text-lg text-dark-100">{itemQuantity}</Text>

                <TouchableOpacity
                  onPress={increaseItemQty}
                  className="items-center justify-center rounded-md size-7 bg-primary/10"
                >
                  <Image
                    source={images.plus}
                    style={{ width: "50%", height: "50%" }}
                    contentFit="contain"
                    tintColor="#FF9C01"
                  />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                className="flex-row items-center gap-x-2 bg-primary py-[14px] px-6 rounded-full"
                onPress={() =>
                  addItem({
                    id: item?.$id!,
                    name: item?.name!,
                    price: item?.price!,
                    quantity: itemQuantity,
                    image_url: item?.image_url!,
                    customizations: appliedCustomizations,
                  })
                }
              >
                <Image source={images.bag} style={{ width: 14, height: 14 }} />
                <Text className="text-white">
                  Add to Cart ($
                  {totalPrice.toFixed(2)}){" "}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
