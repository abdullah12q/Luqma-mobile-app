import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { useCallback, useLayoutEffect, useState } from "react";
import { Alert, Dimensions } from "react-native";
import MapView, { Marker } from "react-native-maps";

const { width, height } = Dimensions.get("window");
const ASPECT_RATIO = width / height;
const LATITUDE_DELTA_INITIAL = 0.0922; // kol lma elrkm y2l kol ma by3ml zoom aktr
const LONGITUDE_DELTA_INITIAL = LATITUDE_DELTA_INITIAL * ASPECT_RATIO;

const LATITUDE_DELTA = 0.005;
const LONGITUDE_DELTA = LATITUDE_DELTA * ASPECT_RATIO;

// Cairo coordinates for initial map location
const DEFAULT_LAT = 30.0444;
const DEFAULT_LNG = 31.2357;

export default function Map() {
  const { lat, long, readonly } = useLocalSearchParams<{
    lat: string;
    long: string;
    readonly?: string;
  }>();

  const latitude = parseFloat(lat);
  const longitude = parseFloat(long);

  const [pickedLocation, setPickedLocation] = useState({
    latitude,
    longitude,
  });

  function pickLocationHandler(event: any) {
    const { latitude, longitude } = event.nativeEvent.coordinate;

    setPickedLocation({ latitude, longitude });
  }

  function poiClickHandler(e: any) {
    const { coordinate, name } = e.nativeEvent;
    setPickedLocation({
      ...coordinate,
      placeName: name,
    });
  }

  const navigation = useNavigation();

  const savePickedLocationHandler = useCallback(() => {
    if (
      !pickedLocation ||
      isNaN(pickedLocation.latitude) ||
      isNaN(pickedLocation.longitude)
    ) {
      Alert.alert("No Location Picked!", "Please pick a location on the map.");
      return;
    }

    router.push({
      pathname: "/add-address",
      params: { location: JSON.stringify(pickedLocation) },
    });
  }, [pickedLocation]);

  useLayoutEffect(() => {
    if (!readonly) {
      navigation.setOptions({
        headerRight: ({ tintColor }: any) => (
          <Ionicons
            name="save"
            size={24}
            color={tintColor}
            onPress={savePickedLocationHandler}
          />
        ),
      });
    }
  }, [navigation, savePickedLocationHandler, readonly]);

  if (!latitude || !longitude) {
    return (
      <MapView
        style={{ flex: 1 }}
        initialRegion={{
          latitude: DEFAULT_LAT,
          longitude: DEFAULT_LNG,
          latitudeDelta: LATITUDE_DELTA_INITIAL,
          longitudeDelta: LONGITUDE_DELTA_INITIAL,
        }}
        onPress={!readonly ? pickLocationHandler : undefined}
        onPoiClick={!readonly ? poiClickHandler : undefined}
      >
        {pickedLocation && <Marker coordinate={pickedLocation} />}
      </MapView>
    );
  }

  return (
    <MapView
      style={{ flex: 1 }}
      region={{
        latitude,
        longitude,
        latitudeDelta: LATITUDE_DELTA,
        longitudeDelta: LONGITUDE_DELTA,
      }}
    >
      <Marker coordinate={{ latitude, longitude }} title="Saved Location" />
    </MapView>
  );
}
