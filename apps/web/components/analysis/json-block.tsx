/** Pretty-printed JSON. Mono is used because the content is code. */
export function JsonBlock({ value, label }: { value: unknown; label: string }) {
  return (
    <pre
      aria-label={label}
      tabIndex={0}
      className="max-h-96 overflow-auto rounded-xl bg-surface-muted p-4 font-mono text-[13px] leading-relaxed"
    >
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}
