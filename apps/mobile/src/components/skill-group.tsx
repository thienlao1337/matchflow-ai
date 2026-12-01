import { Text, View } from "react-native";

type Kind = "matched" | "missing" | "nice";

/**
 * Same marks as the web: highlighter for what you have, red pen underline for
 * missing must-haves, pencil for nice-to-haves. (React Native has no wavy underline
 * and RN Web ignores the decoration colour, so the red pen colours the word itself.)
 */
const STYLE: Record<Kind, { text: string; box: string }> = {
  matched: { text: "text-ink", box: "bg-marker rounded-[3px] px-1" },
  missing: { text: "text-pen underline", box: "" },
  nice: { text: "text-pencil underline decoration-pencil", box: "" },
};

export function SkillGroup({ title, skills, kind }: { title: string; skills: string[]; kind: Kind }) {
  if (skills.length === 0) return null;
  const s = STYLE[kind];
  return (
    <View className="gap-2">
      <Text className="font-display text-[15px] text-pencil">{title}</Text>
      <View className="flex-row flex-wrap gap-x-3 gap-y-1.5">
        {skills.map((skill) => (
          <View key={skill} className={s.box}>
            <Text
              className={`font-sans-medium text-[16px] ${s.text}`}
            >
              {skill}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
