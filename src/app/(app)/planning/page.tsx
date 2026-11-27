import type { Metadata } from "next";
import { WeekPlanner } from "@/components/planner/week-planner";

export const metadata: Metadata = {
  title: "Planning de la semaine",
  robots: { index: false },
};

export default function PlanningPage() {
  return <WeekPlanner />;
}
