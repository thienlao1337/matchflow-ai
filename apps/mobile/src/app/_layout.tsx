import "../../global.css";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { LocaleToggle } from "@/components/locale-toggle";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { StatusesProvider } from "@/lib/statuses";

function Screens() {
  const { t } = useI18n();
  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: { backgroundColor: "#f7f7f5" },
        headerTitleStyle: { fontWeight: "700" },
        headerTintColor: "#17171a",
        contentStyle: { backgroundColor: "#f7f7f5" },
        headerRight: () => <LocaleToggle />,
      }}
    >
      <Stack.Screen name="index" options={{ title: "MatchFlow" }} />
      <Stack.Screen name="shortlist" options={{ title: t.status.shortlisted }} />
      <Stack.Screen name="analysis/[id]/index" options={{ title: t.breakdown }} />
      <Stack.Screen name="analysis/[id]/letter" options={{ title: t.letter, presentation: "modal" }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <I18nProvider>
          <StatusesProvider>
            <StatusBar style="dark" />
            <Screens />
          </StatusesProvider>
        </I18nProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
