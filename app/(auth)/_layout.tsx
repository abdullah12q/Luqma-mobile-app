import { images } from "@/constants";
import useAuthStore from "@/store/auth";
import { Image, ImageBackground } from "expo-image";
import { Redirect, router, Slot, useSegments } from "expo-router";
import {
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function AuthLayout() {
  const segments = useSegments();
  const { isAuthenticated } = useAuthStore();

  if (isAuthenticated) return <Redirect href="/" />;

  const active =
    segments[segments.length - 1] === "(auth)"
      ? "sign-in"
      : segments[segments.length - 1];

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        className="h-full bg-white"
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ height: Dimensions.get("window").height / 2.25 }}>
          <ImageBackground
            source={images.bgImage}
            style={{ width: "100%", height: "100%" }}
            contentFit="fill"
          >
            <View
              style={{
                ...StyleSheet.absoluteFillObject,
                backgroundColor: "rgba(0,0,0,0.55)",
              }}
            />

            <View className="absolute top-[53px] left-7 gap-y-16 h-full w-full">
              <Image
                source={images.logo}
                style={{ width: 76, height: 76 }}
                contentFit="contain"
              />
              <View className="absolute bottom-40">
                <Text className="text-3xl text-white">
                  Get Started To Luqma{" "}
                </Text>
                <Text className="mt-5 text-base text-white">
                  Create an account or sign in to continue
                </Text>
              </View>
            </View>
          </ImageBackground>
        </View>

        <View className="p-5 -mt-16 bg-white rounded-t-[40px]">
          <View className="flex-row justify-center bg-[#F5F6F9] rounded-md h-12 items-center mt-2">
            <TouchableOpacity
              className={`p-3 mr-1 rounded-md w-[158px] ${
                active === "sign-in" ? "bg-white" : ""
              }`}
              onPress={() => router.push("/sign-in")}
            >
              <Text
                className={`text-center ${
                  active === "sign-in" ? "text-primary" : "text-gray-100"
                }`}
              >
                Sign In
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className={`p-3 rounded-md w-[158px] ${
                active === "sign-up" ? "bg-white" : ""
              }`}
              onPress={() => router.push("/sign-up")}
            >
              <Text
                className={`text-center ${
                  active === "sign-up" ? "text-primary" : "text-gray-100"
                }`}
              >
                Sign Up
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <Slot />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
