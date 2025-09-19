import { images } from "@/constants";
import useAuthStore from "@/store/auth";
import { useCartStore } from "@/store/cart";
import { TabBarIconProps } from "@/type";
import { Image } from "expo-image";
import { Redirect, Tabs } from "expo-router";
import {
  StatusBar,
  Text,
  TouchableOpacity,
  TouchableOpacityProps,
  View,
} from "react-native";

function TabBarIcon({ focused, icon, title }: TabBarIconProps) {
  const { getTotalItems } = useCartStore();
  const totalItems = getTotalItems();

  return (
    <View className="tab-icon">
      <Image
        source={icon}
        style={{ width: 20, height: 20 }}
        contentFit="contain"
        tintColor={focused ? "#FE8C00" : "#5D5F6D"}
      />
      {title === "Cart" && totalItems > 0 && (
        <View className="absolute items-center justify-center rounded-full -top-4 right-4 size-5 bg-primary">
          <Text className="text-white small-bold">{totalItems}</Text>
        </View>
      )}
      <Text
        className={`text-sm font-bold ${focused ? "text-primary" : "text-gray-100"}`}
      >
        {title}
      </Text>
    </View>
  );
}

export default function TabsLayout() {
  const { isAuthenticated } = useAuthStore();

  if (!isAuthenticated) return <Redirect href="/sign-in" />;

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#fafafa" />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: false,
          animation: "shift",
          tabBarStyle: {
            borderRadius: 50,
            marginHorizontal: 20,
            height: 70,
            position: "absolute",
            bottom: 40,
            shadowColor: "#1a1a1a",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 5,
          },
          tabBarButton: (props) => (
            <TouchableOpacity
              activeOpacity={1}
              {...(props as TouchableOpacityProps)}
            />
          ),
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            tabBarIcon: ({ focused }) => (
              <TabBarIcon title="Home" icon={images.home} focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="search"
          options={{
            tabBarIcon: ({ focused }) => (
              <TabBarIcon
                title="Search"
                icon={images.search}
                focused={focused}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="cart"
          options={{
            tabBarIcon: ({ focused }) => (
              <TabBarIcon title="Cart" icon={images.bag} focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            tabBarIcon: ({ focused }) => (
              <TabBarIcon
                title="Profile"
                icon={images.person}
                focused={focused}
              />
            ),
          }}
        />
      </Tabs>
    </>
  );
}
