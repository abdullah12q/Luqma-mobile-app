import { CustomButtonProps } from "@/type";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";

export default function CustomButton({
  title,
  onPress,
  style,
  isLoading = false,
  disabled = false,
  leftIcon,
  textStyle,
}: CustomButtonProps) {
  return (
    <TouchableOpacity
      className={`custom-btn disabled:opacity-50 ${style} ${isLoading ? "opacity-50" : ""}`}
      onPress={onPress}
      disabled={isLoading || disabled}
    >
      {leftIcon}

      <View className="flex-row flex-center">
        {isLoading ? (
          <ActivityIndicator size="small" color="white" />
        ) : (
          <Text className={`text-white-100 paragraph-semibold ${textStyle}`}>
            {title}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}
