import { images } from "@/constants";
import useAuthStore from "@/store/auth";
import { useCartStore } from "@/store/cart";
import { PaymentInfoStripeProps } from "@/type";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useMemo } from "react";
import { Alert, FlatList, Text, TouchableOpacity, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";
import CartItem from "../../components/CartItem";
import CustomButton from "../../components/CustomButton";

function PaymentInfoStripe({
  label,
  value,
  labelStyle,
  valueStyle,
}: PaymentInfoStripeProps) {
  return (
    <View className="flex-row my-1 flex-between">
      <Text className={`paragraph-medium text-gray-100 ${labelStyle}`}>
        {label}
      </Text>
      <Text className={`paragraph-bold text-dark-100 ${valueStyle}`}>
        {value}
      </Text>
    </View>
  );
}

export default function Cart() {
  const { user } = useAuthStore();
  const { defaultAddress } = user ?? {};

  const { items, getTotalItems, getTotalPrice, clearCart } = useCartStore();

  const totalItems = getTotalItems();
  const totalPrice = getTotalPrice();

  const discount = totalPrice * 0.1;

  function handlePlaceOrder() {
    if (!defaultAddress?.address) {
      Alert.alert(
        "Error placing order",
        "Please add a delivery address to place the order."
      );
      return;
    }

    Alert.alert(
      "Place Order",
      "Are you sure you want to place the order?",
      [
        {
          text: "No",
          style: "cancel",
        },
        {
          text: "Yes",
          onPress: () => {
            Alert.alert(
              "Order Placed",
              "Your order has been placed successfully."
            );
            router.replace("/");
            clearCart();
          },
        },
      ],
      { cancelable: false }
    );
  }

  const renderHeader = useMemo(() => {
    return (
      <>
        <View className="flex-row items-center justify-between mb-5">
          <Text className="text-2xl">Cart </Text>
          <TouchableOpacity
            className="px-5 py-2 rounded-full bg-primary disabled:opacity-50"
            onPress={clearCart}
            disabled={items.length === 0}
          >
            <Text className="text-lg text-white-100">Clear Cart</Text>
          </TouchableOpacity>
        </View>

        {defaultAddress && totalItems > 0 ? (
          <>
            <Text className="mb-2 text-gray-100">Delivery Address</Text>
            <View className="h-auto mb-5 bg-white rounded-2xl">
              <View className="overflow-hidden rounded-t-2xl">
                <MapView
                  style={{ width: "100%", height: 200 }}
                  region={{
                    latitude: defaultAddress?.lat,
                    longitude: defaultAddress?.long,
                    latitudeDelta: 0.007,
                    longitudeDelta: 0.007,
                  }}
                >
                  <Marker
                    coordinate={{
                      latitude: defaultAddress?.lat,
                      longitude: defaultAddress?.long,
                    }}
                  />
                </MapView>
              </View>

              <View className="flex-row items-center justify-between p-5">
                <Image
                  source={images.location}
                  style={{ width: 20, height: 20 }}
                />
                <View className="pl-1">
                  {defaultAddress.addressLabel && (
                    <Text className="text-xl text-dark-100">
                      {defaultAddress.addressLabel}
                    </Text>
                  )}
                  <Text className="text-dark-100 max-w-[76%]">
                    {defaultAddress.address}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => router.push("/addresses")}>
                  <Text className="underline text-primary">Change </Text>
                </TouchableOpacity>
              </View>
            </View>
          </>
        ) : !defaultAddress && totalItems > 0 ? (
          <View className="h-auto mb-5 bg-white rounded-2xl">
            <View className="flex-row items-center justify-between p-5">
              <Image
                source={images.location}
                style={{ width: 20, height: 20 }}
              />
              <View className="pl-1">
                <Text className="text-xl text-dark-100">
                  Add a delivery address{" "}
                </Text>
              </View>
              <TouchableOpacity onPress={() => router.push("/addresses")}>
                <Text className="underline text-primary">Add </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}
      </>
    );
  }, [defaultAddress, totalItems, items.length, clearCart]);

  return (
    <SafeAreaView className="flex-1 bg-white-100">
      <FlatList
        data={items}
        renderItem={({ item }) => <CartItem item={item} />}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        contentContainerStyle={{ flexGrow: 1 }}
        contentContainerClassName="pb-36 px-5 pt-5"
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={() => (
          <View className="items-center justify-center flex-1">
            <Text className="text-gray-100 h3-bold">Your cart is empty</Text>
          </View>
        )}
        ListFooterComponent={() =>
          totalItems > 0 && (
            <View className="gap-5">
              <View className="p-5 mt-6 border border-gray-200 rounded-2xl">
                <Text className="mb-5 h3-bold text-dark-100">
                  Payment Summary
                </Text>

                <PaymentInfoStripe
                  label={`Total Items (${totalItems})`}
                  value={`$${totalPrice.toFixed(2)}`}
                />
                <PaymentInfoStripe label="Delivery Fee" value="Free" />
                <PaymentInfoStripe
                  label="Discount (10%) "
                  value={`- $${discount.toFixed(2)}`}
                  valueStyle="!text-success"
                />
                <View className="my-2 border-t border-gray-300" />
                <PaymentInfoStripe
                  label="Total"
                  value={`$${(totalPrice - discount).toFixed(2)}`}
                  labelStyle="base-bold !text-dark-100"
                  valueStyle="base-bold !text-dark-100 !text-right"
                />
              </View>

              <CustomButton title="Place Order" onPress={handlePlaceOrder} />
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}
