import "../../global.css";
import { Roboto_400Regular, Roboto_500Medium, Roboto_700Bold } from "@expo-google-fonts/roboto";
import { RobotoMono_400Regular } from "@expo-google-fonts/roboto-mono";
import { SourceSerif4_400Regular, SourceSerif4_600SemiBold } from "@expo-google-fonts/source-serif-4";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { LocaleToggle } from "@/components/locale-toggle";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { StatusesProvider } from "@/lib/statuses";

// Keep the splash screen up until the identity fonts are ready (no flash of system font).
void SplashScreen.preventAutoHideAsync();

// Same surfaces as the KeyVault 2FA app (Material 3).
const PAGE = "#f9f9ff";
const INK = "#191c20";

function Screens() {
  const { t } = useI18n();
  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: { backgroundColor: PAGE },
        headerTitleStyle: { fontFamily: "Roboto_400Regular", fontSize: 22 },
        headerTintColor: INK,
        contentStyle: { backgroundColor: PAGE },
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
  const [loaded, error] = useFonts({
    Roboto_400Regular,
    Roboto_500Medium,
    Roboto_700Bold,
    RobotoMono_400Regular,
    SourceSerif4_400Regular,
    SourceSerif4_600SemiBold,
  });
  useEffect(() => {
    if (loaded || error) void SplashScreen.hideAsync();
  }, [loaded, error]);
  // On a font error, render anyway with system fonts rather than a blank screen.
  if (!loaded && !error) return null;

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
