import type { LetterStyle } from "@matchflow/shared";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { SourcePill } from "@/components/badges";
import { ErrorState, Loading } from "@/components/states";
import { api } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { useResource } from "@/lib/use-resource";

export default function LetterScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const [style, setStyle] = useState<LetterStyle>("sie");
  const { state, reload } = useResource(`letter:${id}:${style}`, () => api.getLetter(id, style));
  const [copied, setCopied] = useState(false);

  const styles: ReadonlyArray<{ value: LetterStyle; label: string }> = [
    { value: "sie", label: t.classic },
    { value: "du", label: t.modern },
  ];

  const body =
    state.status === "loading" ? (
      <Loading />
    ) : state.status === "error" ? (
      <ErrorState error={state.error} onRetry={reload} />
    ) : (
      <ScrollView contentContainerClassName="gap-4 p-5 pb-28">
        <SourcePill source={state.value.source} />
        {state.value.source === "demo" && style === "du" ? <Text className="text-sm text-muted">{t.offlineStyle}</Text> : null}
        <Text className="text-sm font-semibold text-muted">{t.subject}</Text>
        <Text className="text-lg font-semibold text-text">{state.value.data.subject}</Text>
        <View className="rounded-2xl border border-border bg-surface p-5">
          <Text className="text-base leading-6 text-text">{state.value.data.body}</Text>
        </View>
      </ScrollView>
    );

  const copy = async () => {
    if (state.status !== "ready") return;
    const letter = state.value.data;
    await Clipboard.setStringAsync(`${letter.subject}\n\n${letter.body}`);
    if (Platform.OS !== "web") void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopied(true);
  };

  return (
    <View className="flex-1 bg-bg">
      <View className="flex-row gap-1 self-center rounded-xl bg-surface-muted p-1 mt-3" accessibilityRole="tablist">
        {styles.map((s) => (
          <Pressable
            key={s.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: s.value === style }}
            onPress={() => {
              setStyle(s.value);
              setCopied(false);
            }}
            className={`rounded-lg px-4 py-2 ${s.value === style ? "bg-surface" : ""}`}
          >
            <Text className={`text-sm font-semibold ${s.value === style ? "text-text" : "text-muted"}`}>{s.label}</Text>
          </Pressable>
        ))}
      </View>
      {body}
      <View className="absolute inset-x-0 bottom-0 border-t border-border bg-surface p-4">
        <Pressable onPress={copy} disabled={state.status !== "ready"} className="items-center rounded-2xl bg-accent p-4">
          <Text className="font-semibold text-accent-fg">{copied ? `${t.copied} ✓` : t.copy}</Text>
        </Pressable>
      </View>
    </View>
  );
}
