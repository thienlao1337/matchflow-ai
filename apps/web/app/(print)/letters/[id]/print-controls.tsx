"use client";

import { useEffect } from "react";

/** Opens the print dialog (where "Save as PDF" lives) once fonts are ready. */
export function PrintOnLoad({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    void document.fonts.ready.then(() => {
      if (!cancelled) window.print();
    });
    return () => {
      cancelled = true;
    };
  }, [enabled]);
  return null;
}

export function PrintButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-full bg-[#2b5ea7] px-6 py-2 font-display text-[15px] font-medium text-white hover:brightness-110"
    >
      {label}
    </button>
  );
}
