import { Suspense } from "react";
import { DesktopNav, MobileNav } from "@/components/app-nav";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { isOwnerEmail } from "@/lib/owner";
import { requireUser } from "@/lib/session";

async function AccountButton() {
  const user = await requireUser();
  return (
    <UserMenu name={user.name} email={user.email} image={user.image} isOwner={isOwnerEmail(user.email)} />
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-lg">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-8">
            <Logo href="/dashboard" />
            <DesktopNav />
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Suspense
              fallback={<div className="size-9 animate-pulse rounded-full bg-muted" />}
            >
              <AccountButton />
            </Suspense>
          </div>
        </div>
      </header>
      {/* pb-24 leaves room for the mobile tab bar */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 sm:px-6 md:pt-10 md:pb-16">
        {children}
      </main>
      <MobileNav />
    </div>
  );
}
