import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { brand } from "@/lib/content";

// Temporary wordmark. Replace the SVG mark and the wordmark text when the
// company's final identity is ready.
export function Brand({ tone = "navy", className }) {
  const isLight = tone === "cream";
  return (
    <Link to="/" className={cn("group flex items-center gap-3", className)} aria-label={brand.name}>
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden="true">
        <rect width="40" height="40" fill={isLight ? "#FAF8F3" : "#0A1F33"} />
        <path d="M7 28 L20 10 L33 28" stroke="#E85D04" strokeWidth="2.6" fill="none" strokeLinejoin="miter" />
        <path
          d="M13.5 28 L20 18.5 L26.5 28"
          stroke={isLight ? "#0A1F33" : "#FAF8F3"}
          strokeWidth="1.8"
          fill="none"
        />
      </svg>
      <span className="flex flex-col justify-center">
        <span
          className={cn(
            "brand-mark text-[15px] font-extrabold leading-none",
            isLight ? "text-brand-cream" : "text-brand-navy",
          )}
        >
          {brand.wordmark}
        </span>
        <span
          className={cn(
            "mt-1 text-[9px] font-medium uppercase leading-none tracking-[0.3em]",
            isLight ? "text-brand-cream/50" : "text-muted-foreground",
          )}
        >
          {brand.suffix}
        </span>
      </span>
    </Link>
  );
}