import type { AnalysisListItem } from "@matchflow/shared";
import { memo } from "react";
import { Text, View } from "react-native";
import { useI18n } from "@/lib/i18n";
import { RecommendationBadge, ScoreBadge } from "./badges";
import { SkillGroup } from "./skill-group";

/** A vacancy as a sheet of paper. Memoised: the deck re-renders on every decision, cards don't need to. */
export const AnalysisCard = memo(function AnalysisCard({ item }: { item: AnalysisListItem }) {
  const { t } = useI18n();
  return (
    <View
      className="flex-1 justify-between rounded-md border border-rule bg-sheet p-6"
      style={{ shadowColor: "#1f2a44", shadowOpacity: 0.12, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 3 }}
    >
      <View className="gap-3">
        <View className="flex-row items-start justify-between">
          <ScoreBadge score={item.matchScore} size="lg" />
          <RecommendationBadge value={item.recommendation} />
        </View>
        <Text className="font-display text-[28px] leading-[32px] text-ink">{item.title}</Text>
        <Text className="font-sans text-base text-pencil">
          {item.company}, {item.location}
        </Text>
      </View>
      <View className="gap-4 border-t border-rule pt-4">
        <SkillGroup title={t.youHave} skills={item.matchedSkills} kind="matched" />
        <SkillGroup title={t.missing} skills={item.missingSkills} kind="missing" />
      </View>
      <Text className="text-center font-sans text-xs text-pencil">{t.cardHint}</Text>
    </View>
  );
});
