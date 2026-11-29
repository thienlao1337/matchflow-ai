# MatchFlow AI

> AI-ассистент для соискателя: вставляешь текст вакансии и получаешь структурированный разбор требований, детерминированный match-score, список недостающих навыков, red flags и черновик Anschreiben на немецком. При совпадении ≥ 80 % отправляется webhook (Telegram / n8n).

**Live:** _web demo (Vercel): TBD_ · _Expo Go QR: TBD_

## Stack

pnpm + Turborepo · TypeScript strict · Zod 4 · Vercel AI SDK 7 + Anthropic (Claude) · PostgreSQL (Neon) + Drizzle ORM · Vitest · Next.js (web) · Expo Router (mobile)

```
matchflow-ai/
├── CLAUDE.md            # rules for Claude Code (types, tests, review checklist)
├── apps/
│   ├── web/             # Next.js dashboard + REST API          (next step)
│   └── mobile/          # Expo Router client                    (next step)
└── packages/
    ├── shared/          # Zod schemas = single source of types
    ├── db/              # Drizzle schema, migrations, repository
    └── ai/              # extraction, scoring, cover letter, webhook, agent
```

## How the analysis works

```
vacancy text ──► extractRequirements ──► scoreMatch ──► generateCoverLetter ──► webhook
                 LLM + Output.object     pure function   LLM + Output.object     if score ≥ 80
                 (Zod-validated JSON)    (unit-tested)   (German, "Sie")          never throws
```

Ключевые решения:

- **Модель извлекает факты, а оценку считает код.** `scoreMatch` — чистая функция с фиксированными весами: must-have 70, nice-to-have 15, языки 10, seniority 5, штраф за red flags до −15. Галлюцинация модели не может «нарисовать» 95 %, а каждое правило покрыто тестом.
- **Structured outputs.** Каждый ответ LLM проходит валидацию по Zod-схеме из `packages/shared`. Если модель вернула невалидный JSON, получаем ошибку, а не сломанный UI (это тоже есть в тестах).
- **Два режима оркестрации.** `runMatchPipeline` — workflow под управлением кода, путь по умолчанию для REST API: предсказуемые стоимость и задержка. `runMatchAgent` — режим, в котором модель сама вызывает инструменты (`get_candidate_profile → save_requirements → score_match → draft_cover_letter → notify_high_match`), а типизированные результаты собираются из состояния инструментов, а не из финального текста модели.
- **Побочные эффекты не роняют результат.** Если webhook упал, анализ всё равно сохраняется: `webhookSent: false`.
- **Ограничения на уровне БД.** `CHECK (match_score BETWEEN 0 AND 100)` и одна запись анализа на вакансию проверяются тестом на настоящем Postgres (PGlite).

## Run locally

```bash
pnpm install
pnpm typecheck
pnpm test
cp .env.example .env   # DATABASE_URL, ANTHROPIC_API_KEY
pnpm --filter @matchflow/db db:migrate
```

Модель по умолчанию — `claude-opus-5-5`; переопределяется через `MATCHFLOW_MODEL`.

## Code Review & AI Refactoring Log

Случаи, где сгенерированный ИИ код пришлось исправлять на ревью. Каждый пункт ссылается на коммит.

| # | Что сгенерировал ИИ | Почему плохо | Исправление |
|---|---|---|---|
| 1 | _TBD_ | | |
