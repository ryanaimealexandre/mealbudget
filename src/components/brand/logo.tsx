import Link from "next/link";
import { cn } from "@/lib/utils";

/** Pictogramme MealBudget : une feuille dans un bol, sur fond vert foncé. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-8", className)}>
      <rect width="32" height="32" rx="9" fill="var(--brand-700)" />
      <path d="M7 16.5h18a9 9 0 0 1-18 0Z" fill="var(--brand-300)" />
      <path
        d="M16.4 14.6c-.3-3.6 1.9-6.6 6.1-7.1.4 4.1-2 6.9-6.1 7.1Z"
        fill="var(--cream)"
      />
      <path d="M16.4 14.6c.6-1.6 1.7-3 3.4-4.2" stroke="var(--brand-700)" strokeWidth="1" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={cn("flex items-center gap-2 font-semibold tracking-tight", className)} aria-label="MealBudget, accueil">
      <LogoMark />
      <span className="notranslate text-[17px]" translate="no">
        Meal<span className="text-brand-500">Budget</span>
      </span>
    </Link>
  );
}
