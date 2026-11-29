import { DEMO_PROFILE, DEMO_VACANCIES, VACANCY_PRESETS, VacancyRequirementsSchema, scoreMatch } from "@matchflow/shared";
import { describe, expect, it } from "vitest";
import { extractRequirementsOffline, writeCoverLetterOffline } from "./offline";

const [mobile, ai, java] = DEMO_VACANCIES.map((v) => extractRequirementsOffline(v.text));

describe("extractRequirementsOffline", () => {
  it("produces schema-valid output for every demo vacancy", () => {
    for (const v of DEMO_VACANCIES) {
      expect(() => VacancyRequirementsSchema.parse(extractRequirementsOffline(v.text))).not.toThrow();
    }
  });

  it("parses headline, salary, languages and must/nice split", () => {
    expect(mobile).toMatchObject({
      title: "Mobile Developer React Native (m/w/d)",
      company: "HR-Tech Scale-up",
      location: "Frankfurt am Main",
      remotePolicy: "hybrid",
      seniority: "mid",
      salary: { min: 58000, max: 72000, currency: "EUR" },
      languages: [
        { code: "de", level: "B2" },
        { code: "en", level: "B2" },
      ],
    });
    expect(mobile?.mustHaveSkills).toEqual(expect.arrayContaining(["React Native", "TypeScript", "React", "REST-APIs"]));
    expect(mobile?.niceToHaveSkills).toEqual(expect.arrayContaining(["Next.js", "Automatisierte Tests"]));
    // Expo appears in a "must" sentence (tasks) as well, so must wins.
    expect(mobile?.niceToHaveSkills).not.toContain("Expo");
  });

  it("detects red flags and ignores optional languages", () => {
    expect(ai?.redFlags).toEqual(["Unbezahlter Probetag vor der Einstellung"]);
    expect(ai?.remotePolicy).toBe("remote");
    expect(ai?.languages).toEqual([{ code: "en", level: "C1" }]);
  });

  it("recognises senior roles by years of experience", () => {
    expect(java?.seniority).toBe("senior");
    expect(java?.mustHaveSkills).toContain("Java");
    expect(java?.mustHaveSkills).not.toContain("JavaScript");
    expect(java?.languages).toEqual([{ code: "de", level: "C1" }]);
  });

  it("ranks the demo vacancies in a plausible order for the demo profile", () => {
    const scores = [mobile, ai, java].map((r) => (r ? scoreMatch(DEMO_PROFILE, r).matchScore : -1));
    expect(scores[0]).toBeGreaterThanOrEqual(80);
    expect(scores[0]).toBeGreaterThan(scores[1] ?? 0);
    expect(scores[1]).toBeGreaterThan(scores[2] ?? 0);
    expect(scores[2]).toBeLessThan(50);
  });
});

describe("writeCoverLetterOffline", () => {
  it("writes a German letter naming matched skills and the first gap", () => {
    if (!ai) throw new Error("fixture");
    const analysis = scoreMatch(DEMO_PROFILE, ai);
    const letter = writeCoverLetterOffline(DEMO_PROFILE, ai, analysis);
    expect(letter.subject).toBe(`Bewerbung als ${ai.title}`);
    expect(letter.body).toMatch(/^Sehr geehrte Damen und Herren,/);
    expect(letter.body).toContain(analysis.matchedSkills[0]);
    expect(letter.body).toContain(analysis.missingSkills[0]);
    expect(letter.body.trim().endsWith(DEMO_PROFILE.fullName)).toBe(true);
    expect(letter.body).toContain("fundierte Erfahrung mit");
    expect(letter.body).toContain("Ich entwickle seit vier Jahren");
    // Accusative: "wie ich die <Firma> unterstützen kann"
    expect(letter.body).toContain(`wie ich die ${ai.company} unterstützen kann`);
  });

  it("switches form of address for the modern du style", () => {
    if (!ai) throw new Error("fixture");
    const analysis = scoreMatch(DEMO_PROFILE, ai);
    const letter = writeCoverLetterOffline(DEMO_PROFILE, ai, analysis, "du");
    expect(letter.style).toBe("du");
    expect(letter.body).toMatch(/^Hallo liebes Team der .+,/);
    expect(letter.body).toContain("eure Ausschreibung");
    expect(letter.body).toContain("Viele Grüße");
    expect(letter.body).not.toMatch(/\b(Sie|Ihre|Ihnen)\b/);
  });
});

describe("presets", () => {
  const score = (id: keyof typeof VACANCY_PRESETS) => {
    const req = extractRequirementsOffline(VACANCY_PRESETS[id].text);
    return { req, analysis: scoreMatch(DEMO_PROFILE, req) };
  };

  it("ideal preset is a strong match without red flags", () => {
    const { req, analysis } = score("ideal");
    expect(req.redFlags).toEqual([]);
    expect(analysis.matchScore).toBeGreaterThanOrEqual(85);
  });

  it("red-flag preset surfaces several warning signs", () => {
    const { req } = score("redFlags");
    expect(req.redFlags.length).toBeGreaterThanOrEqual(3);
  });

  it("SAP/Java preset is a clear skip", () => {
    const { req, analysis } = score("mismatch");
    expect(req.mustHaveSkills).toEqual(expect.arrayContaining(["SAP S/4HANA", "ABAP", "Java"]));
    expect(analysis.recommendation).toBe("skip");
  });
});
