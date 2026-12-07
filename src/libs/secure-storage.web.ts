// expo-secure-store không hỗ trợ web, nên trên web dùng localStorage.
// Lưu ý: localStorage KHÔNG được mã hoá. Nếu cần bảo mật hơn trên web,
// hãy cho backend trả token qua cookie httpOnly.
// Khi render tĩnh (web.output: "static") thì không có `window`, nên phải kiểm tra trước.
const storage = typeof window !== "undefined" ? window.localStorage : undefined;

export const secureStorage = {
  getItem: async (key: string) => storage?.getItem(key) ?? null,
  setItem: async (key: string, value: string) => {
    storage?.setItem(key, value);
  },
  removeItem: async (key: string) => {
    storage?.removeItem(key);
  },
};
