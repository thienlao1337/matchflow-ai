import type { CoverLetter, LetterStyle, VacancyRequirements } from "@matchflow/shared";

/** Template Anschreiben for demo mode, in classic "Sie" or modern "du" form. */
function listDe(items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} und ${items.at(-1) ?? ""}`;
}

/** Accusative object for the closing line: "die Beispiel GmbH" / "Ihr Team". */
function companyObject(company: string, style: LetterStyle): string {
  if (company === "unknown") return style === "du" ? "euer Team" : "Ihr Team";
  return `die ${company}`;
}

export function writeCoverLetterOffline(
  profile: { fullName: string; about: string },
  vacancy: VacancyRequirements,
  analysis: { matchedSkills: string[]; missingSkills: string[] },
  style: LetterStyle = "sie",
): CoverLetter {
  const skills = listDe(analysis.matchedSkills.slice(0, 3)) || "moderner Webentwicklung";
  const gap = analysis.missingSkills[0];
  const target = companyObject(vacancy.company, style);
  const du = style === "du";
  const greetingDu = vacancy.company === "unknown" ? "Hallo liebes Team," : `Hallo liebes Team der ${vacancy.company},`;

  const body = [
    du ? greetingDu : "Sehr geehrte Damen und Herren,",
    "",
    du
      ? `eure Ausschreibung als ${vacancy.title} hat mich sofort angesprochen. In meiner bisherigen Arbeit habe ich viel mit ${skills} gemacht – genau das, was ihr sucht.`
      : `mit großem Interesse habe ich Ihre Ausschreibung als ${vacancy.title} gelesen. In meiner bisherigen Laufbahn habe ich fundierte Erfahrung mit ${skills} gesammelt – genau die Schwerpunkte, die Sie in Ihrer Anzeige nennen.`,
    "",
    profile.about,
    "",
    gap
      ? du
        ? `Mit ${gap} habe ich bisher weniger gearbeitet. Ich arbeite mich aber schnell in neue Technologien ein und würde diese Lücke in den ersten Wochen gezielt schließen.`
        : `Mit ${gap} habe ich bisher weniger gearbeitet; ich arbeite mich jedoch erfahrungsgemäß schnell in neue Technologien ein und würde diese Lücke in den ersten Wochen gezielt schließen.`
      : du
        ? "Eure Anforderungen passen in allen Kernpunkten zu meinem Profil, sodass ich vom ersten Tag an mitanpacken kann."
        : "Ihre Anforderungen decken sich in allen Kernpunkten mit meinem Profil, sodass ich vom ersten Tag an produktiv beitragen kann.",
    "",
    du
      ? `Ich freue mich darauf, euch im persönlichen Gespräch zu zeigen, wie ich ${target} unterstützen kann.`
      : `Gerne überzeuge ich Sie in einem persönlichen Gespräch davon, wie ich ${target} unterstützen kann.`,
    "",
    du ? "Viele Grüße" : "Mit freundlichen Grüßen",
    profile.fullName,
  ].join("\n");
  return { language: "de", style, subject: `Bewerbung als ${vacancy.title}`, body };
}
