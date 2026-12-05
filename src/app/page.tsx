import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const features = [
  {
    title: "Track spending",
    description: "Log every expense and see exactly where your money goes.",
  },
  {
    title: "Set budgets",
    description: "Give each category a monthly limit and get warned before you overspend.",
  },
  {
    title: "Reach goals",
    description: "Save toward an emergency fund, a trip or anything else, step by step.",
  },
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-12 px-6 py-20">
      <section className="flex flex-col items-center gap-5 text-center">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Money Saver
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground">
          A simple, free way to track your spending, stick to a budget and
          grow your savings.
        </p>
        <div className="flex gap-3">
          <Link href="/signup" className={buttonVariants({ size: "lg" })}>
            Get started free
          </Link>
          <Link
            href="/login"
            className={buttonVariants({ size: "lg", variant: "outline" })}
          >
            Log in
          </Link>
        </div>
      </section>

      <section className="grid w-full gap-4 sm:grid-cols-3">
        {features.map((f) => (
          <Card key={f.title}>
            <CardHeader>
              <CardTitle>{f.title}</CardTitle>
              <CardDescription>{f.description}</CardDescription>
            </CardHeader>
            <CardContent />
          </Card>
        ))}
      </section>
    </main>
  );
}
