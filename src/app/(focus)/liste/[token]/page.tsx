import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { SharedListView } from "@/components/shopping/shared-list-view";
import { Skeleton } from "@/components/ui/skeleton";
import { loadSharedList } from "@/lib/db/shared-lists";
import { getAdminSupabase } from "@/lib/supabase/server";

// Page toujours rendue à la demande (jeton secret, données en direct).
export const instant = false;

export const metadata: Metadata = {
  title: "Liste de courses partagée",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function SharedListPage({ params }: PageProps<"/liste/[token]">) {
  return (
    <Suspense
      fallback={
        <div className="space-y-3">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      }
    >
      <SharedList params={params} />
    </Suspense>
  );
}

async function SharedList({ params }: { params: PageProps<"/liste/[token]">["params"] }) {
  await connection();
  const { token } = await params;
  const admin = getAdminSupabase();
  const list = admin ? await loadSharedList(admin, token) : null;
  if (!list) notFound();
  return (
    <SharedListView
      token={token}
      meals={list.meals}
      input={list.input}
      overrides={list.overrides}
      initialState={list.state}
      referralCode={list.referralCode}
    />
  );
}
