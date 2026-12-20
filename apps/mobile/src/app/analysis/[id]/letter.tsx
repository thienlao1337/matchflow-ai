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
        {state.value.source === "demo" && style === "du" ? <Text className="font-sans text-sm text-pencil">{t.offlineStyle}</Text> : null}
        <Text className="font-sans text-sm text-pencil">{t.subject}</Text>
        <Text className="font-serif-semibold text-lg text-[#191c20]">{state.value.data.subject}</Text>
        <View className="rounded-xl border border-rule bg-[#fdfdfb] px-6 py-7">
          <Text className="font-serif text-base leading-7 text-[#191c20]">{state.value.data.body}</Text>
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
    <View className="flex-1 bg-page">
      <View className="mt-3 flex-row self-center overflow-hidden rounded-full border border-pencil/50" accessibilityRole="tablist">
        {styles.map((s) => (
          <Pressable
            key={s.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: s.value === style }}
            onPress={() => {
              setStyle(s.value);
              setCopied(false);
            }}
            className={`px-4 py-2 ${s.value === style ? "bg-action-soft" : ""}`}
          >
            <Text className={`font-display text-[15px] ${s.value === style ? "text-ink" : "text-pencil"}`}>{s.label}</Text>
          </Pressable>
        ))}
      </View>
      {body}
      <View className="absolute inset-x-0 bottom-0 border-t border-rule bg-sheet p-4">
        <Pressable onPress={copy} disabled={state.status !== "ready"} className="items-center rounded-full bg-action p-4">
          <Text className="font-display text-[17px] text-action-ink">{copied ? `${t.copied} ✓` : t.copy}</Text>
        </Pressable>
      </View>
    </View>
  );
}
