import type { Metadata } from "next";
import { SubmissionsReview } from "@/components/admin/submissions-review";

export const metadata: Metadata = { title: "Propositions de recettes", robots: { index: false, follow: false } };

export default function SubmissionsPage() {
  return <SubmissionsReview />;
}
