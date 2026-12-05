import type { Metadata } from "next";
import { OfflineView } from "@/components/pwa/offline-view";

export const metadata: Metadata = {
  title: "Hors ligne",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return <OfflineView />;
}
