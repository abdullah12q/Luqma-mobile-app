import { images } from "@/constants";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { TextInput, TouchableOpacity, View } from "react-native";

export default function Searchbar() {
  const { query } = useLocalSearchParams<{ query: string }>();
  const [searchTerm, setSearchTerm] = useState(query);

  function handleSearch(text: string) {
    setSearchTerm(text);

    if (!text) router.setParams({ query: undefined });
  }

  function handleSubmit() {
    if (searchTerm?.trim()) router.setParams({ query: searchTerm });
  }

  return (
    <View className="searchbar">
      <TextInput
        className="flex-1 p-5"
        placeholder="Search for pizzas, burgers..."
        value={searchTerm}
        onChangeText={handleSearch}
        onSubmitEditing={handleSubmit}
        placeholderTextColor="#A0A0A0"
        returnKeyType="search"
      />
      <TouchableOpacity className="pr-5" onPress={handleSubmit}>
        <Image
          source={images.search}
          style={{ width: 18, height: 18 }}
          contentFit="contain"
          tintColor="#3C2F2F"
        />
      </TouchableOpacity>
    </View>
  );
}
