import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { ErrorState, Loading } from "@/components/states";
import { api } from "@/lib/api";
import { useResource } from "@/lib/use-resource";

export default function LetterScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, reload } = useResource(`analysis:${id}`, () => api.getAnalysis(id));
  const [copied, setCopied] = useState(false);
  if (state.status === "loading") return <Loading />;
  if (state.status === "error") return <ErrorState error={state.error} onRetry={reload} />;

  const letter = state.value.data.coverLetter;
  if (!letter) return <ErrorState error={new Error("No letter for this vacancy")} onRetry={reload} />;

  const copy = async () => {
    await Clipboard.setStringAsync(`${letter.subject}\n\n${letter.body}`);
    if (Platform.OS !== "web") void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopied(true);
  };

  return (
    <View className="flex-1 bg-bg">
      <ScrollView contentContainerClassName="gap-4 p-5 pb-28">
        <Text className="text-xs font-semibold uppercase tracking-wide text-muted">Betreff</Text>
        <Text className="text-lg font-semibold text-text">{letter.subject}</Text>
        <View className="rounded-2xl border border-border bg-surface p-5">
          <Text className="text-base leading-6 text-text">{letter.body}</Text>
        </View>
      </ScrollView>
      <View className="absolute inset-x-0 bottom-0 border-t border-border bg-surface p-4">
        <Pressable onPress={copy} className="items-center rounded-2xl bg-accent p-4">
          <Text className="font-semibold text-accent-fg">{copied ? "Copied ✓" : "Copy to clipboard"}</Text>
        </Pressable>
      </View>
    </View>
  );
}
