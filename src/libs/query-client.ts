import NetInfo from "@react-native-community/netinfo";
import { QueryClient, onlineManager } from "@tanstack/react-query";

onlineManager.setEventListener((setOnline) =>
  NetInfo.addEventListener((state) => {
    setOnline(!!state.isConnected);
  }),
);

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000, // default = 0 → quá "hung hăng" trên mobile
      gcTime: 5 * 60_000, // giữ cache 5 phút sau khi không còn ai dùng
      retry: 2,
    },
  },
});
