import type { Metadata } from "next";
import { Suspense } from "react";
import { SettingsView } from "@/components/app/settings-view";
import { PageHeader } from "@/components/app/shared";
import { GridSkeleton } from "@/components/app/skeletons";
import { getUserContext } from "@/lib/page-data";
import { getCategories } from "@/lib/queries";

export const metadata: Metadata = { title: "Settings · Money Saver" };

async function Content() {
  const user = await getUserContext();
  const categories = await getCategories(user.id);
  return <SettingsView user={user} categories={categories} />;
}

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" description="Make Money Saver yours." />
      <Suspense fallback={<GridSkeleton />}>
        <Content />
      </Suspense>
    </>
  );
}
