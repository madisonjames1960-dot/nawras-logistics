export function PageHeader({ title, intro, children }) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-brand-navy">{title}</h1>
        {intro ? <p className="mt-1.5 max-w-2xl text-[12.5px] text-muted-foreground">{intro}</p> : null}
      </div>
      {children ? <div className="flex shrink-0 items-center gap-2">{children}</div> : null}
    </div>
  );
}

export function StatCard({ label, value, hint, tone = "default" }) {
  const tones = {
    default: "text-brand-navy",
    accent: "text-brand-orange",
    warning: "text-amber-600",
    success: "text-emerald-600",
  };
  return (
    <div className="border border-border bg-white p-4">
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
      <p className={`mt-2 text-2xl font-extrabold ${tones[tone] ?? tones.default}`}>{value}</p>
      {hint ? <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function Panel({ title, action, children, className = "" }) {
  return (
    <section className={`border border-border bg-white ${className}`}>
      {title ? (
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
          <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-navy">{title}</h2>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}