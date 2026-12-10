"use client";

import { LanguageLevelSchema, SeniorityLevelSchema, type CandidateProfile } from "@matchflow/shared";
import { useState, type ReactNode } from "react";
import { useI18n } from "@/lib/i18n/provider";
import {
  languageLevel,
  toDraft,
  withLanguage,
  withSkill,
  withSkillLevel,
  withoutSkill,
  type ProfileDraft,
} from "@/lib/profile-draft";
import { Button } from "../ui/button";
import { useProfileSave } from "./use-profile-save";

const FIELD = "w-full min-w-0 border-0 border-b border-ink/40 bg-transparent px-0 py-1 outline-none focus:border-action";
const SELECT = "border-0 border-b border-ink/40 bg-sheet-2 px-1 py-1 outline-none focus:border-action";
const SKILL_LEVELS = [1, 2, 3, 4, 5] as const;

/** Edit form for the candidate sheet; saving persists the profile for new analyses and letters. */
interface Props {
  profile: CandidateProfile;
  onCancel: () => void;
  onSaved: () => void;
}

export function ProfileEditor({ profile, onCancel, onSaved }: Props) {
  const { t } = useI18n();
  const e = t.profileEditor;
  const [draft, setDraft] = useState<ProfileDraft>(() => toDraft(profile));
  const [newSkill, setNewSkill] = useState("");
  const { save, saving } = useProfileSave(profile.id, onSaved);
  const set = <K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const languageSelect = (code: string, label: string) => (
    <Field label={label}>
      <select
        value={languageLevel(draft, code) ?? ""}
        onChange={(ev) => setDraft((d) => withLanguage(d, code, LanguageLevelSchema.nullable().parse(ev.target.value || null)))}
        className={SELECT}
      >
        <option value="">–</option>
        {LanguageLevelSchema.options.map((l) => (
          <option key={l} value={l}>
            {l === "native" ? e.native : l}
          </option>
        ))}
      </select>
    </Field>
  );

  return (
    <form
      className="space-y-3"
      onSubmit={(ev) => {
        ev.preventDefault();
        void save(draft);
      }}
    >
      <p className="text-[14px] text-pencil">{e.hint}</p>
      <Field label={t.simulator.name}>
        <input required maxLength={120} value={draft.fullName} onChange={(ev) => set("fullName", ev.target.value)} className={FIELD} />
      </Field>
      <Field label={e.headline}>
        <input required maxLength={160} value={draft.headline} onChange={(ev) => set("headline", ev.target.value)} className={FIELD} />
      </Field>
      <Field label={e.location}>
        <input required maxLength={120} value={draft.location} onChange={(ev) => set("location", ev.target.value)} className={FIELD} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label={e.seniority}>
          <select value={draft.seniority} onChange={(ev) => set("seniority", SeniorityLevelSchema.parse(ev.target.value))} className={SELECT}>
            {SeniorityLevelSchema.options.map((s) => (
              <option key={s} value={s}>
                {t.simulator.seniority[s]}
              </option>
            ))}
          </select>
        </Field>
        <Field label={e.years}>
          <input
            type="number"
            min={0}
            max={60}
            step={0.5}
            value={draft.yearsOfExperience}
            onChange={(ev) => set("yearsOfExperience", Math.max(0, Number(ev.target.value) || 0))}
            className={FIELD}
          />
        </Field>
        {languageSelect("de", e.german)}
        {languageSelect("en", e.english)}
      </div>

      <fieldset>
        <legend className="mb-1 font-display text-[16px] font-semibold">{t.simulator.skills}</legend>
        <ul className="space-y-1">
          {draft.skills.map((s) => (
            <li key={s.name} className="flex items-center gap-2 text-[15px]">
              <span className="min-w-0 flex-1 truncate">{s.name}</span>
              <select
                aria-label={e.level(s.name)}
                value={s.level}
                onChange={(ev) => setDraft((d) => withSkillLevel(d, s.name, Number(ev.target.value)))}
                className={SELECT}
              >
                {SKILL_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
              <button
                type="button"
                aria-label={e.remove(s.name)}
                disabled={draft.skills.length === 1}
                onClick={() => setDraft((d) => withoutSkill(d, s.name))}
                className="-my-1 px-2 py-1 text-[18px] leading-none text-pencil hover:text-pen disabled:opacity-30"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex gap-2">
          <input
            value={newSkill}
            maxLength={40}
            placeholder={t.simulator.addPlaceholder}
            aria-label={t.simulator.addPlaceholder}
            onChange={(ev) => setNewSkill(ev.target.value)}
            onKeyDown={(ev) => {
              if (ev.key !== "Enter") return;
              ev.preventDefault();
              setDraft((d) => withSkill(d, newSkill));
              setNewSkill("");
            }}
            className={`${FIELD} placeholder:text-pencil`}
          />
          <button
            type="button"
            onClick={() => {
              setDraft((d) => withSkill(d, newSkill));
              setNewSkill("");
            }}
            className="font-display font-semibold text-action hover:underline"
          >
            {t.simulator.add}
          </button>
        </div>
      </fieldset>

      <Field label={e.about}>
        <textarea rows={4} maxLength={2000} value={draft.about} onChange={(ev) => set("about", ev.target.value)} className={`${FIELD} resize-y`} />
      </Field>

      <div className="flex flex-wrap gap-3 pt-2">
        <Button type="submit" disabled={saving}>
          {saving ? e.saving : e.save}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel} disabled={saving}>
          {e.cancel}
        </Button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-0.5">
      <span className="text-[13px] text-pencil">{label}</span>
      {children}
    </label>
  );
}
