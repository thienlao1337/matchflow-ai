import { LOCALES } from "@matchflow/shared";
import { Pressable, Text, View } from "react-native";
import { useI18n } from "@/lib/i18n";

export function LocaleToggle() {
  const { locale, setLocale } = useI18n();
  return (
    <View className="flex-row gap-1">
      {LOCALES.map((l) => (
        <Pressable
          key={l}
          accessibilityRole="button"
          accessibilityState={{ selected: l === locale }}
          onPress={() => setLocale(l)}
          className={`px-1.5 py-1 ${l === locale ? "border-b-2 border-ink" : ""}`}
        >
          <Text className={`font-display text-[15px] uppercase ${l === locale ? "text-ink" : "text-pencil"}`}>{l}</Text>
        </Pressable>
      ))}
    </View>
  );
}
