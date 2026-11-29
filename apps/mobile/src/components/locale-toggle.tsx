import { LOCALES } from "@matchflow/shared";
import { Pressable, Text, View } from "react-native";
import { useI18n } from "@/lib/i18n";

export function LocaleToggle() {
  const { locale, setLocale } = useI18n();
  return (
    <View className="flex-row rounded-lg bg-surface-muted p-0.5">
      {LOCALES.map((l) => (
        <Pressable
          key={l}
          accessibilityRole="button"
          accessibilityState={{ selected: l === locale }}
          onPress={() => setLocale(l)}
          className={`rounded-md px-2 py-1 ${l === locale ? "bg-surface" : ""}`}
        >
          <Text className={`text-xs font-semibold uppercase ${l === locale ? "text-text" : "text-muted"}`}>{l}</Text>
        </Pressable>
      ))}
    </View>
  );
}
