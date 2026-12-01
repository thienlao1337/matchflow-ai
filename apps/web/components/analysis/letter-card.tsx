"use client";

import { CoverLetterSchema, type CoverLetter, type LetterStyle } from "@matchflow/shared";
import { useState } from "react";
import { z } from "zod";
import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n/provider";
import { Button, buttonClass } from "../ui/button";
import { Card, CardHeader } from "../ui/card";
import { Segmented } from "../ui/segmented";
import { useToast } from "../ui/toast";

const Response = z.object({ data: CoverLetterSchema });

/** The letter shown as the sheet it will be printed on — paper stays paper-white in dark mode too. */
export function LetterCard({ vacancyId, initial }: { vacancyId: string; initial: CoverLetter }) {
  const { t } = useI18n();
  const toast = useToast();
  const [letters, setLetters] = useState<Partial<Record<LetterStyle, CoverLetter>>>({ [initial.style]: initial });
  const [style, setStyle] = useState<LetterStyle>(initial.style);
  const [loading, setLoading] = useState(false);
  const letter = letters[style];

  async function choose(next: LetterStyle) {
    const previous = style;
    setStyle(next);
    if (letters[next]) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/analyses/${vacancyId}/letter?style=${next}`);
      const { data } = Response.parse(await res.json());
      setLetters((all) => ({ ...all, [next]: data }));
    } catch {
      toast(t.letter.loadFailed, "error");
      setStyle(previous);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader
        title={t.letter.title}
        aside={
          <div className="flex flex-wrap items-center gap-3">
            <Segmented
              label={t.letter.title}
              options={[
                { value: "sie", label: t.letter.classic },
                { value: "du", label: t.letter.modern },
              ]}
              value={style}
              onChange={choose}
            />
            <Button
              variant="secondary"
              disabled={!letter}
              onClick={async () => {
                if (!letter) return;
                await navigator.clipboard.writeText(`${letter.subject}\n\n${letter.body}`);
                toast(t.letter.copied);
              }}
            >
              {t.letter.copy}
            </Button>
            <a href={`/letters/${vacancyId}?style=${style}&print=1`} target="_blank" rel="noopener" className={buttonClass("primary")}>
              {t.letter.exportPdf}
            </a>
          </div>
        }
      />
      <div className="rounded-sm bg-[#e4e5df] p-3 sm:p-8 dark:bg-[#101318]">
        <article
          aria-busy={loading}
          lang="de"
          className={cn(
            "relative mx-auto max-w-[680px] bg-[#fdfdfb] px-6 py-10 text-[#1f2a44] shadow-sheet transition-opacity sm:px-14 sm:py-14",
            loading && "opacity-40",
          )}
        >
          {/* Fold marks, as on the printed DIN 5008 sheet. */}
          <span aria-hidden className="absolute left-0 top-[34%] h-px w-3 bg-[#9aa0ab]" />
          <span aria-hidden className="absolute left-0 top-[68%] h-px w-3 bg-[#9aa0ab]" />
          {letter ? (
            <div className="font-serif text-[16px] leading-[1.7]">
              <p className="mb-6 font-semibold">{letter.subject}</p>
              <p className="whitespace-pre-line">{letter.body}</p>
            </div>
          ) : null}
        </article>
      </div>
    </Card>
  );
}
