import type { Tone } from "@matchflow/shared";
import { Text, View } from "react-native";
import { TONE_CLASS } from "./tone";

const SIZE = {
  sm: { box: "rounded-[3px] border-[1.5px] px-1.5 py-0.5", text: "text-[11px]" },
  md: { box: "rounded-[4px] border-2 px-2.5 py-1", text: "text-[15px]" },
  lg: { box: "rounded-[5px] border-[3px] px-3.5 py-1.5", text: "text-[24px]" },
} as const;

/** Rubber stamp, as on the web: the only place set in capitals. */
export function Stamp({ tone, children, size = "md", rotate = -4 }: { tone: Tone; children: string; size?: keyof typeof SIZE; rotate?: number }) {
  const c = TONE_CLASS[tone];
  return (
    <View className={`self-start ${SIZE[size].box} ${c.border}`} style={{ transform: [{ rotate: `${rotate}deg` }] }}>
      <Text className={`font-display-bold uppercase tracking-[1.5px] ${SIZE[size].text} ${c.text}`}>{children}</Text>
    </View>
  );
}
