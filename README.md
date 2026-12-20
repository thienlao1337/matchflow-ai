# MatchFlow AI

**Paste a job posting → get a typed breakdown of its requirements, a deterministic match score against your profile, the skills you're missing, red flags, and a German cover letter (Anschreiben) — on the web and on your phone, in English or German.** Strong matches (≥ 80) trigger a webhook (Telegram bot, n8n, Zapier).

[![CI](../../actions/workflows/ci.yml/badge.svg)](../../actions/workflows/ci.yml)

**Live demo: [matchflow-ai.vercel.app](https://matchflow-ai.vercel.app)** (web dashboard on Vercel; the banner shows whether it runs with Gemini or in demo mode)

**Or try it locally in demo mode** (no API keys or database needed):

```bash
pnpm install && pnpm --filter @matchflow/web dev          # web: http://localhost:3000
pnpm --filter @matchflow/mobile start --tunnel            # mobile: scan the QR code with Expo Go
```

> Without an AI key (`GOOGLE_GENERATIVE_AI_API_KEY` or `ANTHROPIC_API_KEY`) or `DATABASE_URL` the app runs in an explicit **demo mode**: a rule-based analyzer and in-memory storage, seeded with three sample vacancies. A banner says so — no output is passed off as LLM-generated.

![Analysis: the posting marked up with highlighter and red pen, verdict stamp, score on a ruler, letter on an A4 sheet](docs/screenshots/web-analysis.png)

![Dashboard with the what-if simulator on: ticking Python and German C1 on the candidate sheet re-scores every vacancy](docs/screenshots/web-dashboard.png)

![Mobile: German feed, swipe to shortlist, skill breakdown, letter in du form](docs/screenshots/mobile-screens.png)

<details>
<summary>Board in German / dark, the routing slip and the DIN 5008 letter</summary>

![Board view in German, dark theme](docs/screenshots/web-board-de-dark.png)
![New analysis with presets and the routing slip (Laufzettel)](docs/screenshots/web-new.png)

Sample export: [`docs/anschreiben-din5008.pdf`](docs/anschreiben-din5008.pdf)

</details>

> **How this was built:** developed with Claude Code as a coding agent; the architecture, the review of every change and the tests are my responsibility.

## Features

| | Web | Mobile |
|---|---|---|
| Analyse a posting: requirements, score, verdict, red flags, letter | ✓ (3 German presets, live pipeline trace with real per-step ms) | — |
| Application pipeline: To review → Shortlisted → Applied / Skipped | Table and Board, one-click moves | Swipe right / left |
| Same statuses on both clients | ✓ | ✓ (`PATCH /api/analyses/:id`) |
| What-if simulator: toggle or add skills, switch German B2/C1, see scores and KPIs change | ✓ | — |
| The posting marked up: highlighter on skills you have, red pen under missing must-haves, red flags as margin notes | ✓ | — |
| Score formula, raw extracted JSON, webhook payload preview + test send | ✓ | — |
| Anschreiben in classic **Sie** or modern **du** form | ✓ copy, PDF export (DIN 5008 Form B) | ✓ copy |
| English / German UI, light / dark theme | ✓ / ✓ | ✓ / light only |

## Design

The identity ("Bewerbungsmappe") comes from the desk of someone applying for jobs in Germany, and every device carries meaning:

| Device | Where it comes from | What it means in the app |
|---|---|---|
| Textmarker yellow | marking up a printed job ad | a skill you have |
| Red pen, wavy underline | a teacher's correction | a missing must-have, a red flag |
| Blue (`#2B5EA7`) | the fountain-pen blue of a Bewerbungsmappe | something you can act on (only buttons and links) |
| Rubber stamps in RAL signal colours | office approvals | the verdict: Bewerben / Prüfen / Überspringen |
| Register tabs, one sheet of paper | the Bewerbungsmappe | navigation; sections are divided by rules, not boxed cards |
| Personalbogen with ☒ boxes | HR forms | the what-if simulator |
| Laufzettel collecting stamps | the routing slip passed between departments | the pipeline trace, with real per-step timings |
| A4 sheet with fold marks | DIN 5008 | the letter preview and the PDF |

The look is shared with my expense app [TripLedger](https://github.com/thienlao1337/tripledger), so the projects read as one family: **Mulish** for UI and figures, **Source Serif 4** only for documents (the posting, the letter), a system monospace only for JSON; compact graphite buttons, soft sheets without borders and a dusk gradient behind the header, under the folder. The desk marks above and the RAL signal colours stay; dark mode ("Nachtschicht") is the same desk under a lamp. The only orchestrated motion is the verdict stamp landing on the analysis page; everything else moves only in response to the user, and reduced-motion turns it off.

## Stack

TypeScript end-to-end · pnpm workspaces + Turborepo · Zod 4 · **Vercel AI SDK 7** with Google Gemini (free tier) or Anthropic Claude · PostgreSQL (Neon) + **Drizzle ORM** · **Next.js 16** (App Router, Tailwind v4) · **Expo SDK 58** (Expo Router, NativeWind v5, Reanimated 4, Gesture Handler) · Vitest · ESLint · GitHub Actions

## Architecture

```mermaid
flowchart LR
  subgraph apps
    mobile["apps/mobile<br/>Expo Router"]
    web["apps/web<br/>Next.js dashboard + REST API"]
  end
  subgraph packages
    shared["packages/shared<br/>Zod schemas = all types"]
    ai["packages/ai<br/>extract · score · letter · webhook · agent"]
    db["packages/db<br/>Drizzle schema + repository"]
  end
  mobile -- "HTTP /api/*" --> web
  mobile --> shared
  web --> ai & db & shared
  ai --> shared
  db --> shared
  ai -. "AI SDK" .-> llm[(Gemini or Claude)]
  db -.-> pg[(PostgreSQL)]
  ai -. "score ≥ 80" .-> hook[(Webhook)]
```

```
matchflow-ai/
├── CLAUDE.md               rules for Claude Code: types, tests, review checklist
├── eslint.config.mjs       enforces those rules (no any, hooks, 200-line budget)
├── apps/
│   ├── web/                Next.js: dashboard, analysis pages, /api/* route handlers
│   └── mobile/             Expo Router: swipe feed, skill breakdown, letter preview
└── packages/
    ├── shared/             Zod schemas + inferred types, skill normalisation, demo data
    ├── db/                 Drizzle schema, SQL migrations, Postgres + in-memory stores
    └── ai/                 analyzers (Gemini or Claude / offline), pipeline, agent, model selection
```

Dependency rules (from `CLAUDE.md`): `ai` never imports `db` — persistence is injected — and `mobile` imports only `shared`, talking to the backend over HTTP.

## How an analysis works

```
vacancy text ─► Analyzer.extract ─► scoreMatch ─► Analyzer.writeLetter ─► notifyHighMatch
                LLM + Output.object     pure function  LLM + Output.object      only if score ≥ 80,
                (Zod-validated JSON)    (unit-tested)  (German, formal "Sie")   never throws
```

**Design decisions worth reviewing**

- **The model extracts facts; code computes the score.** `scoreMatch` (in `packages/shared`, so the browser can re-run it for the simulator and explain it in the formula view) is a pure function with fixed weights — must-have 70, nice-to-have 15, languages (CEFR) 10, seniority 5, red flags up to −15. A hallucination cannot produce a 95 %, and every rule has a test.
- **Structured outputs everywhere.** Every LLM response is parsed against a schema from `packages/shared`; malformed output is an error, not a broken UI (tested with `MockLanguageModelV4`).
- **Two orchestration modes.** `runMatchPipeline` is a code-driven workflow and the default for the API (predictable cost and latency). `runMatchAgent` lets the model drive five tools (`get_candidate_profile → save_requirements → score_match → draft_cover_letter → notify_high_match`); typed results are collected from tool state, not parsed from the model's final text.
- **Ports and adapters, not if-statements.** `Analyzer` (Gemini or Claude / offline rules) and `AnalysisStore` (Postgres / in-memory) are interfaces, so demo mode, tests and production run the same pipeline.
- **Side effects can't break the result.** A failing webhook returns `webhookSent: false`; the analysis is still saved.
- **The database enforces invariants too.** `CHECK (match_score BETWEEN 0 AND 100)` and one analysis per vacancy, verified by a test that applies the real migration to Postgres (PGlite).
- **Mobile degrades honestly.** The API client falls back to a bundled snapshot only when the server is unreachable — never on 404/422/500 — and the UI shows a "demo data" pill when it does.

## REST API

| Method | Path | Body / query | Response |
|---|---|---|---|
| `GET` | `/api/health` | — | `{ status, storage, analyzer }` |
| `GET` | `/api/profiles` | — | `{ data: CandidateProfile[] }` |
| `POST` | `/api/profiles` | `CreateCandidateProfile` | `201 { data: CandidateProfile }` |
| `GET` | `/api/profiles/:id` | — | `{ data: CandidateProfile }` |
| `GET` | `/api/analyses` | `?profileId=uuid&limit=1..100` | `{ data: AnalysisListItem[] }` |
| `POST` | `/api/analyses` | `{ profileId, text, sourceUrl? }` | `201 { data: StoredAnalysis, trace }` |
| `GET` | `/api/analyses/:id` | — | `{ data: StoredAnalysis }` |
| `PATCH` | `/api/analyses/:id` | `{ status }` | `{ data: StoredAnalysis }` |
| `GET` | `/api/analyses/:id/letter` | `?style=sie\|du` | `{ data: CoverLetter }` |
| `POST` | `/api/analyses/:id/webhook-test` | — | `{ data: { mode: "live" \| "dry_run", delivered, payload } }` |

Errors share one shape — `{ error: { code, message, issues?: [{ path, message }] } }` — with `400` (bad JSON / id), `404`, `409` (no letter for a skipped match, webhook below 80), `422` (validation, per-field issues) and `429` (LLM rate limit: 10 per IP per hour). Without `MATCH_WEBHOOK_URL` the webhook test is a dry run and says so. All schemas live in `packages/shared/src/schemas.ts`.

## Run locally

```bash
pnpm install
pnpm --filter @matchflow/web dev            # http://localhost:3000, demo mode
```

```bash
pnpm --filter @matchflow/mobile start       # Expo Go / simulator / press "w" for web
```

Set `EXPO_PUBLIC_API_URL` (see `apps/mobile/.env.example`) to the web app's address — your LAN IP when using Expo Go on a phone.

**With a real model and Postgres** (copy `.env.example` → `apps/web/.env.local`). The cheapest setup: a free Gemini key from [Google AI Studio](https://aistudio.google.com/apikey) and a free Neon database.

```bash
pnpm --filter @matchflow/db db:migrate
pnpm --filter @matchflow/db db:seed         # demo profile with a fixed id
```

| Variable | Effect |
|---|---|
| `GOOGLE_GENERATIVE_AI_API_KEY` | switches from the offline analyzer to Gemini (`gemini-3.5-flash-lite`, free tier) |
| `ANTHROPIC_API_KEY` | switches to Claude (`claude-opus-5-5`, paid) |
| `AI_PROVIDER` | optional, `google` or `anthropic` when both keys are set (default: Gemini) |
| `MATCHFLOW_MODEL` | optional, overrides the model id |
| `DATABASE_URL` | switches from in-memory storage to Postgres (Neon) |
| `MATCH_WEBHOOK_URL` | optional, receives `match.high` events |

**Checks** (the same ones CI runs):

```bash
pnpm lint && pnpm typecheck && pnpm test
```

## Deploy

Two Vercel projects from the same repository:

1. **Web** — Root Directory `apps/web` (config in `apps/web/vercel.json`). Add the env vars above; without them the deploy runs in demo mode. With `DATABASE_URL` set (e.g. Neon from the Vercel Storage tab), the build first runs `db:prepare`: migrations, the demo profile and the demo analyses, idempotently. Use Postgres for a public deploy: the in-memory store lives in one serverless instance, so a request served by another instance won't see analyses created elsewhere.
2. **Mobile web preview** — Root Directory `apps/mobile` (static Expo Web export, `apps/mobile/vercel.json`). Set `EXPO_PUBLIC_API_URL` to the web deployment's URL.

## Testing

| Package | What is tested |
|---|---|
| `shared` | every scoring rule and the formula breakdown; skill normalisation |
| `ai` | provider selection; pipeline with a mocked model (happy path, weak match, webhook failure, invalid model output, unknown profile); pipeline trace; the agent's full tool-call chain; the offline analyzer on demo vacancies and presets; Sie/du letters incl. German grammar checks |
| `db` | migrations on a real Postgres (PGlite) incl. constraints; in-memory store |
| `web` | route handlers end to end (incl. status PATCH, letter styles, webhook dry run), KPIs, what-if simulation, rate limiter, mobile snapshot in sync with the web seed |
| `mobile` | API client fallback rules, status sync, contract validation, swipe thresholds |

UI flows (presets → trace → analysis, simulator, board moves in EN/DE and light/dark, PDF export; on mobile: swipe → status visible to the web API → detail → du letter) were verified in Chromium with Playwright at desktop and iPhone viewports; the screenshots above come from those runs.

## Code Review & AI Refactoring Log

This project was built with Claude Code. Generated code was reviewed against the checklist in [`CLAUDE.md`](CLAUDE.md); these are real findings, each fixed in its own commit.

| # | What the AI generated | Why it was wrong | Fix |
|---|---|---|---|
| 1 | `scoreTone` and recommendation labels inside `apps/web/lib/format.ts` | The mobile client needs identical colour rules; copying them lets the clients drift (checklist item 1) | Moved to `packages/shared/src/presentation.ts` — [`f3c05d2`](../../commit/f3c05d2) |
| 2 | The high-match webhook payload built twice (pipeline and agent); `runMatchAgent` declaring its own `{ profileId; text; sourceUrl? }` type | Duplicated contract logic, and a hand-written type next to the shared `VacancyInput` | One `notifyHighMatch` builder; agent takes `VacancyInput` — [`26b5bd2`](../../commit/26b5bd2) |
| 3 | Swipe gestures created inline on every render; `runOnJS` from Reanimated | `GestureDetector` re-attached handlers on each parent update; `runOnJS` is deprecated in Reanimated 4 — API recalled from pre-4.x training data | `useMemo` for gestures, `scheduleOnRN` from `react-native-worklets` — [`ad608c7`](../../commit/ad608c7) |
| 4 | `POST /api/analyses` calling the LLM with no limit | A public demo link could spend the API budget | Per-IP limit for LLM mode only, `429` + `Retry-After` — [`81ee172`](../../commit/81ee172) |

Caught before commit, by tests or by looking at the running app:

- **Sentence splitter broke on abbreviations.** `"Deutsch (mind. B2)"` was split after `mind.`, so the language requirement was lost and the score dropped from 81 to 76. Found by the offline-analyzer test; fixed with an abbreviation-aware boundary regex (`packages/ai/src/offline.ts`).
- **NativeWind silently ignored `className` on `SafeAreaView`.** It is not a core component, so the feed lost its padding and the buttons were cut off. Spotted in an iPhone-viewport screenshot; replaced with `View` + `useSafeAreaInsets`.
- **Dashboard overflowed by 268 px at 390 px width.** A grid item with a wide table needs `min-w-0`. Found by an automated `scrollWidth` check.
- **Board cards overflowed in four ~190 px columns.** Score and delta sat next to the title and pushed out of the card. Moved the score row above the title (screenshot review).
- **A new array on every render fed a `useMemo`.** The mobile feed's `items` defeated memoisation of the review queue; `react-hooks/exhaustive-deps` flagged it.
- **Generated German read as machine-made.** The demo letter said "Entwickelt seit…" (no subject), used the dative "wie ich der Agentur … unterstützen kann", repeated "vier Jahren" twice and greeted "Hallo KI-Software GmbH-Team". Fixed and pinned with tests.

## Known limitations

- The offline analyzer is a keyword/rule engine for demo purposes; real extraction quality comes from the LLM.
- On Gemini's free tier Google may use prompts to improve its products, and requests are rate-limited. Use a paid key for real personal data.
- The rate limiter is in-memory (per server instance). Production would use Redis or an edge limiter.
- No accounts: each browser gets its own workspace (an httpOnly cookie with a random id, set in `apps/web/proxy.ts`), seeded from the read-only demo profile. Another device or cleared cookies means a fresh workspace.
- Mobile ships a light theme only; NativeWind v5 is a release candidate.
- The what-if simulator is a client-side preview and is never saved. The du letter is written on demand and not stored.
- PDF export goes through the browser's print dialog ("Save as PDF"), not a server-side renderer.
- Vacancy text is user input inside the prompt. Prompt injection can at worst distort the extracted facts: output is schema-validated and the score is computed in code.
