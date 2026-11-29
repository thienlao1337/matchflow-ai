import { ActivityIndicator, Pressable, Text, View } from "react-native";

export function Loading() {
  return (
    <View className="flex-1 items-center justify-center bg-bg">
      <ActivityIndicator color="#4f46e5" />
    </View>
  );
}

export function ErrorState({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <View className="flex-1 items-center justify-center gap-3 bg-bg p-6">
      <Text className="text-center text-base font-semibold text-text">Something went wrong</Text>
      <Text className="text-center text-sm text-muted">{error.message}</Text>
      <Pressable onPress={onRetry} className="rounded-xl bg-accent px-5 py-3">
        <Text className="font-semibold text-accent-fg">Try again</Text>
      </Pressable>
    </View>
  );
}
