export type Mark = "have" | "missing" | "nice";

export interface Segment {
  text: string;
  mark: Mark | null;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Splits the posting into plain and marked runs for the highlighter view.
 * Longer terms claim text first ("React Native" before "React"); a term only
 * matches as a whole word ("Java" never marks "JavaScript").
 */
export function annotate(text: string, marks: Record<Mark, readonly string[]>): Segment[] {
  const terms = (Object.entries(marks) as Array<[Mark, readonly string[]]>)
    .flatMap(([mark, list]) => list.filter((t) => t.trim().length > 1).map((term) => ({ term: term.trim(), mark })))
    .sort((a, b) => b.term.length - a.term.length);

  const claimed: Array<{ start: number; end: number; mark: Mark }> = [];
  for (const { term, mark } of terms) {
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(term)}(?![\\p{L}\\p{N}])`, "giu");
    for (const m of text.matchAll(re)) {
      const start = m.index;
      const end = start + m[0].length;
      if (claimed.some((c) => start < c.end && end > c.start)) continue;
      claimed.push({ start, end, mark });
    }
  }
  claimed.sort((a, b) => a.start - b.start);

  const segments: Segment[] = [];
  let cursor = 0;
  for (const c of claimed) {
    if (c.start > cursor) segments.push({ text: text.slice(cursor, c.start), mark: null });
    segments.push({ text: text.slice(c.start, c.end), mark: c.mark });
    cursor = c.end;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor), mark: null });
  return segments;
}
