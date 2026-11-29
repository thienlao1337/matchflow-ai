import { Link, router } from "expo-router";
import { useCallback, useMemo } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SourcePill } from "@/components/badges";
import { ErrorState, Loading } from "@/components/states";
import { SwipeDeck } from "@/components/swipe-deck";
import { api } from "@/lib/api";
import { useDecisions } from "@/lib/decisions";
import { useResource } from "@/lib/use-resource";

export default function FeedScreen() {
  const { state, reload } = useResource("analyses", api.listAnalyses);
  const { decisions, decide, reset } = useDecisions();
  const insets = useSafeAreaInsets();

  const queue = useMemo(
    () =>
      state.status === "ready"
        ? state.value.data.filter((i) => !decisions.has(i.vacancyId)).sort((a, b) => b.matchScore - a.matchScore)
        : [],
    [state, decisions],
  );
  const shortlisted = [...decisions.values()].filter((d) => d === "shortlist").length;
  const open = useCallback((id: string) => router.push({ pathname: "/analysis/[id]", params: { id } }), []);

  if (state.status === "loading") return <Loading />;
  if (state.status === "error") return <ErrorState error={state.error} onRetry={reload} />;

  return (
    // SafeAreaView is not a core component, so NativeWind would drop its className: pad manually.
    <View className="flex-1 gap-4 bg-bg px-5 pt-2" style={{ paddingBottom: insets.bottom + 16 }}>
      <View className="flex-row items-center justify-between">
        <View>
          <Text className="text-sm text-muted">{queue.length} vacancies to review</Text>
          <SourcePill source={state.value.source} />
        </View>
        <Link href="/shortlist" asChild>
          <Pressable className="rounded-full border border-border bg-surface px-4 py-2">
            <Text className="font-semibold text-text">★ {shortlisted}</Text>
          </Pressable>
        </Link>
      </View>
      {queue.length > 0 ? (
        <SwipeDeck items={queue} onDecide={decide} onOpen={open} />
      ) : (
        <View className="flex-1 items-center justify-center gap-4">
          <Text className="text-xl font-bold text-text">All caught up</Text>
          <Text className="text-center text-muted">You reviewed every analysed vacancy.</Text>
          <Pressable onPress={reset} className="rounded-xl bg-accent px-5 py-3">
            <Text className="font-semibold text-accent-fg">Review again</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
