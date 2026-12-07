import { useInfiniteQuery } from "@tanstack/react-query";

import type { Product } from "@/data/products";
import { apiClient } from "@/libs/api-client";
import type { ProductApi, ProductInfiniteSearchResponse } from "@/types/product-api";

// Khớp với productListInfiniteSearchApiSchema ở backend
export type ProductListParams = {
  limit?: number; // 1-50, mặc định 20
  orderBy?: {
    field: "name" | "createdAt" | "updatedAt" | "price";
    direction?: "asc" | "desc";
  };
};

const DEFAULT_LIMIT = 20;

// Giá và ảnh nằm trong từng sku: hiển thị giá thấp nhất và ảnh đầu tiên tìm được.
function toProduct(p: ProductApi): Product {
  const skus = p.skus ?? [];
  const prices = skus.map((s) => s.price).filter((n) => typeof n === "number");
  const firstImage = skus.flatMap((s) => s.images ?? [])[0];
  return {
    id: p.id,
    name: p.name,
    description: p.description,
    price: prices.length ? Math.min(...prices) : 0,
    image: typeof firstImage === "string" ? firstImage : (firstImage?.url ?? ""),
  };
}

async function fetchProductList(
  params: ProductListParams & { cursor?: string },
): Promise<ProductInfiniteSearchResponse> {
  // apiClient đã có baseURL = EXPO_PUBLIC_API_URL, nên ở đây chỉ cần đường dẫn tương đối.
  const { data } = await apiClient.post<ProductInfiniteSearchResponse>("/product", params);
  if (!data.success) throw new Error(data.message || "Fail to get products data");
  return data;
}

export function useGetProductList(params: ProductListParams = {}) {
  const limit = params.limit ?? DEFAULT_LIMIT;

  return useInfiniteQuery({
    queryKey: ["products", { limit, orderBy: params.orderBy }],
    queryFn: ({ pageParam }) => fetchProductList({ ...params, limit, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => {
      const { data, meta } = lastPage;
      // Dùng cursor backend trả về trong meta
      if (meta) return meta.hasNextPage ? (meta.nextCursor ?? undefined) : undefined;
      // Dự phòng khi meta = null: cursor là id sản phẩm cuối; trang thiếu nghĩa là hết dữ liệu
      return data.length < limit ? undefined : data.at(-1)?.id;
    },
    select: (data) => data.pages.flatMap((page) => page.data.map(toProduct)),
  });
}
