import type { CandidateProfile } from "./schemas";

/** Seed data for demo mode (no database / API key) and for screenshots. */
export const DEMO_PROFILE: CandidateProfile = {
  id: "00000000-0000-4000-8000-000000000001",
  fullName: "Alex Muster",
  headline: "Full-Stack TypeScript Developer · React / React Native",
  location: "Berlin",
  seniority: "mid",
  yearsOfExperience: 4,
  skills: [
    { name: "TypeScript", level: 5, years: 4 },
    { name: "React", level: 5, years: 4 },
    { name: "React Native", level: 4, years: 2 },
    { name: "Expo", level: 4, years: 2 },
    { name: "Next.js", level: 4, years: 3 },
    { name: "Node.js", level: 4, years: 4 },
    { name: "PostgreSQL", level: 3, years: 3 },
    { name: "Tailwind CSS", level: 4, years: 2 },
    { name: "Figma", level: 3, years: 2 },
    { name: "Docker", level: 2, years: 1 },
    { name: "LLMs", level: 3, years: 1 },
  ],
  languages: [
    { code: "de", level: "B2" },
    { code: "en", level: "C1" },
    { code: "ru", level: "native" },
  ],
  remotePreference: "hybrid",
  desiredSalary: { min: 60000, max: 72000, currency: "EUR" },
  about:
    "Entwickelt seit vier Jahren Web- und Mobile-Produkte mit React, Expo und Next.js; zuletzt KI-Funktionen mit LLM-APIs und strukturierten Ausgaben.",
};

export interface DemoVacancy {
  sourceUrl: string;
  text: string;
}

export const DEMO_VACANCIES: readonly DemoVacancy[] = [
  {
    sourceUrl: "https://jobs.example.com/hr-tech-mobile",
    text: `Mobile Developer React Native (m/w/d) – HR-Tech Scale-up, Frankfurt am Main (hybrid)
Wir entwickeln Apps für die Jobsuche mit über einer Million Nutzern.
Deine Aufgaben: Weiterentwicklung unserer Expo-App, Umsetzung von Designs aus Figma, Code Reviews.
Dein Profil: Mehrjährige Erfahrung mit React Native und TypeScript, sicherer Umgang mit React und REST-APIs.
Von Vorteil: Erfahrung mit Expo, Next.js und automatisierten Tests.
Sehr gute Deutschkenntnisse (mind. B2) und gute Englischkenntnisse.
Gehalt: 58.000 – 72.000 € p.a.`,
  },
  {
    sourceUrl: "https://jobs.example.com/ai-automation",
    text: `AI Automation Engineer (m/w/d) – Agentur für KI-Automatisierung, Remote
Du baust agentische Workflows mit LLMs für Mittelstandskunden.
Anforderungen: TypeScript, Node.js, Erfahrung mit LLMs und n8n, Python.
Nice to have: Next.js, PostgreSQL, Docker.
Englisch fließend, Deutsch von Vorteil.
Bitte beachte: Vor der Einstellung findet ein unbezahlter Probetag statt.`,
  },
  {
    sourceUrl: "https://jobs.example.com/backend-sql",
    text: `Senior Backend Developer Java (m/w/d) – Softwarehaus, Münster (vor Ort)
Anforderungen: Java, Spring Boot, Kubernetes, Kafka, PostgreSQL, mindestens 8 Jahre Berufserfahrung.
Wünschenswert: AWS, Terraform.
Verhandlungssichere Deutschkenntnisse (C1) erforderlich.`,
  },
];
