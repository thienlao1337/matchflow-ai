import type { AnalysisListItem } from "@matchflow/shared";
import { memo } from "react";
import { Text, View } from "react-native";
import { RecommendationBadge, ScoreBadge } from "./badges";

/** Static card body. Memoised: the deck re-renders on every decision, cards don't need to. */
export const AnalysisCard = memo(function AnalysisCard({ item }: { item: AnalysisListItem }) {
  return (
    <View className="flex-1 justify-between rounded-3xl border border-border bg-surface p-6">
      <View className="gap-3">
        <View className="flex-row items-center justify-between">
          <RecommendationBadge value={item.recommendation} />
          <ScoreBadge score={item.matchScore} />
        </View>
        <Text className="text-2xl font-bold text-text">{item.title}</Text>
        <Text className="text-base text-muted">
          {item.company} · {item.location}
        </Text>
      </View>
      <View className="gap-4">
        <SkillLine label="You have" skills={item.matchedSkills} tone="text-good" />
        <SkillLine label="Missing" skills={item.missingSkills} tone="text-bad" />
      </View>
      <Text className="text-center text-xs text-muted">Tap for details · swipe → shortlist · ← skip</Text>
    </View>
  );
});

function SkillLine({ label, skills, tone }: { label: string; skills: string[]; tone: string }) {
  return (
    <View className="gap-1">
      <Text className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</Text>
      <Text className={`text-base ${tone}`}>{skills.length ? skills.join(" · ") : "—"}</Text>
    </View>
  );
}
