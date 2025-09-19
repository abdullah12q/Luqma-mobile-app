import TopBarHeader from "@/components/TopBarHeader";
import { images } from "@/constants";
import { getCategories, getMenu } from "@/lib/appwrite";
import { Category, MenuItem } from "@/type";
import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import { ActivityIndicator, FlatList, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Filter from "../../components/Filter";
import MenuCard from "../../components/MenuCard";
import SeachBar from "../../components/SeachBar";

export default function Search() {
  const { category, query } = useLocalSearchParams<{
    category: string;
    query: string;
  }>();

  const { data: menu, isLoading: menuIsLoading } = useQuery({
    queryKey: ["search", query, category],
    queryFn: () => getMenu({ category, query }),
  });

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  return (
    <SafeAreaView className="flex-1 bg-white-100">
      <FlatList
        data={menu}
        renderItem={({ item, index }) => {
          const even = index % 2 === 0;

          return (
            <View className={`flex-1 max-w-[48%] ${!even ? "mt-10" : "mt-0"}`}>
              <MenuCard item={item as unknown as MenuItem} />
            </View>
          );
        }}
        keyExtractor={(item) => item.$id}
        numColumns={2}
        columnWrapperClassName="gap-7"
        contentContainerClassName="gap-7 px-5 pb-32"
        ListHeaderComponent={
          <>
            <TopBarHeader
              mainText="Search Luqma"
              subText="One Luqma, endless taste."
              disabled
            />
            <SeachBar />
            {categories && (
              <Filter categories={categories as unknown as Category[]} />
            )}
          </>
        }
        ListEmptyComponent={() =>
          menuIsLoading ? (
            <ActivityIndicator
              size="small"
              color="#FE8C00"
              style={{ alignItems: "center" }}
            />
          ) : (
            <View className="items-center justify-center flex-1">
              <Image
                source={images.emptyState}
                style={{ width: 172, height: 128 }}
                contentFit="contain"
              />
              <View className="items-center">
                <Text className="paragraph-bold text-dark-100">
                  Nothing matched your search
                </Text>
                <Text className="text-gray-100 paragraph-bold">
                  Try a different search term or check for typos
                </Text>
              </View>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}
