import { ArrowRightIcon, CheckIcon } from "lucide-react";
import Link from "next/link";
import { BackgroundBlobs } from "@/components/landing/background-blobs";
import { Features } from "@/components/landing/features";
import { HeroPreview } from "@/components/landing/hero-preview";
import { Logo } from "@/components/logo";
import { FadeIn } from "@/components/motion";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const steps = [
  { title: "Create a free account", text: "Sign up with email or Google in under a minute." },
  { title: "Log your money", text: "Add what you earn and spend. It takes about 10 seconds." },
  { title: "Watch your savings grow", text: "Stick to budgets, hit your goals, repeat." },
];

export default function Home() {
  return (
    <div className="relative isolate flex flex-1 flex-col overflow-hidden">
      <BackgroundBlobs />

      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Logo />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/login" className={cn(buttonVariants({ variant: "ghost" }), "hidden sm:inline-flex")}>
            Log in
          </Link>
          <Link href="/signup" className={cn(buttonVariants(), "rounded-full px-4")}>
            Sign up
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6">
        {/* Hero */}
        <section className="grid items-center gap-12 py-12 md:py-20 lg:grid-cols-2">
          <div className="flex flex-col items-center gap-6 text-center lg:items-start lg:text-left">
            <FadeIn>
              <span className="inline-flex items-center gap-2 rounded-full border bg-card/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
                <span className="size-2 animate-pulse rounded-full bg-primary" />
                100% free to use
              </span>
            </FadeIn>
            <FadeIn delay={0.08}>
              <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                Spend smarter.{" "}
                <span className="bg-gradient-to-r from-primary to-chart-3 bg-clip-text text-transparent">
                  Save more.
                </span>
              </h1>
            </FadeIn>
            <FadeIn delay={0.16}>
              <p className="max-w-lg text-lg text-pretty text-muted-foreground">
                Money Saver helps you track every ringgit, stick to your budget
                and reach your savings goals, without the stress.
              </p>
            </FadeIn>
            <FadeIn delay={0.24} className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/signup"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "group h-12 rounded-full px-6 text-base shadow-lg shadow-primary/25",
                )}
              >
                Get started free
                <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ size: "lg", variant: "outline" }),
                  "h-12 rounded-full px-6 text-base",
                )}
              >
                I have an account
              </Link>
            </FadeIn>
          </div>
          <HeroPreview />
        </section>

        {/* Features */}
        <section className="py-12 md:py-20">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Everything you need to save
            </h2>
            <p className="mt-3 text-muted-foreground">
              Simple tools that make good money habits easy.
            </p>
          </div>
          <Features />
        </section>

        {/* How it works */}
        <section className="py-12 md:py-20">
          <div className="rounded-3xl border bg-card/70 p-8 backdrop-blur md:p-12">
            <h2 className="text-center text-3xl font-bold tracking-tight">
              How it works
            </h2>
            <ol className="mt-10 grid gap-8 md:grid-cols-3">
              {steps.map((s, i) => (
                <li key={s.title} className="flex flex-col items-center text-center">
                  <span className="flex size-12 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground shadow-lg shadow-primary/25">
                    {i + 1}
                  </span>
                  <h3 className="mt-4 font-semibold">{s.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
                </li>
              ))}
            </ol>
            <div className="mt-10 flex flex-col items-center gap-3">
              <Link
                href="/signup"
                className={cn(buttonVariants({ size: "lg" }), "h-12 rounded-full px-8 text-base")}
              >
                Start saving today
              </Link>
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <CheckIcon className="size-3.5 text-primary" /> No credit card. No bank login.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        Money Saver · Made to help you save.
      </footer>
    </div>
  );
}
