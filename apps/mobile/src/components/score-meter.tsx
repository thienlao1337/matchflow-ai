import { scoreTone } from "@matchflow/shared";
import { useEffect } from "react";
import { Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useI18n } from "@/lib/i18n";
import { TONE_CLASS } from "./tone";

export function ScoreMeter({ score }: { score: number }) {
  const { t } = useI18n();
  const tone = TONE_CLASS[scoreTone(score)];
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withTiming(score, { duration: 700 });
  }, [progress, score]);
  const fill = useAnimatedStyle(() => ({ width: `${progress.value}%` }));

  return (
    <View className="gap-2">
      <View className="flex-row items-baseline gap-2">
        <Text className={`text-5xl font-bold ${tone.text}`}>{score}</Text>
        <Text className="text-muted">{t.match}</Text>
      </View>
      <View className="h-3 overflow-hidden rounded-full bg-surface-muted">
        <Animated.View className={`h-full rounded-full ${tone.fill}`} style={fill} />
      </View>
    </View>
  );
}
