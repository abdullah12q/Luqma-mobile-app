import { reverseGeocode } from "@/lib/addresses";
import { saveAddressToAppwrite } from "@/lib/appwrite";
import useAuthStore from "@/store/auth";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Alert, Text, TextInput, TouchableOpacity, View } from "react-native";
import MapView, { Marker } from "react-native-maps";

export default function AddAddress() {
  const { user } = useAuthStore();
  const userId = user?.$id;

  const { location } = useLocalSearchParams();
  const parsedLocation = useMemo(() => {
    try {
      return location ? JSON.parse(location as string) : null;
    } catch {
      return null;
    }
  }, [location]);

  const [addressLabel, setAddressLabel] = useState("");
  const [region, setRegion] = useState<any>(null);

  useEffect(() => {
    if (parsedLocation) {
      setRegion({
        latitude: parsedLocation.latitude,
        longitude: parsedLocation.longitude,
        latitudeDelta: 0.007,
        longitudeDelta: 0.007,
      });
    }
  }, [parsedLocation]);

  async function handleSave() {
    if (!parsedLocation) {
      Alert.alert("Error", "No location available.");
      return;
    }

    const formattedAddress = await reverseGeocode(parsedLocation);

    try {
      await saveAddressToAppwrite(userId!, {
        latitude: parsedLocation.latitude,
        longitude: parsedLocation.longitude,
        address: formattedAddress,
        addressLabel: addressLabel.trim() ?? undefined,
      });

      router.dismissTo("/addresses");
    } catch (err) {
      console.error("Save address error", err);
      Alert.alert("Error", "Failed to save address, please try again.");
    }
  }

  return (
    <View className="flex-1 p-5 bg-white-100">
      <Text className="mb-2 text-dark-100">Confirm Location</Text>

      {region && (
        <MapView
          style={{ width: "100%", height: 200, borderRadius: 12 }}
          region={region}
        >
          <Marker coordinate={parsedLocation} />
        </MapView>
      )}

      <Text className="mt-4 mb-2 text-gray-100">Address Label (Optional)</Text>
      <TextInput
        placeholder="e.g. Home, Work, Gym"
        value={addressLabel}
        onChangeText={setAddressLabel}
        className="w-full p-3 mb-6 bg-white border border-gray-300 rounded-xl"
      />

      <TouchableOpacity
        onPress={handleSave}
        className="py-4 rounded-xl bg-primary"
      >
        <Text className="text-lg text-center text-white">Save Address</Text>
      </TouchableOpacity>
    </View>
  );
}
