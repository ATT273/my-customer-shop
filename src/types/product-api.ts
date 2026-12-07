// Type của response POST /api/product, theo response thực tế từ backend.

// TODO: hiện mọi sku đều có `images: []`, chưa biết mỗi phần tử là string hay object.
// Kiểm tra lại khi backend có dữ liệu ảnh.
export type ProductImageApi = string | { url: string };

export type ProductSkuApi = {
  id: string;
  sku: string;
  price: number;
  quantity: number;
  images: ProductImageApi[];
};

export type ProductApi = {
  id: string;
  name: string;
  description: string;
  mainCategory: string;
  subCategory: string;
  unit: string;
  sizes: string[];
  skus: ProductSkuApi[];
};

export type CursorResponseMeta = {
  total: number;
  count: number;
  limit: number;
  hasNextPage: boolean;
  nextCursor: string | null;
};

export type ProductInfiniteSearchResponse = {
  data: ProductApi[];
  meta: CursorResponseMeta | null;
  success: boolean;
  message: string;
};
