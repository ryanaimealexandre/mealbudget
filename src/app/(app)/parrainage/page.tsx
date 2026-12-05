import type { Metadata } from "next";
import { ReferralView } from "@/components/referral/referral-view";

export const metadata: Metadata = {
  title: "Parrainage",
  description: "Offre 1 mois de Premium à un ami et gagne 1 mois.",
  robots: { index: false },
};

export default function ReferralPage() {
  return <ReferralView />;
}
