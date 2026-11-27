import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfileView } from "@/components/profile/profile-view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Profil et paramètres",
  robots: { index: false },
};

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-6">
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      }
    >
      <ProfileView />
    </Suspense>
  );
}
