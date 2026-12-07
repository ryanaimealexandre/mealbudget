import Link from "next/link";
import { cn } from "@/lib/utils";

/** Pictogramme MealBudget : un bol moutarde et une feuille, sur une étiquette tomate cerclée d'encre. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-8", className)}>
      <rect x="1" y="1" width="30" height="30" rx="9" fill="var(--tomato)" stroke="var(--ink)" strokeWidth="2" />
      <path d="M7 16.5h18a9 9 0 0 1-18 0Z" fill="var(--mustard)" stroke="var(--ink)" strokeWidth="1.6" strokeLinejoin="round" />
      <path
        d="M16.4 14.6c-.3-3.6 1.9-6.6 6.1-7.1.4 4.1-2 6.9-6.1 7.1Z"
        fill="var(--leaf)"
        stroke="var(--ink)"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={cn("flex items-center gap-2", className)} aria-label="MealBudget, accueil">
      <LogoMark />
      <span className="notranslate font-heading text-[21px] leading-none font-black tracking-tight text-primary italic" translate="no">
        mealbudget
      </span>
    </Link>
  );
}
