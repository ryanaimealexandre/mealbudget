"use client";

import { Sparkles } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/use-locale";

export function EmptyState({
  title,
  description,
  action = { href: "/generateur", label: "Générer mon menu" },
  icon,
}: {
  title: string;
  description: string;
  action?: { href: string; label: string };
  icon?: ReactNode;
}) {
  const t = useT();
  return (
    <div className="mx-auto flex max-w-md flex-col items-center rounded-3xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
      <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
        {icon ?? <Sparkles className="size-6" />}
      </div>
      <h2 className="text-lg font-semibold">{t(title)}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{t(description)}</p>
      <Button asChild size="lg" className="mt-6">
        <Link href={action.href}>{t(action.label)}</Link>
      </Button>
    </div>
  );
}
