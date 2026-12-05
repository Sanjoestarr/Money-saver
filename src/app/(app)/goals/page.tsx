import type { Metadata } from "next";
import { Suspense } from "react";
import { GoalsView } from "@/components/app/goals-view";
import { PageHeader } from "@/components/app/shared";
import { GridSkeleton } from "@/components/app/skeletons";
import { getUserContext } from "@/lib/page-data";
import { getGoals } from "@/lib/queries";

export const metadata: Metadata = { title: "Goals · Money Saver" };

async function Content() {
  const user = await getUserContext();
  const goals = await getGoals(user.id);
  return <GoalsView goals={goals} currency={user.currency} />;
}

export default function GoalsPage() {
  return (
    <>
      <PageHeader title="Savings goals" description="Put money aside for the things that matter." />
      <Suspense fallback={<GridSkeleton />}>
        <Content />
      </Suspense>
    </>
  );
}
