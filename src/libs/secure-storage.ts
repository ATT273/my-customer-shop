import * as SecureStore from "expo-secure-store";

// Native (iOS/Android): lưu vào Keychain / Keystore qua expo-secure-store.
// Bản web nằm ở secure-storage.web.ts.
export const secureStorage = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};
