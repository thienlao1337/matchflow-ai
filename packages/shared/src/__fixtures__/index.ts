import type { CandidateProfile, VacancyRequirements } from "../schemas";

export const profile: CandidateProfile = {
  id: "7c1f0c7e-3b0a-4a6e-9a51-6d1b8f0f2a11",
  fullName: "Alex Muster",
  headline: "Full-Stack TypeScript Developer",
  location: "Berlin",
  seniority: "mid",
  yearsOfExperience: 4,
  skills: [
    { name: "TypeScript", level: 5 },
    { name: "React", level: 5 },
    { name: "React Native", level: 4 },
    { name: "Node.js", level: 4 },
    { name: "PostgreSQL", level: 3 },
    { name: "Docker", level: 1 },
  ],
  languages: [
    { code: "de", level: "B2" },
    { code: "en", level: "C1" },
  ],
  remotePreference: "hybrid",
  about: "Baut seit vier Jahren Web- und Mobile-Apps mit React und Expo.",
};

export const requirements: VacancyRequirements = {
  title: "Mobile Developer (m/w/d)",
  company: "Beispiel GmbH",
  location: "Berlin",
  remotePolicy: "hybrid",
  seniority: "mid",
  mustHaveSkills: ["TypeScript", "React Native", "React.js"],
  niceToHaveSkills: ["Expo", "PostgreSQL"],
  languages: [{ code: "de", level: "B2" }],
  salary: { min: 55000, max: 70000, currency: "EUR" },
  salaryEstimate: "55–70k EUR brutto/Jahr",
  redFlags: [],
  summary: "Mobile-Entwicklung mit React Native. Hybrides Arbeiten in Berlin.",
};
