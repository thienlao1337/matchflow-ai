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

export function LetterCard({ vacancyId, initial }: { vacancyId: string; initial: CoverLetter }) {
  const { t } = useI18n();
  const toast = useToast();
  const [letters, setLetters] = useState<Partial<Record<LetterStyle, CoverLetter>>>({ [initial.style]: initial });
  const [style, setStyle] = useState<LetterStyle>(initial.style);
  const [loading, setLoading] = useState(false);
  const letter = letters[style];

  async function choose(next: LetterStyle) {
    setStyle(next);
    if (letters[next]) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/analyses/${vacancyId}/letter?style=${next}`);
      const { data } = Response.parse(await res.json());
      setLetters((all) => ({ ...all, [next]: data }));
    } catch {
      toast(t.letter.loadFailed, "error");
      setStyle(style);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader
        title={t.letter.title}
        aside={
          <div className="flex flex-wrap items-center gap-2">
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
            <a
              href={`/letters/${vacancyId}?style=${style}&print=1`}
              target="_blank"
              rel="noopener"
              className={buttonClass("primary")}
            >
              {t.letter.exportPdf}
            </a>
          </div>
        }
      />
      <article aria-busy={loading} className={cn("max-w-[68ch] space-y-3 transition-opacity", loading && "opacity-40")}>
        {letter ? (
          <>
            <p className="font-semibold">
              {t.letter.subject}: {letter.subject}
            </p>
            <p className="whitespace-pre-line leading-relaxed">{letter.body}</p>
          </>
        ) : null}
      </article>
    </Card>
  );
}
