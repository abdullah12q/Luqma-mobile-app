import { images } from "@/constants";
import {
  getCurrentLocation,
  saveDefaultAddressToStorage,
} from "@/lib/addresses";
import { deleteAddress, getUserAddresses } from "@/lib/appwrite";
import useAuthStore from "@/store/auth";
import { Location } from "@/type";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function Addresses() {
  const queryClient = useQueryClient();

  const { user, fetchUser, isLoading: authLoading } = useAuthStore();
  const { $id: userId, defaultAddress: userDefaultAddress } = user ?? {};

  const {
    data: addresses = user?.addresses ?? [],
    isPending: isLoading,
    refetch,
  } = useQuery({
    queryKey: ["addresses", userId],
    queryFn: () => getUserAddresses(userId!),
    enabled: !!userId,
  });

  const { mutate, isPending } = useMutation({
    mutationFn: (locationId: string) => deleteAddress(locationId),
  });

  useFocusEffect(
    useCallback(() => {
      if (userId) {
        refetch();
        fetchUser();
      }
    }, [userId, refetch, fetchUser])
  );

  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [defaultAddress, setDefaultAddress] = useState<any>(userDefaultAddress);

  useFocusEffect(
    useCallback(() => {
      if (addresses.length === 1) {
        fetchUser();
        setDefaultAddress(addresses[0]);
        saveDefaultAddressToStorage(addresses[0] as Location);
      }
    }, [addresses, fetchUser])
  );

  function handleDelete(address: Location) {
    Alert.alert(
      "Delete Address",
      "Are you sure you want to delete this address?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          onPress: () => {
            mutate(address.$id, {
              onSuccess: () => {
                queryClient.invalidateQueries({
                  queryKey: ["addresses", userId],
                });
                const firstAddress = addresses[0];
                const lastAddress = addresses[addresses.length - 1];
                if (address === defaultAddress && address === firstAddress) {
                  setDefaultAddress(lastAddress);
                  saveDefaultAddressToStorage(lastAddress as Location);
                } else if (address === defaultAddress) {
                  setDefaultAddress(firstAddress);
                  saveDefaultAddressToStorage(firstAddress as Location);
                }
                fetchUser();
              },
            });
          },
          style: "destructive",
        },
      ],
      { cancelable: true }
    );
  }

  function renderAddress({ item }: { item: any }) {
    const isDefault = item.address === defaultAddress?.address;

    return (
      <View className="p-4 mb-3 border border-gray-200 rounded-xl bg-white-100">
        {item.addressLabel && (
          <Text className="mb-1 text-2xl text-dark-100">
            {item.addressLabel}{" "}
          </Text>
        )}
        <Text className="mb-1 h3-bold text-dark-100">
          📍 {item.address || "Unnamed Location"}
        </Text>

        <View className="flex-row items-center justify-between">
          <TouchableOpacity
            className="flex-row items-center justify-center px-4 py-2 mt-3 rounded-lg gap-x-2 bg-primary"
            onPress={() =>
              router.push({
                pathname: "/map",
                params: { lat: item.lat, long: item.long, readonly: "true" },
              })
            }
          >
            <Ionicons name="map" size={14} color="white" />
            <Text className="text-center text-white">View on Map </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="flex-row items-center justify-center px-4 py-2 mt-3 bg-red-500 rounded-lg gap-x-2 "
            onPress={() => handleDelete(item)}
            disabled={isPending}
          >
            <Image
              source={images.trash}
              style={{ width: 14, height: 14 }}
              tintColor="white"
            />
            <Text className="text-center text-white">Delete </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          className={`absolute px-2 py-1 bg-primary rounded-2xl top-3 right-3 ${isDefault ? "opacity-80" : ""}`}
          onPress={async () => {
            setDefaultAddress(item);
            await saveDefaultAddressToStorage(item);
            await fetchUser();
          }}
          disabled={isDefault}
        >
          <Text className="text-xs text-center text-white">
            {isDefault ? "Default" : "Set Default"}{" "}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  function ModalField({
    onPress,
    icon,
    label,
  }: {
    onPress: () => void;
    icon: any;
    label: string;
  }) {
    return (
      <TouchableOpacity
        onPress={onPress}
        className="flex-row items-center px-4 py-3 gap-x-2 disabled:opacity-50"
        disabled={isGettingLocation}
      >
        <Ionicons name={icon} size={14} color="#FE8C00" />
        <Text className="text-dark-100">{label} </Text>
      </TouchableOpacity>
    );
  }

  async function getUserCurrentLocation() {
    setIsGettingLocation(true);
    try {
      const userLocation = await getCurrentLocation();

      if (userLocation) {
        router.push({
          pathname: "/add-address",
          params: { location: JSON.stringify(userLocation) },
        });
      }
    } catch (error) {
      console.error("Error getting location", error);
    } finally {
      refetch();
      fetchUser();
      setModalVisible(false);
      setIsGettingLocation(false);
    }
  }

  return (
    <View className="flex-1 p-5 bg-white-100">
      {isLoading || authLoading ? (
        <ActivityIndicator size="large" color="#FE8C00" />
      ) : addresses?.length === 0 ? (
        <View className="items-center justify-center flex-1">
          <Text className="text-gray-100 h3-bold">No addresses saved yet</Text>
        </View>
      ) : (
        <FlatList
          data={addresses}
          renderItem={renderAddress}
          keyExtractor={(item) => item.$id}
          showsVerticalScrollIndicator={false}
          contentContainerClassName="pb-10"
        />
      )}

      {isGettingLocation && (
        <View className="absolute inset-0 justify-center bg-white opacity-50">
          <ActivityIndicator size="large" color="#FE8C00" />
        </View>
      )}

      <TouchableOpacity
        className="absolute items-center justify-center rounded-full shadow-lg size-14 bottom-6 right-6 bg-primary"
        onPress={() => setModalVisible(true)}
      >
        <Text className="text-4xl text-center text-white">+</Text>

        <Modal
          visible={modalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setModalVisible(false)}
        >
          <TouchableOpacity
            className="items-end justify-end flex-1"
            activeOpacity={1}
            onPressOut={() => setModalVisible(false)}
            disabled={isGettingLocation}
          >
            <View className="p-3 mb-24 mr-6 bg-white shadow-lg rounded-xl">
              <ModalField
                onPress={getUserCurrentLocation}
                icon="location"
                label="Use Current Location"
              />

              <View className="h-[1px] bg-gray-200" />

              <ModalField
                onPress={() => {
                  setModalVisible(false);
                  router.push("/map");
                }}
                icon="map"
                label="Pick from Map"
              />
            </View>
          </TouchableOpacity>
        </Modal>
      </TouchableOpacity>
    </View>
  );
}
