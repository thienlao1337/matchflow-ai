import "../../global.css";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { DecisionsProvider } from "@/lib/decisions";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <DecisionsProvider>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerShadowVisible: false,
              headerStyle: { backgroundColor: "#f7f7f5" },
              headerTitleStyle: { fontWeight: "700" },
              headerTintColor: "#17171a",
              contentStyle: { backgroundColor: "#f7f7f5" },
            }}
          >
            <Stack.Screen name="index" options={{ title: "MatchFlow" }} />
            <Stack.Screen name="shortlist" options={{ title: "Shortlist" }} />
            <Stack.Screen name="analysis/[id]/index" options={{ title: "Skill breakdown" }} />
            <Stack.Screen name="analysis/[id]/letter" options={{ title: "Anschreiben", presentation: "modal" }} />
          </Stack>
        </DecisionsProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
