import { images } from "@/constants";
import { CartCustomization } from "@/type";
import { Image } from "expo-image";
import { Text, TouchableOpacity, View } from "react-native";

export default function CustomizationCard({
  item,
  handleMinus,
  handlePlus,
  applied,
}: {
  item: CartCustomization;
  handleMinus: () => void;
  handlePlus: () => void;
  applied?: CartCustomization;
}) {
  return (
    <View className="items-center px-2 py-3 bg-white w-44 rounded-2xl">
      <Image
        source={images[item.image as keyof typeof images]}
        style={{ width: 100, height: 100 }}
        contentFit="contain"
      />
      <View className="flex-row items-center justify-between w-full">
        <Text className="text-sm text-dark-100">{item.name} </Text>

        <View className="flex-row items-center gap-2">
          <TouchableOpacity
            className="items-center justify-center w-6 h-6 rounded-full bg-primary disabled:opacity-50"
            onPress={handleMinus}
            disabled={!applied}
          >
            <Text className="text-white">-</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="items-center justify-center w-6 h-6 rounded-full bg-primary"
            onPress={handlePlus}
          >
            <Text className="text-white">+</Text>
          </TouchableOpacity>
        </View>
      </View>

      {applied && (
        <View className="absolute items-center justify-center p-1 rounded-2xl left-3 top-3 bg-primary/10">
          <Text className="text-sm text-center text-primary">
            x{applied?.quantity}{" "}
          </Text>
        </View>
      )}

      <View className="absolute items-center justify-center p-1 rounded-2xl top-3 right-3 bg-primary/10">
        <Text className="text-sm text-center text-primary">${item.price} </Text>
      </View>
    </View>
  );
}
