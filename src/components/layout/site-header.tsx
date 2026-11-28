"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAccount } from "@/lib/account/account-provider";
import { cn } from "@/lib/utils";
import { LanguageSwitch } from "./language-switch";

// wideOnly : masqué sur les écrans moyens pour que l'en-tête tienne sur une ligne.
const NAV: { href: string; label: string; wideOnly?: boolean }[] = [
  { href: "/#fonctionnement", label: "Comment ça marche", wideOnly: true },
  { href: "/menus", label: "Menus types" },
  { href: "/recettes", label: "Recettes" },
  { href: "/etudiant", label: "Mode étudiant" },
  { href: "/tarifs", label: "Tarifs" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { user, configured } = useAccount();

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-lg">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Navigation principale" className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                item.wideOnly && "hidden xl:inline-block",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <LanguageSwitch variant="site" />
          {user ? (
            <Button asChild variant="ghost">
              <Link href="/tableau-de-bord">Mon espace</Link>
            </Button>
          ) : configured ? (
            <Button asChild variant="ghost">
              <Link href="/connexion">Connexion</Link>
            </Button>
          ) : (
            <Button asChild variant="ghost">
              <Link href="/tableau-de-bord">Mon espace</Link>
            </Button>
          )}
          <Button asChild>
            <Link href="/generateur">Créer mon menu</Link>
          </Button>
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <LanguageSwitch variant="site" className="px-2" />
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Ouvrir le menu">
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[85%] bg-background p-0">
            <SheetHeader className="border-b p-4">
              <SheetTitle className="text-left">Menu</SheetTitle>
            </SheetHeader>
            <nav aria-label="Navigation mobile" className="flex flex-col gap-1 p-3">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-3 text-base hover:bg-muted"
                >
                  {item.label}
                </Link>
              ))}
              <Link href="/tableau-de-bord" onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-base hover:bg-muted">
                Mon espace
              </Link>
              {configured && !user && (
                <Link href="/connexion" onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-base hover:bg-muted">
                  Connexion
                </Link>
              )}
            </nav>
            <div className="mt-auto border-t p-4">
              <Button asChild size="lg" className="w-full">
                <Link href="/generateur" onClick={() => setOpen(false)}>
                  Créer mon menu gratuitement
                </Link>
              </Button>
            </div>
          </SheetContent>
        </Sheet>
        </div>
      </div>
    </header>
  );
}
