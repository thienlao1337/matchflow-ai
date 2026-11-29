import { normalizeSkill } from "@matchflow/shared";
import { Link, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { RecommendationBadge, SourcePill } from "@/components/badges";
import { ScoreMeter } from "@/components/score-meter";
import { SkillGroup } from "@/components/skill-group";
import { ErrorState, Loading } from "@/components/states";
import { api } from "@/lib/api";
import { useResource } from "@/lib/use-resource";

function Section({ index, children }: { index: number; children: React.ReactNode }) {
  return (
    <Animated.View entering={FadeInDown.delay(index * 80)} className="gap-3 rounded-2xl border border-border bg-surface p-5">
      {children}
    </Animated.View>
  );
}

export default function AnalysisScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, reload } = useResource(`analysis:${id}`, () => api.getAnalysis(id));
  if (state.status === "loading") return <Loading />;
  if (state.status === "error") return <ErrorState error={state.error} onRetry={reload} />;

  const { requirements: req, analysis, coverLetter } = state.value.data;
  const matchedNice = new Set(analysis.matchedNiceToHave.map(normalizeSkill));
  const otherNice = req.niceToHaveSkills.filter((s) => !matchedNice.has(normalizeSkill(s)));

  return (
    <ScrollView className="flex-1 bg-bg" contentContainerClassName="gap-4 p-5 pb-10">
      <SourcePill source={state.value.source} />
      <Section index={0}>
        <View className="flex-row gap-2">
          <RecommendationBadge value={analysis.recommendation} />
        </View>
        <Text className="text-2xl font-bold text-text">{req.title}</Text>
        <Text className="text-muted">
          {[req.company, req.location, req.location.toLowerCase().includes(req.remotePolicy) ? null : req.remotePolicy]
            .filter(Boolean)
            .join(" · ")}
        </Text>
        <ScoreMeter score={analysis.matchScore} />
      </Section>
      <Section index={1}>
        <SkillGroup title="Must-have · you have" skills={analysis.matchedSkills} kind="matched" />
        <SkillGroup title="Must-have · missing" skills={analysis.missingSkills} kind="missing" />
        <SkillGroup title="Nice to have · you have" skills={analysis.matchedNiceToHave} kind="matched" />
        <SkillGroup title="Nice to have · other" skills={otherNice} kind="nice" />
      </Section>
      <Section index={2}>
        <Text className="text-xs font-semibold uppercase tracking-wide text-muted">Salary</Text>
        <Text className="text-lg font-semibold text-text">{analysis.salaryEstimate}</Text>
        {analysis.redFlags.map((flag) => (
          <Text key={flag} className="text-bad">
            ⚠ {flag}
          </Text>
        ))}
      </Section>
      {coverLetter ? (
        <Link href={{ pathname: "/analysis/[id]/letter", params: { id } }} asChild>
          <Pressable className="items-center rounded-2xl bg-accent p-4">
            <Text className="text-base font-semibold text-accent-fg">Preview Anschreiben</Text>
          </Pressable>
        </Link>
      ) : (
        <Text className="text-center text-muted">No letter — the match is too weak.</Text>
      )}
    </ScrollView>
  );
}
