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
    "Ich entwickle seit vier Jahren Web- und Mobile-Produkte mit React, Expo und Next.js und habe zuletzt KI-Funktionen mit LLM-APIs und strukturierten Ausgaben umgesetzt.",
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

export type PresetId = "ideal" | "redFlags" | "mismatch";

/** Quick-fill texts for the "New analysis" form: one per typical outcome. */
export const VACANCY_PRESETS: Readonly<Record<PresetId, DemoVacancy>> = {
  ideal: {
    sourceUrl: "https://jobs.example.com/ai-product-engineer",
    text: `AI Product Engineer TypeScript (m/w/d) – KI-Software GmbH, Berlin (hybrid)
Wir bauen KI-Assistenten für Personalabteilungen und suchen Verstärkung für unser Produktteam.
Deine Aufgaben: Du entwickelst neue Funktionen mit LLMs, Next.js und React und bringst sie gemeinsam mit Design und Produkt in Produktion.
Dein Profil: Mehrjährige Erfahrung mit TypeScript, React und Node.js sowie praktische Erfahrung mit LLMs.
Von Vorteil: PostgreSQL, Expo und Tailwind CSS.
Gute Deutschkenntnisse (B2) und gute Englischkenntnisse.
Gehalt: 62.000 – 75.000 € p.a., 30 Urlaubstage, Weiterbildungsbudget.`,
  },
  redFlags: {
    sourceUrl: "https://jobs.example.com/rockstar-fullstack",
    text: `Rockstar Fullstack Developer (m/w/d) – Growth Startup, München (vor Ort)
Bei uns sind wir wie eine Familie und geben jeden Tag 120 %.
Anforderungen: React, Node.js und TypeScript sowie mindestens 10 Jahre Erfahrung mit Next.js.
Überstunden sind in der heißen Phase selbstverständlich.
Vor dem Vertragsangebot erwartet dich ein unbezahlter Probetag.
Deutsch fließend.`,
  },
  mismatch: {
    sourceUrl: "https://jobs.example.com/sap-java-consultant",
    text: `SAP Entwickler ABAP / Java (m/w/d) – IT-Beratung, Stuttgart (vor Ort)
Du betreust SAP-Einführungen bei Industriekunden und entwickelst Erweiterungen in ABAP und Java.
Anforderungen: SAP S/4HANA, ABAP, Java, Spring Boot und Oracle-Datenbanken, mindestens 5 Jahre Berufserfahrung.
Wünschenswert: SAP Fiori, Kubernetes.
Verhandlungssichere Deutschkenntnisse (C1) erforderlich, Reisebereitschaft 50 %.`,
  },
};
