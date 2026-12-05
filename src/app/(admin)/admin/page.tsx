import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminView } from "@/components/admin/admin-view";
import { DashboardSkeleton } from "@/components/app/skeletons";
import { getAdminOverview } from "@/lib/admin-queries";
import { requireOwner } from "@/lib/owner";

export const metadata: Metadata = {
  title: "Owner dashboard · Money Saver",
  robots: { index: false, follow: false },
};

async function Content() {
  const owner = await requireOwner(); // checked again here: the layout alone is not enough
  const data = await getAdminOverview();
  return <AdminView data={data} ownerId={owner.id} />;
}

export default function AdminPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <Content />
    </Suspense>
  );
}
