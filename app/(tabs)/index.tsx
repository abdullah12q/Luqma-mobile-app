import TopBarHeader from "@/components/TopBarHeader";
import { images, offers } from "@/constants";
import useAuthStore from "@/store/auth";
import { Image } from "expo-image";
import { router } from "expo-router";
import { FlatList, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function RenderItem({
  item,
  index,
}: {
  item: { id: number; title: string; image: any; color: string };
  index: number;
}): any {
  const even = index % 2 === 0;

  return (
    <TouchableOpacity
      className={`offer-card ${even ? "flex-row-reverse" : "flex-row"}`}
      style={{ backgroundColor: item.color }}
      onPress={() =>
        router.push({
          pathname: "/search",
          params: {
            category:
              index === 0
                ? undefined
                : index === 1
                  ? "68c5d47f00186da4ffc4"
                  : index === 2
                    ? "68c5d47f0021881bbf54"
                    : "68c5d47f002b384c05cd",
          },
        })
      }
    >
      <View className="w-[54%] h-full">
        <Image
          source={item.image}
          style={{ width: "100%", height: "100%" }}
          contentFit="fill"
        />
      </View>

      <View className={`offer-card__info ${even ? "pl-10" : ""}`}>
        <Text className="leading-tight text-white h1-bold">{item.title}</Text>
        {index === 0 ? (
          <Text className="text-white h1-bold">$10.88</Text>
        ) : (
          <Image
            source={images.arrowRight}
            style={{ width: 33, height: 16 }}
            contentFit="contain"
          />
        )}
      </View>
    </TouchableOpacity>
  );
}

export default function Index() {
  const { user } = useAuthStore();

  return (
    <SafeAreaView className="flex-1 bg-white-100">
      <FlatList
        data={offers}
        renderItem={({ item, index }) => (
          <RenderItem item={item} index={index} />
        )}
        keyExtractor={(item) => item.id.toString()}
        contentContainerClassName="px-5 pb-32"
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <TopBarHeader
            mainText="Deliver To"
            subText={
              user?.defaultAddress?.addressLabel ||
              user?.defaultAddress?.address?.split(",")[0] ||
              "Add Address"
            }
            onPress={() => router.push("/addresses")}
          />
        }
      />
    </SafeAreaView>
  );
}
