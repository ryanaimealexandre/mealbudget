"use client";

import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { LocaleSync } from "@/components/layout/language-switch";
import { PwaRegister } from "@/components/pwa/pwa";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AccountProvider } from "@/lib/account/account-provider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AccountProvider>
      <TooltipProvider delayDuration={200}>
        {children}
        <LocaleSync />
        <PwaRegister />
        <Toaster position="top-center" richColors closeButton toastOptions={{ className: "rounded-xl" }} />
      </TooltipProvider>
    </AccountProvider>
  );
}
