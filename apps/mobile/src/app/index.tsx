import { Link, router } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SourcePill } from "@/components/badges";
import { ErrorState, Loading } from "@/components/states";
import { SwipeDeck } from "@/components/swipe-deck";
import { api } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { useStatuses } from "@/lib/statuses";
import { useResource } from "@/lib/use-resource";

export default function FeedScreen() {
  const { t } = useI18n();
  const { state, reload } = useResource("analyses", api.listAnalyses);
  const { statusOf, move } = useStatuses();
  const [error, setError] = useState<string | null>(null);
  const insets = useSafeAreaInsets();

  const items = useMemo(() => (state.status === "ready" ? state.value.data : []), [state]);
  // Same rule as the web board's "To review" column, so both clients show the same count.
  const queue = useMemo(
    () => items.filter((i) => statusOf(i) === "to_review").sort((a, b) => b.matchScore - a.matchScore),
    [items, statusOf],
  );
  const shortlisted = items.filter((i) => statusOf(i) === "shortlisted").length;
  const skipped = items.filter((i) => statusOf(i) === "skipped");

  const decide = useCallback(
    async (vacancyId: string, decision: "shortlist" | "dismiss") => {
      setError(null);
      const ok = await move(vacancyId, "to_review", decision === "shortlist" ? "shortlisted" : "skipped");
      if (!ok) setError(t.moveFailed);
    },
    [move, t.moveFailed],
  );
  const open = useCallback((id: string) => router.push({ pathname: "/analysis/[id]", params: { id } }), []);

  if (state.status === "loading") return <Loading />;
  if (state.status === "error") return <ErrorState error={state.error} onRetry={reload} />;

  return (
    // SafeAreaView is not a core component, so NativeWind would drop its className: pad manually.
    <View className="flex-1 gap-4 bg-page px-5 pt-2" style={{ paddingBottom: insets.bottom + 16 }}>
      <View className="flex-row items-center justify-between">
        <View className="gap-1">
          <Text className="font-sans text-sm text-pencil">{t.toReview(queue.length)}</Text>
          <SourcePill source={state.value.source} />
        </View>
        <Link href="/shortlist" asChild>
          <Pressable accessibilityLabel={t.status.shortlisted} className="rounded-full border border-rule bg-sheet px-4 py-2">
            <Text className="font-sans text-ink">★ {shortlisted}</Text>
          </Pressable>
        </Link>
      </View>
      {error ? <Text className="font-sans border-l-2 border-pen pl-3 text-sm text-pen">{error}</Text> : null}
      {queue.length > 0 ? (
        <SwipeDeck items={queue} onDecide={decide} onOpen={open} />
      ) : (
        <View className="flex-1 items-center justify-center gap-4">
          <Text className="font-display text-[28px] text-ink">{t.caughtUp}</Text>
          <Text className="font-sans text-center text-pencil">{t.caughtUpHint}</Text>
          {skipped.length > 0 ? (
            <Pressable
              onPress={() => skipped.forEach((i) => void move(i.vacancyId, "skipped", "to_review"))}
              className="rounded-full bg-action px-6 py-3"
            >
              <Text className="font-display text-[17px] text-action-ink">{t.reviewSkipped}</Text>
            </Pressable>
          ) : null}
        </View>
      )}
    </View>
  );
}
