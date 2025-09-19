import { Category } from "@/type";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, Platform, Text, TouchableOpacity } from "react-native";

export default function Filter({ categories }: { categories: Category[] }) {
  const { category } = useLocalSearchParams<{ category: string }>();
  const [active, setActive] = useState<string>();

  useEffect(() => {
    setActive(category || "all");
  }, [category]);

  function handlePress(id: string) {
    setActive(id);
    if (id === "all") router.setParams({ category: undefined });
    else router.setParams({ category: id });
  }

  const filterData: (Category | { $id: string; name: string })[] = categories
    ? [{ $id: "all", name: "All" }, ...categories]
    : [{ $id: "all", name: "All" }];

  return (
    <FlatList
      data={filterData}
      renderItem={({ item }) => (
        <TouchableOpacity
          key={item.$id}
          className={`filter ${active === item.$id ? "bg-amber-500" : "bg-white"}`}
          style={
            Platform.OS === "android" && {
              elevation: 5,
              shadowColor: "#878787",
            }
          }
          onPress={() => handlePress(item.$id)}
        >
          <Text
            className={`body-medium ${active === item.$id ? "text-white" : "text-gray-100"}`}
          >
            {item.name}
          </Text>
        </TouchableOpacity>
      )}
      keyExtractor={(item) => item.$id}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-x-2 pb-3 my-4"
    />
  );
}
