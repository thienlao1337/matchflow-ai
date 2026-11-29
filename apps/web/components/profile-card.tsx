import type { CandidateProfile } from "@matchflow/shared";
import { Card, CardTitle } from "./ui/card";

export function ProfileCard({ profile }: { profile: CandidateProfile }) {
  const top = [...profile.skills].sort((a, b) => b.level - a.level).slice(0, 8);
  return (
    <Card>
      <CardTitle hint={`${profile.seniority} · ${profile.yearsOfExperience} yrs`}>Candidate</CardTitle>
      <div className="font-semibold">{profile.fullName}</div>
      <p className="text-sm text-muted">{profile.headline}</p>
      <ul className="mt-4 space-y-2">
        {top.map((skill) => (
          <li key={skill.name} className="flex items-center gap-3 text-sm">
            <span className="w-28 shrink-0 truncate">{skill.name}</span>
            <span className="h-1.5 flex-1 rounded-full bg-surface-muted">
              <span className="block h-full rounded-full bg-accent" style={{ width: `${skill.level * 20}%` }} />
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-muted">
        Languages: {profile.languages.map((l) => `${l.code.toUpperCase()} ${l.level}`).join(" · ")}
      </p>
    </Card>
  );
}
