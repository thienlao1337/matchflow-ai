import type { AnalysisListItem } from "@matchflow/shared";
import { Link } from "expo-router";
import { FlatList, Pressable, Text, View } from "react-native";
import { ScoreBadge } from "@/components/badges";
import { ErrorState, Loading } from "@/components/states";
import { api } from "@/lib/api";
import { useDecisions } from "@/lib/decisions";
import { useResource } from "@/lib/use-resource";

function Row({ item }: { item: AnalysisListItem }) {
  return (
    <Link href={{ pathname: "/analysis/[id]", params: { id: item.vacancyId } }} asChild>
      <Pressable className="flex-row items-center gap-4 rounded-2xl border border-border bg-surface p-4">
        <ScoreBadge score={item.matchScore} />
        <View className="flex-1">
          <Text className="font-semibold text-text">{item.title}</Text>
          <Text className="text-sm text-muted">{item.company}</Text>
        </View>
        <Text className="text-muted">›</Text>
      </Pressable>
    </Link>
  );
}

export default function ShortlistScreen() {
  const { state, reload } = useResource("analyses", api.listAnalyses);
  const { decisions } = useDecisions();
  if (state.status === "loading") return <Loading />;
  if (state.status === "error") return <ErrorState error={state.error} onRetry={reload} />;

  const items = state.value.data.filter((i) => decisions.get(i.vacancyId) === "shortlist");
  return (
    <FlatList
      className="flex-1 bg-bg"
      contentContainerClassName="gap-3 p-5"
      data={items}
      keyExtractor={(i) => i.vacancyId}
      renderItem={({ item }) => <Row item={item} />}
      ListEmptyComponent={
        <Text className="pt-10 text-center text-muted">Swipe right on a vacancy to shortlist it.</Text>
      }
    />
  );
}
