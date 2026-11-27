import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-4 text-center">
      <Logo />
      <div>
        <p className="text-6xl">🍽️</p>
        <h1 className="mt-4 text-3xl font-semibold">Page introuvable</h1>
        <p className="mt-2 text-muted-foreground">Cette page n&apos;existe pas ou a été déplacée.</p>
      </div>
      <div className="flex gap-3">
        <Button asChild variant="outline">
          <Link href="/">Accueil</Link>
        </Button>
        <Button asChild>
          <Link href="/recettes">Voir les recettes</Link>
        </Button>
      </div>
    </div>
  );
}
