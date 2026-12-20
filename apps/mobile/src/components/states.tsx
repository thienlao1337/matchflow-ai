import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useI18n } from "@/lib/i18n";

export function Loading() {
  return (
    <View className="flex-1 items-center justify-center bg-page">
      <ActivityIndicator color="#4f46e5" />
    </View>
  );
}

export function ErrorState({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const { t } = useI18n();
  return (
    <View className="flex-1 items-center justify-center gap-3 bg-page p-6">
      <Text className="font-display text-center text-xl text-ink">{t.errorTitle}</Text>
      <Text className="font-sans text-center text-sm text-pencil">{error.message}</Text>
      <Pressable onPress={onRetry} className="rounded-[10px] bg-action px-5 py-3">
        <Text className="font-display text-[17px] text-action-ink">{t.retry}</Text>
      </Pressable>
    </View>
  );
}
