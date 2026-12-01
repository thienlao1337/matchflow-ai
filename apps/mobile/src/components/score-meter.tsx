import { HIGH_MATCH_THRESHOLD, LOW_MATCH_THRESHOLD } from "@matchflow/shared";
import { useEffect } from "react";
import { Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useI18n } from "@/lib/i18n";

/** Big figure on a ruler with the 50 / 80 verdict zones, as on the web. */
export function ScoreMeter({ score }: { score: number }) {
  const { t } = useI18n();
  const position = useSharedValue(0);
  useEffect(() => {
    position.value = withTiming(score, { duration: 700 });
  }, [position, score]);
  const marker = useAnimatedStyle(() => ({ left: `${position.value}%` }));

  return (
    <View className="gap-3">
      <View className="flex-row items-baseline gap-2">
        <Text className="font-display text-[80px] leading-[80px] text-ink">{score}</Text>
        <Text className="font-display text-[18px] text-pencil">{t.match}</Text>
      </View>
      <View>
        <View className="h-1.5 flex-row overflow-hidden">
          <View className="bg-bad-soft" style={{ width: `${LOW_MATCH_THRESHOLD}%` }} />
          <View className="bg-warn-soft" style={{ width: `${HIGH_MATCH_THRESHOLD - LOW_MATCH_THRESHOLD}%` }} />
          <View className="flex-1 bg-good-soft" />
        </View>
        <View className="h-px bg-ink" />
        <Animated.View className="absolute -top-2 h-0 w-0" style={marker}>
          <View
            style={{
              marginLeft: -5,
              borderLeftWidth: 5,
              borderRightWidth: 5,
              borderTopWidth: 7,
              borderLeftColor: "transparent",
              borderRightColor: "transparent",
              borderTopColor: "#1f2a44",
            }}
          />
        </Animated.View>
        <View className="mt-1 h-4">
          {[0, LOW_MATCH_THRESHOLD, HIGH_MATCH_THRESHOLD, 100].map((v) => (
            <Text
              key={v}
              className="absolute font-display text-[11px] text-pencil"
              style={v === 100 ? { right: 0 } : { left: `${v}%`, transform: [{ translateX: v === 0 ? 0 : -7 }] }}
            >
              {v}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}
