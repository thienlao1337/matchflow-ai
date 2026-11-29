import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useI18n } from "@/lib/i18n";

export function Loading() {
  return (
    <View className="flex-1 items-center justify-center bg-bg">
      <ActivityIndicator color="#4f46e5" />
    </View>
  );
}

export function ErrorState({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const { t } = useI18n();
  return (
    <View className="flex-1 items-center justify-center gap-3 bg-bg p-6">
      <Text className="text-center text-base font-semibold text-text">{t.errorTitle}</Text>
      <Text className="text-center text-sm text-muted">{error.message}</Text>
      <Pressable onPress={onRetry} className="rounded-xl bg-accent px-5 py-3">
        <Text className="font-semibold text-accent-fg">{t.retry}</Text>
      </Pressable>
    </View>
  );
}
