import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { secureStorage } from "@/libs/secure-storage";

const ACCESS_KEY = "access_token";
const REFRESH_KEY = "refresh_token";

export const apiClient = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL, // khai báo trong .env
  timeout: 15_000,
  headers: { "Content-Type": "application/json" },
});

// 1. Gắn access token vào mọi request
apiClient.interceptors.request.use(async (config) => {
  const token = await secureStorage.getItem(ACCESS_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// 2. Tự refresh token khi gặp 401 (single-flight: nhiều request 401 cùng lúc chỉ refresh 1 lần)
let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = await secureStorage.getItem(REFRESH_KEY);
  if (!refreshToken) return null;
  try {
    // Dùng axios gốc, KHÔNG dùng apiClient, để tránh lặp vô hạn qua interceptor
    const { data } = await axios.post(`${process.env.EXPO_PUBLIC_API_URL}/auth/refresh`, {
      refreshToken,
    });
    await secureStorage.setItem(ACCESS_KEY, data.accessToken);
    if (data.refreshToken) await secureStorage.setItem(REFRESH_KEY, data.refreshToken);
    return data.accessToken;
  } catch {
    return null;
  }
}

apiClient.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && original && !original._retry) {
      original._retry = true;
      refreshPromise ??= refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
      const newToken = await refreshPromise;
      if (newToken) {
        original.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(original); // gửi lại request ban đầu
      }
      await onSessionExpired();
    }
    return Promise.reject(error); // để TanStack Query nhận được error
  },
);

// Hook để tầng app đăng ký hành vi logout (tránh import vòng giữa api-client và navigation/store)
let onSessionExpired: () => Promise<void> | void = async () => {};
export function setSessionExpiredHandler(fn: typeof onSessionExpired) {
  onSessionExpired = fn;
}
