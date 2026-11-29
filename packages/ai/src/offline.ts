import type {
  CoverLetter,
  LanguageSkill,
  LanguageLevel,
  RemotePolicy,
  SalaryRange,
  SeniorityLevel,
  VacancyRequirements,
} from "@matchflow/shared";
import type { Analyzer } from "./analyzer";

/**
 * Rule-based analyzer for demo mode: no API key, no network, deterministic.
 * It is intentionally simple — good enough for the bundled demo vacancies and
 * for a recruiter clicking around the deployed demo, not a replacement for the LLM.
 */

const KNOWN_SKILLS: readonly string[] = [
  "TypeScript", "JavaScript", "React Native", "React", "Next.js", "Expo", "Node.js", "Vue.js",
  "Angular", "Svelte", "Tailwind CSS", "GraphQL", "REST-APIs", "PostgreSQL", "MySQL", "MongoDB",
  "Redis", "Docker", "Kubernetes", "Terraform", "AWS", "Azure", "Google Cloud", "Python", "Java",
  "Spring Boot", "Kotlin", "Swift", "Go", "Rust", "PHP", "Laravel", "C#", ".NET", "Kafka", "n8n",
  "LLMs", "Figma", "CI/CD", "Git", "Playwright", "Jest", "Vitest", "Automatisierte Tests",
];

/** Patterns for skills whose plain name is ambiguous inside running text. */
const SKILL_PATTERNS: Readonly<Record<string, RegExp>> = {
  React: /\breact(?:\.js)?\b(?!\s*native)/i,
  Java: /\bjava\b(?!script)/i,
  Go: /\bgo(?:lang)?\b(?=[\s,.)]|$)(?!\s+(?:live|to)\b)/,
  LLMs: /\bllms?\b|large language models?/i,
  "REST-APIs": /\brest(?:-|\s)?apis?\b/i,
  "Automatisierte Tests": /automatisierte(?:n)? tests|automated tests/i,
  "CI/CD": /\bci\s*\/\s*cd\b/i,
  "C#": /\bc#/i,
  ".NET": /\.net\b/i,
};

const NICE_MARKERS = /von vorteil|wünschenswert|nice to have|idealerweise|ein plus|is a plus|optional/i;
const SECTION_NICE = /^(nice to have|wünschenswert|von vorteil|plus)\s*:/i;

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function skillRegex(skill: string): RegExp {
  return SKILL_PATTERNS[skill] ?? new RegExp(`(^|[^\\w])${escapeRegExp(skill)}(?=$|[^\\w])`, "i");
}

/**
 * Sentence boundary: newline, or [.!?] + whitespace — except after abbreviations
 * such as "mind." or "z. B." that do not end a sentence ("Deutsch (mind. B2)").
 */
const SENTENCE_BOUNDARY =
  /\n+|(?<!\b(?:mind|min|max|ca|bzw|inkl|ggf|evtl|z\.\s?B|u\.\s?a|p\.\s?a)\.)(?<=[.!?])\s+/;

function sentences(text: string): string[] {
  return text
    .split(SENTENCE_BOUNDARY)
    .map((s) => s.trim())
    .filter(Boolean);
}

function extractSkills(lines: readonly string[]): { must: string[]; nice: string[] } {
  const must = new Set<string>();
  const nice = new Set<string>();
  for (const line of lines.slice(1)) {
    const isNice = NICE_MARKERS.test(line) || SECTION_NICE.test(line);
    for (const skill of KNOWN_SKILLS) {
      if (!skillRegex(skill).test(line)) continue;
      if (isNice) nice.add(skill);
      else must.add(skill);
    }
  }
  for (const s of must) nice.delete(s);
  return { must: [...must], nice: [...nice] };
}

const LANGUAGES: ReadonlyArray<{ code: string; pattern: RegExp }> = [
  { code: "de", pattern: /deutsch|german/i },
  { code: "en", pattern: /englisch|english/i },
];

function levelFrom(sentence: string): LanguageLevel | null {
  const cefr = /\b([ABC][12])\b/.exec(sentence)?.[1];
  if (cefr) return cefr as LanguageLevel;
  if (/muttersprach|native/i.test(sentence)) return "native";
  if (/verhandlungssicher|fließend|fliessend|fluent|sehr gute/i.test(sentence)) return "C1";
  if (/gute|good/i.test(sentence)) return "B2";
  if (/grundkenntnisse|basic/i.test(sentence)) return "A2";
  return null;
}

function extractLanguages(lines: readonly string[]): LanguageSkill[] {
  const out: LanguageSkill[] = [];
  for (const { code, pattern } of LANGUAGES) {
    for (const line of lines) {
      // "Englisch fließend, Deutsch von Vorteil" — split into clauses first.
      const clause = line.split(/[,;]| und /).find((c) => pattern.test(c));
      if (!clause || NICE_MARKERS.test(clause)) continue;
      const level = levelFrom(clause) ?? levelFrom(line);
      if (level) {
        out.push({ code, level });
        break;
      }
    }
  }
  return out;
}

function extractSalary(text: string): SalaryRange | null {
  const m = /(\d{2,3})[.\s]?(\d{3})\s*(?:€|eur)?\s*[-–bis]+\s*(\d{2,3})[.\s]?(\d{3})\s*(?:€|eur)/i.exec(text);
  if (!m) return null;
  return { min: Number(`${m[1]}${m[2]}`), max: Number(`${m[3]}${m[4]}`), currency: "EUR" };
}

function extractSeniority(text: string): SeniorityLevel {
  if (/\b(lead|principal|head of)\b/i.test(text)) return "lead";
  const years = /(?:mindestens|min\.|at least)?\s*(\d{1,2})\+?\s*(?:jahre|years)/i.exec(text)?.[1];
  if (/\bsenior\b/i.test(text) || (years && Number(years) >= 5)) return "senior";
  if (/\b(junior|einsteiger|berufseinstieg)\b/i.test(text)) return "junior";
  if (/\b(praktikum|werkstudent|intern(ship)?)\b/i.test(text)) return "intern";
  return "mid";
}

function extractRemote(text: string): RemotePolicy {
  if (/\bhybrid\b/i.test(text)) return "hybrid";
  if (/\b(remote|homeoffice|home-office|100\s*% remote)\b/i.test(text)) return "remote";
  if (/vor ort|on-?site|präsenz/i.test(text)) return "onsite";
  return "unknown";
}

const RED_FLAG_RULES: ReadonlyArray<[RegExp, string]> = [
  [/unbezahlte[rn]? probe(tag|arbeit)|unpaid trial/i, "Unbezahlter Probetag vor der Einstellung"],
  [/wie eine familie|like a family/i, "„Wir sind wie eine Familie“ ohne konkrete Benefits"],
  [/überstunden.*(selbstverständlich|erwartet)|overtime expected/i, "Überstunden werden vorausgesetzt"],
  [/(1[0-9]|[2-9]\d)\+?\s*(jahre|years)/i, "Unrealistisch hohe Erfahrungsanforderung"],
];

const SALARY_BY_SENIORITY: Record<SeniorityLevel, string> = {
  intern: "1.200–2.000 € / Monat",
  junior: "45.000–55.000 € brutto/Jahr",
  mid: "55.000–70.000 € brutto/Jahr",
  senior: "70.000–90.000 € brutto/Jahr",
  lead: "85.000–110.000 € brutto/Jahr",
};

function formatEur(n: number): string {
  return n.toLocaleString("de-DE");
}

function parseHeadline(first: string): { title: string; company: string; location: string } {
  const [titlePart = first, rest = ""] = first.split(/\s+[–—-]\s+/, 2);
  const [company = "unknown", location = "unknown"] = rest.split(",").map((s) => s.trim());
  return {
    title: titlePart.trim(),
    company: company || "unknown",
    location: location.replace(/\(.*?\)/g, "").trim() || "unknown",
  };
}

/** The headline ("… (hybrid)") wins over mentions further down the text. */
function remotePolicyOf(headline: string, text: string): RemotePolicy {
  const fromHeadline = extractRemote(headline);
  return fromHeadline === "unknown" ? extractRemote(text) : fromHeadline;
}

export function extractRequirementsOffline(text: string): VacancyRequirements {
  const lines = sentences(text);
  const head = parseHeadline(lines[0] ?? "Unbekannte Stelle");
  const { must, nice } = extractSkills(lines);
  const salary = extractSalary(text);
  const seniority = extractSeniority(text);
  const redFlags = RED_FLAG_RULES.filter(([re]) => re.test(text)).map(([, label]) => label);
  return {
    ...head,
    remotePolicy: remotePolicyOf(lines[0] ?? "", text),
    seniority,
    mustHaveSkills: must,
    niceToHaveSkills: nice,
    languages: extractLanguages(lines),
    salary,
    salaryEstimate: salary
      ? `${formatEur(salary.min)}–${formatEur(salary.max)} € brutto/Jahr (laut Anzeige)`
      : `${SALARY_BY_SENIORITY[seniority]} (Schätzung)`,
    redFlags,
    // First descriptive sentence after the headline, skipping requirement lists.
    summary: lines.slice(1).find((l) => !/^[\wäöüÄÖÜ ]{3,30}:/.test(l)) ?? lines[1] ?? "",
  };
}

export function writeCoverLetterOffline(
  profile: { fullName: string; yearsOfExperience: number; about: string },
  vacancy: VacancyRequirements,
  analysis: { matchedSkills: string[]; missingSkills: string[] },
): CoverLetter {
  const top = analysis.matchedSkills.slice(0, 3);
  const skills =
    top.length > 1 ? `${top.slice(0, -1).join(", ")} und ${top.at(-1) ?? ""}` : (top[0] ?? "moderner Webentwicklung");
  const gap = analysis.missingSkills[0];
  const company = vacancy.company === "unknown" ? "Ihrem Unternehmen" : `der ${vacancy.company}`;
  const body = [
    "Sehr geehrte Damen und Herren,",
    "",
    `mit großem Interesse habe ich Ihre Ausschreibung als ${vacancy.title} gelesen. Nach ${profile.yearsOfExperience} Jahren in der Softwareentwicklung bringe ich fundierte Erfahrung mit ${skills} mit – genau die Schwerpunkte, die Sie in Ihrer Anzeige nennen.`,
    "",
    profile.about,
    "",
    gap
      ? `Mit ${gap} habe ich bisher weniger gearbeitet; ich arbeite mich jedoch erfahrungsgemäß schnell in neue Technologien ein und würde diese Lücke in den ersten Wochen gezielt schließen.`
      : "Ihre Anforderungen decken sich in allen Kernpunkten mit meinem Profil, sodass ich vom ersten Tag an produktiv beitragen kann.",
    "",
    `Gerne überzeuge ich Sie in einem persönlichen Gespräch davon, wie ich ${company} unterstützen kann.`,
    "",
    "Mit freundlichen Grüßen",
    profile.fullName,
  ].join("\n");
  return { language: "de", subject: `Bewerbung als ${vacancy.title}`, body };
}

export function createOfflineAnalyzer(): Analyzer {
  return {
    mode: "offline",
    extract: async (text) => extractRequirementsOffline(text),
    writeLetter: async (profile, vacancy, analysis) =>
      writeCoverLetterOffline(profile, vacancy, analysis),
  };
}
