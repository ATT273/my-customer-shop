import "@/global.css";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import { useColorScheme } from "react-native";

import { AnimatedSplashOverlay } from "@/components/animated-icon";
import { useAppStateFocus } from "@/hooks/use-app-state-focus";
import { setSessionExpiredHandler } from "@/libs/api-client";
import { secureStorage } from "@/libs/secure-storage";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const queryClient = new QueryClient();
  useAppStateFocus();
  setSessionExpiredHandler(async () => {
    await secureStorage.removeItem("access_token");
    await secureStorage.removeItem("refresh_token");
    queryClient.clear();
    // điều hướng về màn Login
  });
  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      {/* Tabs live in the (tabs) group, each with its own Stack. Screens added here cover the tab bar. */}
      <QueryClientProvider client={queryClient}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
