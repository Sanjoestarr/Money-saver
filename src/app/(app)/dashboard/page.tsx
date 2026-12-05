import type { Metadata } from "next";
import { Suspense } from "react";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Dashboard · Money Saver" };

async function Greeting() {
  const user = await requireUser();
  const firstName = user.name?.split(" ")[0] || "there";
  return (
    <h1 className="text-2xl font-semibold tracking-tight">
      Hi {firstName} 👋
    </h1>
  );
}

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={<div className="h-8 w-40 rounded bg-muted" />}>
        <Greeting />
      </Suspense>
      <Card>
        <CardHeader>
          <CardTitle>Your dashboard is coming soon</CardTitle>
          <CardDescription>
            You&apos;re logged in. Transactions, budgets, savings goals and
            charts will appear here in the next phases.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
