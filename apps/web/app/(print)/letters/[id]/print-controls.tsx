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
      className="rounded-[10px] bg-[#25272c] px-5 py-2 font-display text-[15px] font-bold text-white hover:bg-[#3a3c43]"
    >
      {label}
    </button>
  );
}
