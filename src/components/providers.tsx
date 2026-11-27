"use client";

import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AccountProvider } from "@/lib/account/account-provider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AccountProvider>
      <TooltipProvider delayDuration={200}>
        {children}
        <Toaster position="top-center" richColors closeButton toastOptions={{ className: "rounded-xl" }} />
      </TooltipProvider>
    </AccountProvider>
  );
}
