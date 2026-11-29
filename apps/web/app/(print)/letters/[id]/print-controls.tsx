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
      className="rounded-lg bg-[#4f46e5] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
    >
      {label}
    </button>
  );
}
