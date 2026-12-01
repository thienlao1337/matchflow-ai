import { normalizeSkill } from "@matchflow/shared";
import { Link, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { RecommendationBadge, SourcePill } from "@/components/badges";
import { ScoreMeter } from "@/components/score-meter";
import { SkillGroup } from "@/components/skill-group";
import { ErrorState, Loading } from "@/components/states";
import { api } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { useResource } from "@/lib/use-resource";

function Section({ index, children }: { index: number; children: React.ReactNode }) {
  return (
    <Animated.View entering={FadeInDown.delay(index * 80)} className="gap-3 rounded-md border border-rule bg-sheet p-5">
      {children}
    </Animated.View>
  );
}

export default function AnalysisScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const { state, reload } = useResource(`analysis:${id}`, () => api.getAnalysis(id));
  if (state.status === "loading") return <Loading />;
  if (state.status === "error") return <ErrorState error={state.error} onRetry={reload} />;

  const { requirements: req, analysis, coverLetter } = state.value.data;
  const matchedNice = new Set(analysis.matchedNiceToHave.map(normalizeSkill));
  const otherNice = req.niceToHaveSkills.filter((s) => !matchedNice.has(normalizeSkill(s)));

  return (
    <ScrollView className="flex-1 bg-page" contentContainerClassName="gap-4 p-5 pb-10">
      <SourcePill source={state.value.source} />
      <Section index={0}>
        <View className="flex-row gap-2">
          <RecommendationBadge value={analysis.recommendation} />
        </View>
        <Text className="font-display text-[30px] leading-[34px] text-ink">{req.title}</Text>
        <Text className="font-sans text-pencil">
          {req.company}, {req.location}
        </Text>
        <ScoreMeter score={analysis.matchScore} />
      </Section>
      <Section index={1}>
        <SkillGroup title={t.mustHave} skills={analysis.matchedSkills} kind="matched" />
        <SkillGroup title={t.mustMissing} skills={analysis.missingSkills} kind="missing" />
        <SkillGroup title={t.niceHave} skills={analysis.matchedNiceToHave} kind="matched" />
        <SkillGroup title={t.niceOther} skills={otherNice} kind="nice" />
      </Section>
      <Section index={2}>
        <Text className="font-sans text-sm text-pencil">{t.salary}</Text>
        <Text className="font-sans-medium text-lg text-ink">{analysis.salaryEstimate}</Text>
        {analysis.redFlags.map((flag) => (
          <Text key={flag} className="font-sans text-bad">
            ⚠ {flag}
          </Text>
        ))}
      </Section>
      {coverLetter ? (
        <Link href={{ pathname: "/analysis/[id]/letter", params: { id } }} asChild>
          <Pressable className="items-center rounded bg-action p-4">
            <Text className="font-display text-[17px] text-action-ink">{t.previewLetter}</Text>
          </Pressable>
        </Link>
      ) : (
        <Text className="font-sans text-center text-pencil">{t.noLetter}</Text>
      )}
    </ScrollView>
  );
}
