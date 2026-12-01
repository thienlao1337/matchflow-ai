import type { AnalysisListItem } from "@matchflow/shared";
import { Link } from "expo-router";
import { FlatList, Pressable, Text, View } from "react-native";
import { ScoreBadge } from "@/components/badges";
import { ErrorState, Loading } from "@/components/states";
import { api } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { useStatuses } from "@/lib/statuses";
import { useResource } from "@/lib/use-resource";

function Row({ item }: { item: AnalysisListItem }) {
  return (
    <Link href={{ pathname: "/analysis/[id]", params: { id: item.vacancyId } }} asChild>
      <Pressable className="flex-row items-center gap-4 rounded-md border border-rule bg-sheet p-4">
        <ScoreBadge score={item.matchScore} />
        <View className="flex-1">
          <Text className="font-sans text-ink">{item.title}</Text>
          <Text className="font-sans text-sm text-pencil">{item.company}</Text>
        </View>
        <Text className="font-sans text-pencil">›</Text>
      </Pressable>
    </Link>
  );
}

export default function ShortlistScreen() {
  const { state, reload } = useResource("analyses", api.listAnalyses);
  const { statusOf } = useStatuses();
  const { t } = useI18n();
  if (state.status === "loading") return <Loading />;
  if (state.status === "error") return <ErrorState error={state.error} onRetry={reload} />;

  const items = state.value.data.filter((i) => statusOf(i) === "shortlisted");
  return (
    <FlatList
      className="flex-1 bg-page"
      contentContainerClassName="gap-3 p-5"
      data={items}
      keyExtractor={(i) => i.vacancyId}
      renderItem={({ item }) => <Row item={item} />}
      ListEmptyComponent={
        <Text className="font-sans pt-10 text-center text-pencil">{t.shortlistEmpty}</Text>
      }
    />
  );
}
