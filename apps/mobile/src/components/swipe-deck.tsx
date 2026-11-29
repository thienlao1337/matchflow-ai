import type { AnalysisListItem } from "@matchflow/shared";
import * as Haptics from "expo-haptics";
import { useMemo } from "react";
import { Platform, Pressable, Text, useWindowDimensions, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { decideSwipe } from "@/lib/swipe";
import { useI18n } from "@/lib/i18n";
import { AnalysisCard } from "./analysis-card";

type Decision = "shortlist" | "dismiss";

interface Props {
  items: AnalysisListItem[];
  onDecide: (vacancyId: string, decision: Decision) => void;
  onOpen: (vacancyId: string) => void;
}

/** Top card is draggable; the next one sits underneath, slightly scaled down. */
export function SwipeDeck({ items, onDecide, onOpen }: Props) {
  const [top, next] = items;
  if (!top) return null;
  return (
    <View className="flex-1 gap-5">
      <View className="flex-1">
        {next ? (
          <View className="absolute inset-0 scale-95 opacity-60" pointerEvents="none">
            <AnalysisCard item={next} />
          </View>
        ) : null}
        <TopCard key={top.vacancyId} item={top} onDecide={onDecide} onOpen={onOpen} />
      </View>
      <DeckButtons onPress={(d) => onDecide(top.vacancyId, d)} />
    </View>
  );
}

function TopCard({ item, onDecide, onOpen }: { item: AnalysisListItem } & Omit<Props, "items">) {
  const { t } = useI18n();
  const { width } = useWindowDimensions();
  const x = useSharedValue(0);
  const y = useSharedValue(0);

  // Gesture objects are memoised: recreating them every render makes
  // GestureDetector re-attach native handlers on each parent update.
  const gesture = useMemo(() => {
    const finish = (decision: Decision) => {
      if (Platform.OS !== "web") void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onDecide(item.vacancyId, decision);
    };
    const pan = Gesture.Pan()
      .activeOffsetX([-12, 12])
      .onUpdate((e) => {
        x.value = e.translationX;
        y.value = e.translationY * 0.2;
      })
      .onEnd((e) => {
        const decision = decideSwipe(e.translationX, e.velocityX, width);
        if (decision === "reset") {
          x.value = withSpring(0);
          y.value = withSpring(0);
          return;
        }
        const target = (decision === "shortlist" ? 1 : -1) * width * 1.5;
        x.value = withTiming(target, { duration: 220 }, () => scheduleOnRN(finish, decision));
      });
    const tap = Gesture.Tap().onEnd(() => scheduleOnRN(onOpen, item.vacancyId));
    return Gesture.Exclusive(pan, tap);
  }, [item.vacancyId, onDecide, onOpen, width, x, y]);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.value },
      { translateY: y.value },
      { rotate: `${interpolate(x.value, [-width, width], [-12, 12])}deg` },
    ],
  }));
  const likeStyle = useAnimatedStyle(() => ({ opacity: interpolate(x.value, [0, width * 0.3], [0, 1], "clamp") }));
  const nopeStyle = useAnimatedStyle(() => ({ opacity: interpolate(x.value, [-width * 0.3, 0], [1, 0], "clamp") }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[{ position: "absolute", inset: 0 }, cardStyle]}>
        <AnalysisCard item={item} />
        <Stamp style={likeStyle} label={t.status.shortlisted} className="left-6 border-good" textClass="text-good" />
        <Stamp style={nopeStyle} label={t.status.skipped} className="right-6 border-bad" textClass="text-bad" />
      </Animated.View>
    </GestureDetector>
  );
}

function Stamp(props: { style: object; label: string; className: string; textClass: string }) {
  return (
    <Animated.View style={[{ position: "absolute", top: "38%" }, props.style]} pointerEvents="none">
      <View className={`rounded-lg border-2 px-3 py-1 ${props.className}`}>
        <Text className={`text-lg font-black ${props.textClass}`}>{props.label}</Text>
      </View>
    </Animated.View>
  );
}

function DeckButtons({ onPress }: { onPress: (d: Decision) => void }) {
  const { t } = useI18n();
  return (
    <View className="flex-row justify-center gap-6">
      <Pressable
        accessibilityLabel={t.skip}
        onPress={() => onPress("dismiss")}
        className="size-16 items-center justify-center rounded-full border border-border bg-surface"
      >
        <Text className="text-2xl text-bad">✕</Text>
      </Pressable>
      <Pressable
        accessibilityLabel={t.shortlist}
        onPress={() => onPress("shortlist")}
        className="size-16 items-center justify-center rounded-full bg-accent"
      >
        <Text className="text-2xl text-accent-fg">★</Text>
      </Pressable>
    </View>
  );
}
