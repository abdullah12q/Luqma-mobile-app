import { images } from "@/constants";
import {
  account,
  CONFIG,
  getUserAddresses,
  logout,
  storage,
  updateUserFullName,
} from "@/lib/appwrite";
import useAuthStore from "@/store/auth";
import { ProfileFieldProps } from "@/type";
import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { ID, Permission, Role } from "react-native-appwrite";
import { SafeAreaView } from "react-native-safe-area-context";
import CustomButton from "../../components/CustomButton";

function ProfileField({
  icon,
  label,
  value,
  isEditing,
  isSaving,
  draftValue,
  onEdit,
  onCancel,
  onSave,
  onChangeDraft,
}: ProfileFieldProps) {
  return (
    <View className="profile-field">
      <View className="profile-field__icon">
        <Image
          source={icon}
          style={{ width: 16, height: 16 }}
          contentFit="contain"
        />
      </View>

      <View className="flex-1 gap-1">
        <Text className="text-[#6A6A6A]">{label}</Text>

        {isEditing ? (
          <TextInput
            className="px-[0.01px] py-[0.01px] font-bold text-dark-100 border-b border-gray-300"
            value={draftValue}
            onChangeText={onChangeDraft}
            editable={!isSaving}
            autoCapitalize="words"
          />
        ) : (
          <Text className="font-bold text-dark-100">{value}</Text>
        )}
      </View>

      {icon === images.user && (
        <View className="flex-row gap-2">
          {isEditing ? (
            <>
              <TouchableOpacity
                className="px-3 py-1 rounded-full bg-primary"
                onPress={onSave}
                disabled={isSaving}
              >
                <Text className="text-white">
                  {isSaving ? "Saving..." : "Save"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="px-3 py-1 border border-gray-300 rounded-full"
                onPress={onCancel}
                disabled={isSaving}
              >
                <Text className="text-dark-100">Cancel </Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              className="px-3 py-1 rounded-full bg-primary"
              onPress={onEdit}
            >
              <Text className="text-white">Edit </Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

export default function Profile() {
  const { user, fetchUser } = useAuthStore();
  const { $id: userId, name, email, avatar } = user ?? {};

  const {
    data: addresses = user?.addresses ?? [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["addresses", userId],
    queryFn: () => getUserAddresses(userId!),
    enabled: !!userId,
  });

  const [loadingAvatar, setLoadingAvatar] = useState(false);
  const [fullName, setFullName] = useState(name);
  const [fullNameDraft, setFullNameDraft] = useState(name);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  async function handleAvatarChange() {
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      setLoadingAvatar(true);
      const asset = result.assets[0];

      const file = {
        uri: asset.uri,
        name: asset.fileName ?? `avatar_${Date.now()}.jpg`,
        type: "image/jpeg",
        size: asset.fileSize ?? 0,
      };

      try {
        const currentAccount = await account.get();

        const uploaded = await storage.createFile({
          bucketId: CONFIG.bucketId!,
          fileId: ID.unique(),
          file,
          permissions: [
            Permission.read(Role.user(currentAccount.$id)),
            Permission.update(Role.user(currentAccount.$id)),
            Permission.delete(Role.user(currentAccount.$id)),
          ],
        });

        await account.updatePrefs({
          prefs: { avatarFileId: uploaded.$id },
        });

        await fetchUser();
      } catch (error) {
        console.error("Error uploading avatar:", error);
      } finally {
        setLoadingAvatar(false);
      }
    }
  }

  async function handleSaveFullName() {
    if (!fullNameDraft?.trim()) {
      Alert.alert("Invalid Full Name", "Full Name cannot be empty.");
      return;
    }

    if (fullNameDraft?.trim().length < 3) {
      Alert.alert(
        "Invalid Full Name",
        "Full Name must be at least 3 characters long."
      );
      return;
    }

    setIsSaving(true);
    try {
      await updateUserFullName(userId!, fullNameDraft.trim());
      await fetchUser();
      setFullName(fullNameDraft.trim());
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating full name:", error);
      Alert.alert("Error", "Failed to update name. Please try again.");
      setFullNameDraft(fullName);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleLogout() {
    try {
      await logout();
      useAuthStore.setState({ isAuthenticated: false, user: null });
    } catch (error) {
      console.error("Error logging out:", error);
      Alert.alert("Error", "Failed to log out.");
    }
  }

  useFocusEffect(
    useCallback(() => {
      if (userId) {
        refetch();
        fetchUser();
      }
    }, [userId, refetch, fetchUser])
  );

  return (
    <SafeAreaView className="flex-1 bg-white-100">
      <ScrollView
        className="px-5 pt-5"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="pb-40"
      >
        <Text className="text-2xl">Profile</Text>

        {loadingAvatar ? (
          <ActivityIndicator size="large" color="#FE8C00" />
        ) : (
          <View className="items-center my-10">
            <Image
              source={{ uri: avatar }}
              style={{
                width: 100,
                height: 100,
                borderRadius: 50,
              }}
              contentFit="cover"
            />
            <TouchableOpacity
              className="absolute bottom-0 items-center justify-center border-2 border-white rounded-full right-32 bg-primary w-7 h-7"
              onPress={handleAvatarChange}
            >
              <Image
                source={images.pencil}
                style={{
                  width: 16,
                  height: 16,
                }}
                contentFit="contain"
                tintColor="white"
              />
            </TouchableOpacity>
          </View>
        )}

        <View className="px-4 py-5 bg-white rounded-3xl">
          <ProfileField
            icon={images.user}
            label="Full Name"
            value={fullName!}
            isEditing={isEditing}
            isSaving={isSaving}
            draftValue={fullNameDraft}
            onEdit={() => {
              setIsEditing(true);
              setFullNameDraft(fullName ?? "");
            }}
            onCancel={() => {
              setIsEditing(false);
              setFullNameDraft(fullName ?? "");
            }}
            onSave={handleSaveFullName}
            onChangeDraft={setFullNameDraft}
          />
          <ProfileField icon={images.envelope} label="Email" value={email!} />
          {isLoading && <ActivityIndicator size="small" color="#FE8C00" />}
          {!isLoading &&
            addresses &&
            addresses.length > 0 &&
            addresses.map((address, index) => (
              <ProfileField
                key={address.$id}
                icon={images.location}
                label={`Address ${index + 1} ${address.addressLabel?.length > 0 ? `- (${address.addressLabel})` : ""}`.trim()}
                value={address.address}
              />
            ))}
        </View>

        <View className="mt-6">
          <CustomButton
            title="Logout"
            onPress={handleLogout}
            leftIcon={
              <Image
                source={images.logout}
                style={{ width: 24, height: 24 }}
                contentFit="contain"
              />
            }
            style="border border-error bg-white gap-x-2"
            textStyle="!text-error"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
