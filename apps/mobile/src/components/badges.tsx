import { RECOMMENDATION_LABEL, RECOMMENDATION_TONE, scoreTone, type Recommendation } from "@matchflow/shared";
import { Text, View } from "react-native";
import type { DataSource } from "@/lib/api";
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
  const tone = TONE_CLASS[RECOMMENDATION_TONE[value]];
  return (
    <View className={`rounded-full px-3 py-1 ${tone.bg}`}>
      <Text className={`text-xs font-semibold ${tone.text}`}>{RECOMMENDATION_LABEL[value]}</Text>
    </View>
  );
}

export function SourcePill({ source }: { source: DataSource }) {
  return source === "api" ? null : (
    <View className="self-start rounded-full bg-warn-bg px-3 py-1">
      <Text className="text-xs font-medium text-warn">Offline demo data · API unreachable</Text>
    </View>
  );
}
