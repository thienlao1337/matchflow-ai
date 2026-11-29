import type { CoverLetter, LetterStyle, StoredAnalysis } from "@matchflow/shared";
import { getServices } from "./services";

export type LetterResult =
  | { ok: true; letter: CoverLetter }
  | { ok: false; reason: "no_letter" | "profile_not_found" };

/**
 * The stored letter when its style matches; otherwise written on demand in the
 * requested form of address (not persisted). Used by the API and the print page.
 */
export async function getLetter(stored: StoredAnalysis, style: LetterStyle): Promise<LetterResult> {
  if (!stored.coverLetter) return { ok: false, reason: "no_letter" };
  if (stored.coverLetter.style === style) return { ok: true, letter: stored.coverLetter };
  const { store, analyzer } = await getServices();
  const profile = await store.getProfile(stored.profileId);
  if (!profile) return { ok: false, reason: "profile_not_found" };
  return { ok: true, letter: await analyzer.writeLetter(profile, stored.requirements, stored.analysis, style) };
}
