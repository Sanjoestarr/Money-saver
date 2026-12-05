"use client";

import {
  BusIcon,
  CoffeeIcon,
  PlaneIcon,
  ShieldCheckIcon,
  WalletIcon,
} from "lucide-react";
import { motion } from "motion/react";
import { AnimatedBar, AnimatedNumber } from "@/components/motion";

const fmt = (n: number) =>
  `RM ${n.toLocaleString("en", { maximumFractionDigits: 0 })}`;

/** A floating "app preview" card for the landing page (sample numbers). */
export function HeroPreview() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      <motion.div
        initial={{ opacity: 0, y: 40, rotate: -2 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-3xl border bg-card/90 p-5 shadow-2xl shadow-primary/10 backdrop-blur"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">Saved this month</p>
            <AnimatedNumber
              value={1355}
              format={fmt}
              className="text-3xl font-bold tracking-tight text-income"
            />
          </div>
          <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">
            +12% vs last month
          </span>
        </div>

        <div className="mt-5 space-y-3">
          {[
            { label: "Emergency fund", icon: ShieldCheckIcon, pct: 60, color: "bg-primary" },
            { label: "Japan trip", icon: PlaneIcon, pct: 35, color: "bg-chart-3" },
          ].map((g, i) => (
            <div key={g.label}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="flex items-center gap-1.5">
                  <g.icon className="size-4 text-primary" /> {g.label}
                </span>
                <span className="text-muted-foreground">{g.pct}%</span>
              </div>
              <AnimatedBar percent={g.pct} className={g.color} delay={0.6 + i * 0.15} />
            </div>
          ))}
        </div>

        <div className="mt-5 space-y-2">
          {[
            { label: "Coffee", cat: "Food", icon: CoffeeIcon, amt: "-RM 9" },
            { label: "Bus card", cat: "Transport", icon: BusIcon, amt: "-RM 20" },
            { label: "Salary", cat: "Income", icon: WalletIcon, amt: "+RM 3,200", income: true },
          ].map((t, i) => (
            <motion.div
              key={t.label}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.9 + i * 0.12 }}
              className="flex items-center gap-3 rounded-xl bg-muted/60 px-3 py-2"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-background">
                <t.icon className="size-4 text-primary" />
              </span>
              <div className="flex-1">
                <p className="text-sm font-medium">{t.label}</p>
                <p className="text-xs text-muted-foreground">{t.cat}</p>
              </div>
              <span
                className={`text-sm font-semibold ${t.income ? "text-income" : ""}`}
              >
                {t.amt}
              </span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* small floating badge */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
        transition={{
          opacity: { delay: 1.2 },
          scale: { delay: 1.2 },
          y: { delay: 1.6, duration: 4, repeat: Infinity, ease: "easeInOut" },
        }}
        className="absolute -top-4 -right-2 rounded-2xl border bg-card px-3 py-2 text-xs font-medium shadow-lg sm:-right-8"
      >
        Food budget: 80% used
      </motion.div>
    </div>
  );
}
