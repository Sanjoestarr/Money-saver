"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { motion } from "motion/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useId, useTransition } from "react";
import { CategoryBadge } from "@/components/category-icon";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { currentMonth, monthLabel, shiftMonth } from "@/lib/format";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between md:mb-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-muted-foreground">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

/** ‹ December 2026 › — changes the ?month= in the URL. */
export function MonthSwitcher({ month }: { month: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const isCurrent = month === currentMonth();

  function go(target: string) {
    const params = new URLSearchParams(searchParams);
    if (target === currentMonth()) params.delete("month");
    else params.set("month", target);
    const qs = params.toString();
    startTransition(() => router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  }

  return (
    <div
      className={cn(
        "flex items-center gap-1 rounded-full border bg-card p-1 transition-opacity",
        pending && "opacity-60",
      )}
    >
      <Button
        variant="ghost"
        size="icon-sm"
        className="rounded-full"
        aria-label="Previous month"
        onClick={() => go(shiftMonth(month, -1))}
      >
        <ChevronLeftIcon />
      </Button>
      <motion.span
        key={month}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="min-w-32 text-center text-sm font-medium"
      >
        {monthLabel(month)}
      </motion.span>
      <Button
        variant="ghost"
        size="icon-sm"
        className="rounded-full"
        aria-label="Next month"
        onClick={() => go(shiftMonth(month, 1))}
      >
        <ChevronRightIcon />
      </Button>
      {!isCurrent && (
        <Button
          variant="secondary"
          size="sm"
          className="rounded-full"
          onClick={() => go(currentMonth())}
        >
          Today
        </Button>
      )}
    </div>
  );
}

/** Two or three options with a highlight that slides between them. */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  className,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; activeClass?: string }[];
  className?: string;
}) {
  const layoutId = useId();
  return (
    <div className={cn("grid auto-cols-fr grid-flow-col rounded-full bg-muted p-1", className)}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={cn(
              "relative rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
              active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className={cn("absolute inset-0 rounded-full bg-primary", o.activeClass)}
                transition={{ type: "spring", stiffness: 450, damping: 35 }}
              />
            )}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function MoneyInput({
  id,
  value,
  onChange,
  currencySymbol,
  autoFocus,
  large,
}: {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  currencySymbol: string;
  autoFocus?: boolean;
  large?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center rounded-xl border border-input bg-transparent px-3 transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30",
        large ? "h-14" : "h-10",
      )}
    >
      <span className={cn("mr-2 text-muted-foreground", large && "text-lg")}>{currencySymbol}</span>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        step="0.01"
        min="0"
        placeholder="0.00"
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "w-full bg-transparent outline-none placeholder:text-muted-foreground/60 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
          large ? "text-2xl font-semibold" : "text-sm",
        )}
      />
    </div>
  );
}

export type CategoryOption = {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
};

export function CategorySelect({
  id,
  categories,
  value,
  onChange,
  placeholder = "Pick a category",
}: {
  id?: string;
  categories: CategoryOption[];
  value: string;
  onChange: (id: string) => void;
  placeholder?: string;
}) {
  const items = Object.fromEntries(categories.map((c) => [c.id, c.name]));
  return (
    <Select
      items={items}
      value={value || null}
      onValueChange={(v) => onChange(String(v ?? ""))}
    >
      <SelectTrigger id={id} className="h-10 w-full rounded-xl">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent className="max-h-72">
        {categories.map((c) => (
          <SelectItem key={c.id} value={c.id}>
            <CategoryBadge icon={c.icon} color={c.color} size="sm" />
            {c.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function currencySymbol(currency: string) {
  const parts = new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
  }).formatToParts(0);
  return parts.find((p) => p.type === "currency")?.value ?? currency;
}

/** Friendly empty state with an icon, text and an optional button. */
export function EmptyState({
  icon: Icon,
  title,
  text,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  text: string;
  children?: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center rounded-3xl border border-dashed bg-card/50 px-6 py-14 text-center"
    >
      <motion.span
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary"
      >
        <Icon className="size-7" />
      </motion.span>
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{text}</p>
      {children && <div className="mt-5">{children}</div>}
    </motion.div>
  );
}
