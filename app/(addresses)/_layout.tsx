import { Stack } from "expo-router";

export default function AddressesLayout() {
  return (
    <Stack screenOptions={{ headerStyle: { backgroundColor: "#FAFAFA" } }}>
      <Stack.Screen name="addresses" options={{ title: "Addresses" }} />
      <Stack.Screen name="add-address" options={{ title: "New Address" }} />
      <Stack.Screen name="map" options={{ title: "Map" }} />
    </Stack>
  );
}
