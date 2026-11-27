"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-5xl">😕</p>
      <h1 className="text-2xl font-semibold">Oups, quelque chose s&apos;est mal passé</h1>
      <p className="max-w-md text-muted-foreground">
        Tes données enregistrées sur cet appareil ne sont pas perdues. Réessaie, ou reviens à l&apos;accueil.
      </p>
      <div className="flex gap-3">
        <Button asChild variant="outline">
          <Link href="/">Accueil</Link>
        </Button>
        <Button onClick={reset}>Réessayer</Button>
      </div>
    </div>
  );
}
