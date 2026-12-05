import { ArrowLeftIcon, ShieldCheckIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { requireOwner } from "@/lib/owner";

async function OwnerButton() {
  const owner = await requireOwner();
  return <UserMenu name={owner.name} email={owner.email} image={owner.image} isOwner inOwnerArea />;
}

// The owner area has its own header and no user tab bar — it is a separate panel.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-lg">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Logo href="/admin" />
            <span className="flex items-center gap-1 rounded-full bg-foreground px-2.5 py-1 text-xs font-semibold text-background">
              <ShieldCheckIcon className="size-3.5" /> Owner
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard"
              className="hidden items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors hover:bg-muted sm:flex"
            >
              <ArrowLeftIcon className="size-4" /> Back to my money
            </Link>
            <ThemeToggle />
            <Suspense fallback={<div className="size-9 animate-pulse rounded-full bg-muted" />}>
              <OwnerButton />
            </Suspense>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-16 sm:px-6 md:pt-10">{children}</main>
    </div>
  );
}
