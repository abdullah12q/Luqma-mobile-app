import { CustomInputProps } from "@/type";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

export default function CustomInput({
  placeholder,
  value,
  onChangeText,
  label,
  secureTextEntry = false,
  autoCapitalize = "none",
  keyboardType = "default",
}: CustomInputProps) {
  const [passwordIsVisible, setPasswordIsVisible] = useState(false);
  return (
    <View className="w-full">
      <Text className="label">{label}</Text>

      <View className="flex-row">
        <TextInput
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          placeholder={placeholder}
          placeholderTextColor="#888"
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry && !passwordIsVisible ? true : false}
          keyboardType={keyboardType}
          className="border-gray-300 input focus:border-primary"
        />
        {secureTextEntry && (
          <TouchableOpacity
            style={{ position: "absolute", right: 10 }}
            onPress={() => setPasswordIsVisible(!passwordIsVisible)}
          >
            {passwordIsVisible ? (
              <Ionicons name="eye-off" size={24} color="black" />
            ) : (
              <Ionicons name="eye" size={24} color="black" />
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
