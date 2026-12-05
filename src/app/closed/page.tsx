import { MoonIcon } from "lucide-react";
import type { Metadata } from "next";
import { BackgroundBlobs } from "@/components/landing/background-blobs";
import { Logo } from "@/components/logo";

export const metadata: Metadata = {
  title: "Closed for now · Money Saver",
  robots: { index: false, follow: false },
};

// Shown on every address while the SITE_CLOSED switch is on (see src/proxy.ts).
export default function ClosedPage() {
  return (
    <div className="relative isolate flex flex-1 flex-col overflow-hidden">
      <BackgroundBlobs />
      <header className="mx-auto flex w-full max-w-6xl items-center px-4 py-5 sm:px-6">
        <Logo />
      </header>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-6 pb-24 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-secondary text-primary">
          <MoonIcon className="size-8" />
        </span>
        <h1 className="mt-6 text-3xl font-bold tracking-tight">Money Saver is closed for now</h1>
        <p className="mt-3 text-muted-foreground">
          The site is taking a break. Your account and everything you saved are kept safe, and will be here
          when it opens again.
        </p>
      </main>
    </div>
  );
}
