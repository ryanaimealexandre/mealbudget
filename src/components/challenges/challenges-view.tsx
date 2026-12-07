"use client";

import {
  Award,
  CalendarClock,
  ChevronRight,
  Flame,
  PiggyBank,
  Receipt,
  Refrigerator,
  Repeat2,
  Sparkles,
  Target,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { PageHeader } from "@/components/layout/app-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { challengeStats, type Badge, type BadgeId } from "@/lib/challenges";
import { useFmt } from "@/lib/i18n/use-fmt";
import { useT } from "@/lib/i18n/use-locale";
import { useAppStore, useHydrated } from "@/lib/store/app-store";
import { cn } from "@/lib/utils";

export const BADGE_INFO: Record<BadgeId, { title: string; how: string; icon: LucideIcon; href: string; cta: string; euros?: boolean }> = {
  "premier-menu": { title: "Premier menu", how: "Génère ton premier menu de la semaine.", icon: Sparkles, href: "/generateur", cta: "Générer un menu" },
  "premier-ticket": { title: "Ticket noté", how: "Note le montant de ton ticket de caisse sur la liste de courses.", icon: Receipt, href: "/courses", cta: "Noter mon ticket" },
  "sous-budget": { title: "Sous le budget", how: "Paie moins que ton budget sur une semaine.", icon: Target, href: "/courses", cta: "Noter mon ticket" },
  "serie-3": { title: "Série de 3", how: "3 semaines de suite sous le budget.", icon: Flame, href: "/depenses", cta: "Voir mes dépenses" },
  "serie-6": { title: "Série de 6", how: "6 semaines de suite sous le budget.", icon: Trophy, href: "/depenses", cta: "Voir mes dépenses" },
  "semaine-20": { title: "Semaine à 20 €", how: "Fais une semaine complète de courses pour 20 € ou moins.", icon: Award, href: "/generateur", cta: "Générer un menu à 20 €" },
  "eco-25": { title: "25 € économisés", how: "Cumule 25 € payés en moins que tes budgets.", icon: PiggyBank, href: "/depenses", cta: "Voir mes dépenses", euros: true },
  "eco-100": { title: "100 € économisés", how: "Cumule 100 € payés en moins que tes budgets.", icon: PiggyBank, href: "/depenses", cta: "Voir mes dépenses", euros: true },
  restes: { title: "Roi des restes", how: "Active les « Restes du lendemain » dans un menu.", icon: Repeat2, href: "/generateur", cta: "Activer les restes" },
  "anti-gaspi": { title: "Anti-gaspi", how: "Construis un menu avec ce que tu as déjà chez toi.", icon: Refrigerator, href: "/frigo", cta: "Vider mon frigo" },
  "fin-de-mois": { title: "Fin de mois maîtrisée", how: "Génère un menu en mode fin de mois.", icon: CalendarClock, href: "/fin-de-mois", cta: "Mode fin de mois" },
};

export function ChallengesView() {
  const hydrated = useHydrated();
  const plans = useAppStore((s) => s.plans);
  const stats = useMemo(() => challengeStats(plans), [plans]);
  const t = useT();
  const f = useFmt();

  if (!hydrated) {
    return (
      <div className="container-page space-y-4 py-6">
        <Skeleton className="h-9 w-60" />
        <Skeleton className="h-32 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  // Prochain défi : le premier badge pas encore obtenu.
  const next = stats.badges.find((b) => !b.earned);

  return (
    <div className="container-page py-6 sm:py-8">
      <PageHeader title="Défis" description="Relève des défis budget et débloque des badges, semaine après semaine." />

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-3xl bg-mustard p-5 text-ink ring-2 ring-ink">
          <p className="flex items-center gap-1.5 text-xs text-ink/75">
            <Flame className="size-3.5" aria-hidden="true" />
            {t("Série en cours")}
          </p>
          <p className="tabular mt-1 font-heading text-3xl font-black">
            {t(stats.streak > 1 ? "{count} semaines" : "{count} semaine", { count: stats.streak })}
          </p>
          <p className="text-xs text-ink/75">{t("sous le budget, d'affilée")}</p>
        </div>
        <div className="rounded-2xl bg-card p-5 ring-[1.5px] ring-ink">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Trophy className="size-3.5" aria-hidden="true" />
            {t("Badges obtenus")}
          </p>
          <p className="tabular mt-1 font-heading text-3xl font-black">
            {stats.earnedCount}/{stats.badges.length}
          </p>
          <p className="text-xs text-muted-foreground">{t("Meilleure série : {count}", { count: stats.bestStreak })}</p>
        </div>
        <div className="rounded-2xl bg-card p-5 ring-[1.5px] ring-ink">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <PiggyBank className="size-3.5" aria-hidden="true" />
            {stats.savedVsBudget >= 0 ? t("Économisé par rapport au budget") : t("Dépassement du budget")}
          </p>
          <p className="tabular mt-1 font-heading text-3xl font-black">{f.euro(Math.abs(stats.savedVsBudget))}</p>
          <p className="text-xs text-muted-foreground">{t("sur les semaines où tu as noté ton ticket")}</p>
        </div>
      </div>

      {next && (
        <section aria-labelledby="next-challenge" className="mb-8 rounded-2xl border border-dashed border-brand-300 bg-brand-50/60 p-5">
          <h2 id="next-challenge" className="text-sm font-semibold text-brand-700">
            {t("Ton prochain défi")}
          </h2>
          <div className="mt-2 flex flex-wrap items-center gap-4">
            <BadgeIcon id={next.id} earned={false} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{t(BADGE_INFO[next.id].title)}</p>
              <p className="text-sm text-muted-foreground">{t(BADGE_INFO[next.id].how)}</p>
            </div>
            <Link
              href={BADGE_INFO[next.id].href}
              className="inline-flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              {t(BADGE_INFO[next.id].cta)}
              <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      <section aria-labelledby="badges-title">
        <h2 id="badges-title" className="mb-3 text-lg font-semibold">
          {t("Tous les badges")}
        </h2>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {stats.badges.map((b) => (
            <li key={b.id}>
              <BadgeCard badge={b} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function BadgeIcon({ id, earned }: { id: BadgeId; earned: boolean }) {
  const Icon = BADGE_INFO[id].icon;
  return (
    <span
      className={cn(
        "flex size-12 shrink-0 items-center justify-center rounded-2xl",
        earned ? "bg-mustard text-ink ring-2 ring-ink" : "bg-muted text-muted-foreground",
      )}
    >
      <Icon className="size-6" aria-hidden="true" />
    </span>
  );
}

function BadgeCard({ badge }: { badge: Badge }) {
  const t = useT();
  const f = useFmt();
  const info = BADGE_INFO[badge.id];
  const { value, goal } = badge.progress;
  const fmt = (n: number) => (info.euros ? f.euroRound(n) : String(n));
  return (
    <div className={cn("flex h-full gap-3 rounded-2xl p-4 ring-[1.5px]", badge.earned ? "bg-card ring-ink shadow-hard" : "bg-card/60 ring-border")}>
      <BadgeIcon id={badge.id} earned={badge.earned} />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{t(info.title)}</p>
        <p className="text-sm text-muted-foreground">{t(info.how)}</p>
        {badge.earned ? (
          <p className="mt-2 text-xs font-bold text-basil">{t("Obtenu")}</p>
        ) : goal > 1 ? (
          <div className="mt-2">
            <div
              className="h-1.5 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={goal}
              aria-valuenow={value}
              aria-label={t("Avancement : {value} sur {goal}", { value: fmt(value), goal: fmt(goal) })}
            >
              <div className="h-full rounded-full bg-brand-500" style={{ width: `${(value / goal) * 100}%` }} />
            </div>
            <p className="tabular mt-1 text-xs text-muted-foreground">
              {fmt(value)} / {fmt(goal)}
            </p>
          </div>
        ) : (
          <p className="mt-2 text-xs text-muted-foreground">{t("À débloquer")}</p>
        )}
      </div>
    </div>
  );
}
