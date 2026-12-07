"use client";

import { PiggyBank, Receipt, Wallet } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/layout/app-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { useFmt } from "@/lib/i18n/use-fmt";
import { useLocale, useT } from "@/lib/i18n/use-locale";
import { spendingHistory, type SpendingWeek } from "@/lib/spending";
import { useAppStore, useHydrated } from "@/lib/store/app-store";
import { cn } from "@/lib/utils";

/** Couleur des barres « payé » (validée : contraste ≥ 3:1 sur fond blanc, chroma suffisante). */
const BAR = "#1f7a4c";
const CHART_H = 180;

export function SpendingView() {
  const hydrated = useHydrated();
  const plans = useAppStore((s) => s.plans);
  const t = useT();
  const stats = useMemo(() => spendingHistory(plans), [plans]);

  if (!hydrated) {
    return (
      <div className="container-page space-y-4 py-6">
        <Skeleton className="h-9 w-60" />
        <Skeleton className="h-28 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }
  if (stats.weeks.length === 0) {
    return (
      <div className="container-page py-10">
        <EmptyState
          title={t("Pas encore de dépenses")}
          description={t("Génère ton menu, fais tes courses, puis note le montant de ton ticket sur la liste de courses.")}
          icon={<Wallet className="size-6" />}
        />
      </div>
    );
  }
  return <SpendingContent stats={stats} />;
}

function SpendingContent({ stats }: { stats: ReturnType<typeof spendingHistory> }) {
  const t = useT();
  const f = useFmt();
  const locale = useLocale();
  const weekLabel = (iso: string) =>
    new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "fr-FR", { day: "numeric", month: "short" }).format(new Date(`${iso}T12:00:00`));

  return (
    <div className="container-page py-6 sm:py-8">
      <PageHeader title="Mes dépenses" description="Ce que tu as vraiment payé en caisse, semaine après semaine." />

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Stat
          icon={PiggyBank}
          label={stats.savedVsBudget >= 0 ? t("Économisé par rapport au budget") : t("Dépassement du budget")}
          value={f.euro(Math.abs(stats.savedVsBudget))}
          hint={t("{count} semaine(s) saisie(s)", { count: stats.tracked })}
        />
        <Stat icon={Wallet} label={t("Dépense moyenne par semaine")} value={stats.tracked ? f.euro(stats.averageSpent) : "—"} />
        <Stat icon={Receipt} label={t("Total payé")} value={f.euro(stats.totalSpent)} />
      </div>

      {stats.tracked === 0 && (
        <p className="mb-6 rounded-2xl border border-dashed p-4 text-sm text-muted-foreground">
          {t("Aucun montant saisi pour l'instant. Après tes courses, note le total de ton ticket sur la")}{" "}
          <Link href="/courses" className="font-medium text-brand-500 underline-offset-2 hover:underline">
            {t("liste de courses")}
          </Link>
          .
        </p>
      )}

      <section className="rounded-2xl bg-card p-5 ring-[1.5px] ring-ink" aria-labelledby="spending-chart">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="spending-chart" className="font-semibold">
            {t("Payé chaque semaine")}
          </h2>
          <div className="flex items-center gap-4 text-xs text-muted-foreground" aria-hidden="true">
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm" style={{ background: BAR }} />
              {t("Payé")}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-4 bg-foreground" />
              {t("Budget")}
            </span>
          </div>
        </div>
        <Chart weeks={stats.weeks} weekLabel={weekLabel} />
      </section>

      <section className="mt-6" aria-labelledby="spending-table">
        <h2 id="spending-table" className="mb-2 font-semibold">
          {t("Détail par semaine")}
        </h2>
        <div className="overflow-x-auto rounded-2xl bg-card ring-[1.5px] ring-ink">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted-foreground">
              <tr className="border-b">
                <th className="p-3 font-medium">{t("Semaine du")}</th>
                <th className="p-3 text-right font-medium">{t("Budget")}</th>
                <th className="p-3 text-right font-medium">{t("Estimé")}</th>
                <th className="p-3 text-right font-medium">{t("Payé")}</th>
                <th className="p-3 text-right font-medium">{t("Écart")}</th>
              </tr>
            </thead>
            <tbody className="tabular">
              {[...stats.weeks].reverse().map((w) => (
                <tr key={w.planId} className="border-b last:border-0">
                  <td className="p-3">{weekLabel(w.weekStart)}</td>
                  <td className="p-3 text-right">{f.euro(w.budget)}</td>
                  <td className="p-3 text-right text-muted-foreground">{f.euro(w.estimated)}</td>
                  <td className="p-3 text-right font-medium">{w.actual === null ? "—" : f.euro(w.actual)}</td>
                  <td className="p-3 text-right">
                    {w.actual === null ? "—" : `${w.budget - w.actual >= 0 ? "−" : "+"}${f.euro(Math.abs(w.budget - w.actual))}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">{t("Écart : négatif quand tu as dépensé moins que ton budget.")}</p>
      </section>
    </div>
  );
}

function Stat({ icon: Icon, label, value, hint }: { icon: typeof Wallet; label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl bg-card p-4 ring-[1.5px] ring-ink">
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className="size-3.5" aria-hidden="true" />
        {label}
      </p>
      <p className="tabular mt-1 font-heading text-2xl font-black">{value}</p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function Chart({ weeks, weekLabel }: { weeks: SpendingWeek[]; weekLabel: (iso: string) => string }) {
  const t = useT();
  const f = useFmt();
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...weeks.map((w) => Math.max(w.budget, w.actual ?? 0))) * 1.1;
  const y = (v: number) => (v / max) * CHART_H;

  return (
    <div className="relative">
      <div
        className="flex items-end gap-2 border-b border-border sm:gap-3"
        style={{ height: CHART_H }}
        role="img"
        aria-label={t("Graphique des montants payés par semaine, comparés au budget. Le détail est dans le tableau ci-dessous.")}
      >
        {weeks.map((w, i) => (
          <div
            key={w.planId}
            className="relative flex h-full min-w-0 flex-1 items-end justify-center"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
            tabIndex={0}
          >
            {w.actual !== null ? (
              <div
                className={cn("w-full max-w-10 rounded-t-[4px] transition-opacity", hover !== null && hover !== i && "opacity-50")}
                style={{ height: Math.max(2, y(w.actual)), background: BAR }}
              />
            ) : (
              <div className="w-full max-w-10 rounded-t-[4px] border border-dashed border-border" style={{ height: 8 }} />
            )}
            {/* Repère du budget de la semaine */}
            <div className="pointer-events-none absolute inset-x-0 mx-auto h-0.5 max-w-12 bg-foreground" style={{ bottom: y(w.budget) }} />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-2 sm:gap-3">
        {weeks.map((w) => (
          <span key={w.planId} className="min-w-0 flex-1 truncate text-center text-[11px] text-muted-foreground">
            {weekLabel(w.weekStart)}
          </span>
        ))}
      </div>
      {hover !== null && weeks[hover] && (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-lg bg-popover px-3 py-2 text-xs shadow-md ring-[1.5px] ring-ink"
          style={{ left: `${((hover + 0.5) / weeks.length) * 100}%` }}
          role="status"
        >
          <p className="font-medium">{t("Semaine du {date}", { date: weekLabel(weeks[hover].weekStart) })}</p>
          <p className="tabular">
            {t("Payé")} : {weeks[hover].actual === null ? t("non saisi") : f.euro(weeks[hover].actual!)}
          </p>
          <p className="tabular text-muted-foreground">
            {t("Budget")} : {f.euro(weeks[hover].budget)}
          </p>
        </div>
      )}
    </div>
  );
}
