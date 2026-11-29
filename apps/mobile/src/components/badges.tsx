import { RECOMMENDATION_TONE, scoreTone, type Recommendation } from "@matchflow/shared";
import { Text, View } from "react-native";
import type { DataSource } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { TONE_CLASS } from "./tone";

export function ScoreBadge({ score }: { score: number }) {
  const tone = TONE_CLASS[scoreTone(score)];
  return (
    <View className={`rounded-full px-3 py-1 ${tone.bg}`}>
      <Text className={`text-sm font-semibold ${tone.text}`}>{score}</Text>
    </View>
  );
}

export function RecommendationBadge({ value }: { value: Recommendation }) {
  const { t } = useI18n();
  const tone = TONE_CLASS[RECOMMENDATION_TONE[value]];
  return (
    <View className={`rounded-full px-3 py-1 ${tone.bg}`}>
      <Text className={`text-xs font-semibold ${tone.text}`}>{t.verdict[value]}</Text>
    </View>
  );
}

export function SourcePill({ source }: { source: DataSource }) {
  const { t } = useI18n();
  return source === "api" ? null : (
    <View className="self-start rounded-full bg-warn-bg px-3 py-1">
      <Text className="text-xs font-medium text-warn">{t.offline}</Text>
    </View>
  );
}
