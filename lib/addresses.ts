import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { Alert, Linking } from "react-native";

const DEFAULT_ADDRESS = "DEFAULT_ADDRESS";

export async function getCurrentLocation() {
  const { status: existingStatus, canAskAgain } =
    await Location.getForegroundPermissionsAsync();

  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Location.requestForegroundPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    if (!canAskAgain) {
      Alert.alert(
        "Location Permission Needed",
        "You have denied location permissions permanently. Please enable them from Settings.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Open Settings", onPress: () => Linking.openSettings() },
        ]
      );
    } else {
      Alert.alert(
        "Permission Required",
        "You need to grant location permission to use this feature."
      );
    }
    throw new Error("Location permission not granted");
  }

  const location = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Highest,
  });
  return {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude,
  };
}

export async function saveDefaultAddressToStorage(address: {
  lat: number;
  long: number;
  address: string;
  addressLabel?: string;
}) {
  try {
    await AsyncStorage.setItem(DEFAULT_ADDRESS, JSON.stringify(address));
  } catch (error) {
    console.error("Error saving default address:", error);
  }
}

export async function loadDefaultAddressFromStorage() {
  try {
    const value = await AsyncStorage.getItem(DEFAULT_ADDRESS);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    console.error("Error loading default address:", error);
    return null;
  }
}

export async function reverseGeocode(location: {
  latitude: number;
  longitude: number;
  placeName?: string;
}) {
  const address = await Location.reverseGeocodeAsync(location);

  if (address.length > 0) {
    const formattedAddress = [location.placeName, address[0].formattedAddress]
      .filter(Boolean)
      .join("\n");

    return formattedAddress;
  }

  return "Unknown location";
}
