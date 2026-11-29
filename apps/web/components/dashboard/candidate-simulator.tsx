"use client";

import { normalizeSkill, type CandidateProfile, type LanguageLevel } from "@matchflow/shared";
import { useState, type Dispatch } from "react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n/provider";
import { isSimulating, type Simulation, type SimulationAction } from "@/lib/simulation";
import { Card, CardHeader } from "../ui/card";
import { Segmented } from "../ui/segmented";

const GERMAN_LEVELS: readonly LanguageLevel[] = ["B2", "C1"];

interface Props {
  profile: CandidateProfile;
  suggestions: string[];
  sim: Simulation;
  dispatch: Dispatch<SimulationAction>;
}

export function CandidateSimulator({ profile, suggestions, sim, dispatch }: Props) {
  const { t } = useI18n();
  const [draft, setDraft] = useState("");
  const ownGerman = profile.languages.find((l) => l.code === "de")?.level ?? "B2";
  const german = sim.german ?? ownGerman;
  const addedKeys = new Set(sim.added.map(normalizeSkill));
  const typed = sim.added.filter((s) => !suggestions.some((x) => normalizeSkill(x) === normalizeSkill(s)));
  const active = isSimulating(sim);

  return (
    <Card className={cn("lg:sticky lg:top-4", active && "border-accent/50")}>
      <CardHeader
        title={t.simulator.title}
        aside={
          active ? (
            <button type="button" onClick={() => dispatch({ type: "reset" })} className="text-sm text-accent hover:underline">
              {t.simulator.reset}
            </button>
          ) : null
        }
      />
      <p className="font-semibold">{profile.fullName}</p>
      <p className="text-sm text-muted">{profile.headline}</p>
      <p className="mt-1 text-xs text-muted">
        {t.simulator.seniority[profile.seniority]}, {t.simulator.years(profile.yearsOfExperience)}
      </p>
      <p className="mt-4 text-sm text-muted">{t.simulator.hint}</p>

      <Group title={t.simulator.skills}>
        {profile.skills.map((s) => (
          <Chip key={s.name} on={!sim.disabled.has(normalizeSkill(s.name))} onClick={() => dispatch({ type: "toggleOwn", skill: s.name })}>
            {s.name}
          </Chip>
        ))}
      </Group>

      <Group title={t.simulator.wouldAdd}>
        {[...suggestions, ...typed].map((s) => (
          <Chip key={s} on={addedKeys.has(normalizeSkill(s))} added onClick={() => dispatch({ type: "toggleAdded", skill: s })}>
            {s}
          </Chip>
        ))}
        <form
          className="flex w-full gap-1.5 pt-1"
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.trim()) return;
            if (!addedKeys.has(normalizeSkill(draft))) dispatch({ type: "toggleAdded", skill: draft });
            setDraft("");
          }}
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={t.simulator.addPlaceholder}
            aria-label={t.simulator.addPlaceholder}
            maxLength={40}
            className="min-w-0 flex-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-sm outline-none focus:border-accent"
          />
          <button type="submit" className="rounded-lg bg-surface-muted px-3 text-sm font-medium hover:text-accent">
            {t.simulator.add}
          </button>
        </form>
      </Group>

      <div className="mt-5 flex items-center justify-between gap-3">
        <span className="text-sm font-medium">{t.simulator.german}</span>
        <Segmented
          label={t.simulator.german}
          size="sm"
          options={GERMAN_LEVELS.map((l) => ({ value: l, label: l }))}
          value={GERMAN_LEVELS.includes(german) ? german : "B2"}
          onChange={(level) => dispatch({ type: "setGerman", level: level === ownGerman ? null : level })}
        />
      </div>

      {active ? <p className="mt-4 rounded-lg bg-accent-soft px-3 py-2 text-xs text-accent">{t.simulator.simulated}</p> : null}
    </Card>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-5">
      <h3 className="mb-2 text-sm font-medium">{title}</h3>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

/** Own skills: solid when on, struck through when off. Added skills: dashed until switched on. */
function Chip({ on, added, onClick, children }: { on: boolean; added?: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "rounded-lg border px-2.5 py-1 text-sm transition-colors",
        on && !added && "border-transparent bg-surface-muted text-text",
        on && added && "border-transparent bg-accent-soft text-accent",
        !on && !added && "border-border text-muted line-through decoration-muted/60",
        !on && added && "border-dashed border-border text-muted hover:border-accent hover:text-accent",
      )}
    >
      {on && added ? "+ " : ""}
      {children}
    </button>
  );
}
