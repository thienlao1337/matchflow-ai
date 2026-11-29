/**
 * Skill-name normalisation shared by scoring (packages/ai) and UI highlighting
 * (apps/web, apps/mobile). Keeping it here prevents the two clients from
 * drifting apart on what counts as "the same skill".
 */
const ALIASES: Record<string, string> = {
  js: "javascript",
  ecmascript: "javascript",
  ts: "typescript",
  "react.js": "react",
  reactjs: "react",
  "react native": "react-native",
  reactnative: "react-native",
  "next.js": "nextjs",
  next: "nextjs",
  "node.js": "nodejs",
  node: "nodejs",
  postgres: "postgresql",
  psql: "postgresql",
  "tailwind css": "tailwindcss",
  tailwind: "tailwindcss",
  k8s: "kubernetes",
  gcp: "google-cloud",
  "google cloud platform": "google-cloud",
  "amazon web services": "aws",
  "ci/cd": "cicd",
  "ci cd": "cicd",
  llm: "llms",
  "large language models": "llms",
};

export function normalizeSkill(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/\s*\((?:[^)]*)\)\s*/g, " ") // "TypeScript (strict)" -> "typescript"
    .replace(/\s+/g, " ")
    .trim();
  return ALIASES[cleaned] ?? cleaned;
}

/** Deduplicate a skill list by normalised name, keeping the first spelling. */
export function uniqueSkills(skills: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const s of skills) {
    const key = normalizeSkill(s);
    if (key.length === 0 || seen.has(key)) continue;
    seen.add(key);
    out.push(s.trim());
  }
  return out;
}
