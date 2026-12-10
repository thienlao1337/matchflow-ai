"use client";

import { normalizeSkill, type CandidateProfile, type LanguageLevel } from "@matchflow/shared";
import { useState, type Dispatch, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n/provider";
import { isSimulating, type Simulation, type SimulationAction } from "@/lib/simulation";
import { Card, CardHeader } from "../ui/card";
import { ProfileEditor } from "./profile-editor";

const GERMAN_LEVELS: readonly LanguageLevel[] = ["B2", "C1"];

interface Props {
  profile: CandidateProfile;
  suggestions: string[];
  sim: Simulation;
  dispatch: Dispatch<SimulationAction>;
}

/** The candidate as a filled-in form (Personalbogen). Ticking boxes re-scores every vacancy. */
export function CandidateSimulator({ profile, suggestions, sim, dispatch }: Props) {
  const { t } = useI18n();
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState(false);
  const ownGerman = profile.languages.find((l) => l.code === "de")?.level ?? "B2";
  const german = sim.german ?? ownGerman;
  const addedKeys = new Set(sim.added.map(normalizeSkill));
  const typed = sim.added.filter((s) => !suggestions.some((x) => normalizeSkill(x) === normalizeSkill(s)));
  const active = isSimulating(sim);

  return (
    <Card variant="form" className={cn("lg:sticky lg:top-4", active && "border-action/60")}>
      <CardHeader
        title={t.simulator.title}
        aside={
          editing ? null : (
            <div className="flex gap-4">
              {active ? (
                <button type="button" onClick={() => dispatch({ type: "reset" })} className="font-display font-semibold text-action hover:underline">
                  {t.simulator.reset}
                </button>
              ) : null}
              <button type="button" onClick={() => setEditing(true)} className="font-display font-semibold text-action hover:underline">
                {t.profileEditor.edit}
              </button>
            </div>
          )
        }
      />
      {editing ? (
        <ProfileEditor
          profile={profile}
          onCancel={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            dispatch({ type: "reset" });
          }}
        />
      ) : (
        <>
          <dl className="space-y-2 border-b border-rule pb-4">
            <Line label={t.simulator.name}>{profile.fullName}</Line>
            <Line label={t.simulator.experience}>
              {t.simulator.seniority[profile.seniority]}, {t.simulator.years(profile.yearsOfExperience)}
            </Line>
          </dl>
          <p className="mt-4 text-[14px] text-pencil">{t.simulator.hint}</p>

          <Group title={t.simulator.skills}>
            {profile.skills.map((s) => (
              <Check key={s.name} checked={!sim.disabled.has(normalizeSkill(s.name))} onToggle={() => dispatch({ type: "toggleOwn", skill: s.name })}>
                {s.name}
              </Check>
            ))}
          </Group>

          <Group title={t.simulator.wouldAdd}>
            {[...suggestions, ...typed].map((s) => (
              <Check key={s} added checked={addedKeys.has(normalizeSkill(s))} onToggle={() => dispatch({ type: "toggleAdded", skill: s })}>
                {s}
              </Check>
            ))}
          </Group>
          <form
            className="mt-2 flex gap-2"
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
              className="min-w-0 flex-1 border-0 border-b border-ink/40 bg-transparent px-0 py-1 outline-none placeholder:text-pencil focus:border-action"
            />
            <button type="submit" className="font-display font-semibold text-action hover:underline">
              {t.simulator.add}
            </button>
          </form>

          <fieldset className="mt-5 flex items-center justify-between gap-3 border-t border-rule pt-4">
            <legend className="float-left font-display text-[16px] font-semibold">{t.simulator.german}</legend>
            <div className="flex gap-4">
              {GERMAN_LEVELS.map((level) => (
                <label key={level} className="flex cursor-pointer items-center gap-1.5 font-display text-[16px] font-semibold">
                  <input
                    type="radio"
                    name="german"
                    checked={german === level}
                    onChange={() => dispatch({ type: "setGerman", level: level === ownGerman ? null : level })}
                    className="size-4 accent-[var(--action)]"
                  />
                  {level}
                </label>
              ))}
            </div>
          </fieldset>

          {active ? <p className="mt-4 border-l-2 border-action pl-3 text-[14px] text-action">{t.simulator.simulated}</p> : null}
        </>
      )}
    </Card>
  );
}

function Line({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline gap-2">
      <dt className="w-24 shrink-0 text-[13px] text-pencil">{label}</dt>
      <dd className="min-w-0 flex-1 border-b border-dotted border-ink/30 font-medium">{children}</dd>
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-5">
      <h3 className="mb-2 font-display text-[16px] font-semibold">{title}</h3>
      <div className="grid grid-cols-2 gap-x-3 gap-y-1">{children}</div>
    </div>
  );
}

/** A form checkbox: a tick in ink; skills you would add tick in action blue. */
function Check({ checked, added, onToggle, children }: { checked: boolean; added?: boolean; onToggle: () => void; children: string }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onToggle}
      className={cn(
        "flex min-w-0 items-center gap-2 rounded-sm py-0.5 text-left text-[15px] transition-colors hover:bg-sheet",
        !checked && "text-pencil",
        checked && added && "text-action",
      )}
    >
      <svg viewBox="0 0 14 14" className="size-3.5 shrink-0" aria-hidden>
        <rect x="0.75" y="0.75" width="12.5" height="12.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray={added && !checked ? "2 2" : undefined} />
        {checked ? <path d="M3 7.4l2.6 2.6L11 4.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /> : null}
      </svg>
      <span className="truncate">{children}</span>
    </button>
  );
}
