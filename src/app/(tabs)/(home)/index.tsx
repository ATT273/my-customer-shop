import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, FlatList, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ProductCard } from "@/components/product-card";
import { SearchBar } from "@/components/search-bar";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BottomTabInset, Spacing } from "@/constants/theme";
import { useGetProductList } from "@/hooks/use-get-product-list";
import { SharedClasses } from "@/shared/styles";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const { data, isLoading, isError, error, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useGetProductList({ limit: 20, orderBy: { field: "createdAt", direction: "desc" } });

  const allProducts = data ?? [];
  const keyword = query.trim().toLowerCase();
  const products = keyword
    ? allProducts.filter((p) => p.name?.toLowerCase().includes(keyword))
    : allProducts;

  const headerPaddingTop = Platform.OS === "web" ? Spacing.four : insets.top + Spacing.two;
  const listPaddingBottom = Platform.OS === "web" ? Spacing.four : insets.bottom + BottomTabInset + Spacing.three;

  return (
    <ThemedView className={SharedClasses.container}>
      <View className={SharedClasses.content}>
        <View className="px-4 pb-2" style={{ paddingTop: headerPaddingTop }}>
          <SearchBar placeholder="Tìm kiếm sản phẩm" value={query} onChangeText={setQuery} />
        </View>

        <FlatList
          data={products}
          keyExtractor={(item) => String(item.id)}
          refreshing={isRefetching}
          onRefresh={refetch}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) fetchNextPage();
          }}
          onEndReachedThreshold={0.5}
          ListFooterComponent={isFetchingNextPage ? <ActivityIndicator className="my-4" /> : null}
          numColumns={2}
          renderItem={({ item }) => (
            <View className="w-1/2 p-2">
              <ProductCard
                product={item}
                onPress={() => router.push({ pathname: "/product/[id]", params: { id: item.id } })}
              />
            </View>
          )}
          ListEmptyComponent={
            isLoading ? (
              <ActivityIndicator className="mt-8" />
            ) : isError ? (
              <ThemedText themeColor="textSecondary" className="mt-8 px-4 text-center">
                Lỗi tải sản phẩm: {error.message}
                {"\n"}Kéo xuống để thử lại
              </ThemedText>
            ) : (
              <ThemedText themeColor="textSecondary" className="mt-8 text-center">
                Không tìm thấy sản phẩm nào
              </ThemedText>
            )
          }
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          contentContainerClassName="px-2"
          contentContainerStyle={{ paddingBottom: listPaddingBottom }}
        />
      </View>
    </ThemedView>
  );
}
