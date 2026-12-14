export const inputClass =
  "mt-1 w-full border border-border bg-white px-2.5 py-2 text-[12.5px] text-brand-navy outline-none focus:border-brand-navy";

export const selectClass = `${inputClass} appearance-none`;

export function Field({ label, children, wide }) {
  return (
    <label className={`block ${wide ? "sm:col-span-2" : ""}`}>
      <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

export function DetailRow({ label, value, mono }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border py-2 last:border-0">
      <span className="text-[10.5px] uppercase tracking-[0.08em] text-muted-foreground">{label}</span>
      <span
        className={`text-end text-[12.5px] font-semibold text-brand-navy ${mono ? "font-mono" : ""}`}
        dir={mono ? "ltr" : undefined}
      >
        {value || "—"}
      </span>
    </div>
  );
}