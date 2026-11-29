import { Text, View } from "react-native";

type Kind = "matched" | "missing" | "nice";

const STYLE: Record<Kind, { chip: string; text: string; icon: string }> = {
  matched: { chip: "bg-good-bg", text: "text-good", icon: "✓" },
  missing: { chip: "bg-bad-bg", text: "text-bad", icon: "✕" },
  nice: { chip: "bg-surface-muted", text: "text-muted", icon: "+" },
};

export function SkillGroup({ title, skills, kind }: { title: string; skills: string[]; kind: Kind }) {
  if (skills.length === 0) return null;
  const s = STYLE[kind];
  return (
    <View className="gap-2">
      <Text className="text-xs font-semibold uppercase tracking-wide text-muted">{title}</Text>
      <View className="flex-row flex-wrap gap-2">
        {skills.map((skill) => (
          <View key={skill} className={`rounded-lg px-3 py-1.5 ${s.chip}`}>
            <Text className={`text-sm ${s.text}`}>
              {s.icon} {skill}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
