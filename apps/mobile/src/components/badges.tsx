import { RECOMMENDATION_TONE, scoreTone, type Recommendation } from "@matchflow/shared";
import { Text, View } from "react-native";
import type { DataSource } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { Stamp } from "./stamp";
import { TONE_CLASS } from "./tone";

/** Score as a condensed figure in the verdict's ink. */
export function ScoreBadge({ score, size = "md" }: { score: number; size?: "md" | "lg" }) {
  return (
    <Text className={`font-display ${size === "lg" ? "text-[40px]" : "text-[28px]"} leading-none ${TONE_CLASS[scoreTone(score)].text}`}>
      {score}
    </Text>
  );
}

export function RecommendationBadge({ value, size = "md" }: { value: Recommendation; size?: "sm" | "md" | "lg" }) {
  const { t } = useI18n();
  return (
    <Stamp tone={RECOMMENDATION_TONE[value]} size={size}>
      {t.verdict[value]}
    </Stamp>
  );
}

export function SourcePill({ source }: { source: DataSource }) {
  const { t } = useI18n();
  return source === "api" ? null : (
    <View className="self-start border-l-2 border-pencil pl-2">
      <Text className="font-sans text-xs text-pencil">{t.offline}</Text>
    </View>
  );
}
