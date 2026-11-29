import { z } from "zod";

const EnvSchema = z.object({
  DATABASE_URL: z.url().optional(),
  GOOGLE_GENERATIVE_AI_API_KEY: z.string().min(1).optional(),
  ANTHROPIC_API_KEY: z.string().min(1).optional(),
  AI_PROVIDER: z.enum(["google", "anthropic"]).optional(),
  MATCHFLOW_MODEL: z.string().min(1).optional(),
  MATCH_WEBHOOK_URL: z.url().optional(),
});

export type Env = z.infer<typeof EnvSchema>;

/** Empty strings from .env files count as "not set". */
export function readEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const cleaned = Object.fromEntries(
    Object.entries(source).filter(([, v]) => v !== undefined && v !== ""),
  );
  return EnvSchema.parse(cleaned);
}
