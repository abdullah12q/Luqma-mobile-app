import CartButton from "@/components/CartButton";
import { images } from "@/constants";
import { Image } from "expo-image";
import { Text, TouchableOpacity, View } from "react-native";

export default function TopBarHeader({
  mainText,
  subText,
  onPress,
  disabled,
}: {
  mainText: string;
  subText: string;
  onPress?: () => void;
  disabled?: boolean;
}) {
  return (
    <View className="flex-row items-center justify-between my-5">
      <View>
        <Text className="font-bold uppercase small-bold text-primary">
          {mainText}
        </Text>
        <TouchableOpacity
          className="flex-row items-center gap-2"
          onPress={onPress}
          disabled={disabled}
        >
          <Text className="paragraph-bold text-dark-100" numberOfLines={1}>
            {subText}
          </Text>
          {!disabled && (
            <Image
              source={images.arrowDown}
              style={{ width: 12, height: 10 }}
              contentFit="contain"
            />
          )}
        </TouchableOpacity>
      </View>

      <CartButton />
    </View>
  );
}
