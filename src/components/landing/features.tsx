"use client";

import {
  ChartPieIcon,
  MoonStarIcon,
  ReceiptIcon,
  ShieldCheckIcon,
  TargetIcon,
  WalletIcon,
} from "lucide-react";
import { motion } from "motion/react";

const features = [
  {
    icon: ReceiptIcon,
    title: "Track spending",
    text: "Log any expense or income in seconds and see exactly where your money goes.",
  },
  {
    icon: WalletIcon,
    title: "Smart budgets",
    text: "Set a monthly limit for each category and get a heads-up before you overspend.",
  },
  {
    icon: TargetIcon,
    title: "Savings goals",
    text: "Save for a trip, a gadget or an emergency fund and watch the progress fill up.",
  },
  {
    icon: ChartPieIcon,
    title: "Clear charts",
    text: "Your month at a glance: income, spending and savings in simple visuals.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Private by design",
    text: "No bank passwords needed. Only you can see your data.",
  },
  {
    icon: MoonStarIcon,
    title: "Light or dark",
    text: "Works beautifully on your phone and computer, day or night.",
  },
];

export function Features() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {features.map((f, i) => (
        <motion.div
          key={f.title}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
          whileHover={{ y: -4 }}
          className="group rounded-2xl border bg-card p-6 transition-shadow hover:shadow-xl hover:shadow-primary/5"
        >
          <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
            <f.icon className="size-5" />
          </span>
          <h3 className="mt-4 font-semibold">{f.title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {f.text}
          </p>
        </motion.div>
      ))}
    </div>
  );
}
