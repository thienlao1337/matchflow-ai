# MatchFlow AI — rules for Claude Code

AI assistant that analyses job postings, scores them against a candidate profile and drafts a German cover letter (Anschreiben). TypeScript end-to-end, pnpm + Turborepo monorepo.

## Layout

| Path | Owns | May import |
|---|---|---|
| `packages/shared` | Zod schemas, inferred types, scoring formula, skill normalisation, EN/DE domain words | `zod` only |
| `packages/db` | Drizzle schema, migrations, repository functions | `shared` |
| `packages/ai` | LLM calls, offline analyzer, pipeline, agent, webhook sending | `shared` |
| `apps/web` | Next.js App Router: dashboard + REST API (`app/api/**/route.ts`) | all packages |
| `apps/mobile` | Expo Router client | `shared` only — talks to `apps/web` over HTTP |

`packages/ai` must not import `packages/db`: persistence is injected (`loadProfile`), so the pipeline stays unit-testable without a database.

## Hard rules

- `strict: true`; **no `any`**, no `as unknown as` outside tests, no `@ts-ignore`. Use `unknown` + Zod parsing at boundaries.
- **One source of truth for types**: every domain type is `z.infer<>` of a schema in `packages/shared`. Never redeclare a type in an app.
- Validate every external input with Zod: request bodies, query params, env vars, LLM output (`Output.object({ schema })`), webhook payloads.
- The LLM extracts facts; **scores are computed in code** (`packages/shared/src/scoring.ts`, also re-run in the browser for the what-if simulator). Never ask the model for a number shown to users.
- Business logic needs Vitest tests next to the file (`*.test.ts`). LLM calls are tested with `MockLanguageModelV4` from `ai/test`, never against a real provider API.
- React components ≤ 200 lines; extract hooks/subcomponents beyond that.
- Mobile: Expo APIs change every SDK — check the installed package types or current docs, not memory. NativeWind only styles core components; wrap or pad third-party views manually.
- UI copy lives in `apps/web/lib/i18n/{en,de}.ts` (and `apps/mobile/src/lib/i18n.tsx`); never hard-code user-facing strings. `de` is typed against `en`, so a missing key fails the build.
- No secrets in code. Env vars: `DATABASE_URL`, `GOOGLE_GENERATIVE_AI_API_KEY` (Gemini, free tier) and/or `ANTHROPIC_API_KEY` (Claude), `AI_PROVIDER`, `MATCHFLOW_MODEL`, `MATCH_WEBHOOK_URL` (all optional). Provider selection lives in `packages/ai/src/model.ts`.
- Schema changes: edit `packages/db/src/schema.ts`, then `pnpm --filter @matchflow/db db:generate`; never hand-edit generated SQL.

## Before you say "done"

```bash
pnpm lint && pnpm typecheck && pnpm test
```

For UI changes also run the app and look at it (web: `pnpm --filter @matchflow/web dev`; mobile: `pnpm --filter @matchflow/mobile web`) at desktop and phone widths.

## Review checklist (apply to AI-generated diffs)

1. Did a type get duplicated instead of imported from `@matchflow/shared`?
2. Is any external data used before Zod parsing?
3. Can a failing side effect (webhook, letter generation) break the main result?
4. Unnecessary re-renders: unstable props/callbacks in lists, state that should be derived.
5. Is there a test for the new branch?
