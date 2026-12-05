"use client";

import {
  CalendarIcon,
  HistoryIcon,
  MinusIcon,
  MoreVerticalIcon,
  PencilIcon,
  PlusIcon,
  TargetIcon,
  Trash2Icon,
  TrophyIcon,
  XIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { EmptyState, MoneyInput, Segmented, currencySymbol } from "@/components/app/shared";
import { CategoryIcon } from "@/components/category-icon";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addGoalDeposit, deleteGoal, deleteGoalDeposit, saveGoal } from "@/lib/actions";
import type { CategoryIconName } from "@/lib/categories";
import { dateLabel, formatMoney, todayISO } from "@/lib/format";
import type { GoalDTO } from "@/lib/queries";
import { cn } from "@/lib/utils";

const GOAL_ICONS: CategoryIconName[] = [
  "piggy-bank",
  "plane",
  "house",
  "car",
  "graduation-cap",
  "smartphone",
  "gift",
  "heart-pulse",
  "baby",
  "gamepad",
  "music",
  "trending-up",
];

/** Circular progress ring that fills up with animation. */
export function ProgressRing({
  percent,
  size = 88,
  stroke = 9,
  done,
  children,
}: {
  percent: number;
  size?: number;
  stroke?: number;
  done?: boolean;
  children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(100, percent));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-muted" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          className={done ? "stroke-income" : "stroke-primary"}
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (p / 100) * c }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}

/** Small burst of coloured dots, shown when a goal is reached. */
function Celebration() {
  const colors = ["bg-primary", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl">
      {Array.from({ length: 18 }).map((_, i) => {
        const angle = (i / 18) * Math.PI * 2;
        return (
          <motion.span
            key={i}
            className={cn("absolute top-1/3 left-1/2 size-2 rounded-full", colors[i % colors.length])}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x: Math.cos(angle) * 140, y: Math.sin(angle) * 110, opacity: 0, scale: 0.4 }}
            transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
          />
        );
      })}
    </div>
  );
}

function monthsUntil(deadline: string) {
  const now = new Date();
  const end = new Date(`${deadline}T00:00:00`);
  return (end.getFullYear() - now.getFullYear()) * 12 + (end.getMonth() - now.getMonth());
}

export function GoalsView({ goals, currency }: { goals: GoalDTO[]; currency: string }) {
  const [goalDialog, setGoalDialog] = useState<{ open: boolean; goal: GoalDTO | null }>({ open: false, goal: null });
  const [moneyDialog, setMoneyDialog] = useState<{ goal: GoalDTO; kind: "deposit" | "withdraw" } | null>(null);
  const [historyGoal, setHistoryGoal] = useState<GoalDTO | null>(null);
  const fmt = (n: number) => formatMoney(n, currency);

  const totalSaved = goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = goals.reduce((s, g) => s + g.targetAmount, 0);

  // keep the history dialog in sync after a deposit is deleted
  const liveHistoryGoal = historyGoal ? goals.find((g) => g.id === historyGoal.id) ?? null : null;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        {goals.length > 0 && (
          <p className="text-muted-foreground">
            Saved <span className="font-semibold text-foreground">{fmt(totalSaved)}</span> of{" "}
            {fmt(totalTarget)} across {goals.length} goal{goals.length === 1 ? "" : "s"}
          </p>
        )}
        <Button className="ml-auto rounded-full px-4" onClick={() => setGoalDialog({ open: true, goal: null })}>
          <PlusIcon /> New goal
        </Button>
      </div>

      {goals.length === 0 ? (
        <EmptyState
          icon={TargetIcon}
          title="What are you saving for?"
          text="Create a goal like an emergency fund, a holiday or a new phone, and add money to it as you save."
        >
          <Button className="rounded-full px-5" onClick={() => setGoalDialog({ open: true, goal: null })}>
            <PlusIcon /> Create your first goal
          </Button>
        </EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence initial={false}>
            {goals.map((g, i) => {
              const pct = g.targetAmount > 0 ? (g.saved / g.targetAmount) * 100 : 0;
              const done = pct >= 100;
              const remaining = Math.max(0, g.targetAmount - g.saved);
              const months = g.deadline ? monthsUntil(g.deadline) : null;
              return (
                <motion.div
                  key={g.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.04 }}
                  className={cn(
                    "relative flex flex-col rounded-3xl border bg-card p-5",
                    done && "border-income/40",
                  )}
                >
                  {done && <Celebration />}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="flex size-9 items-center justify-center rounded-xl bg-secondary text-primary">
                        <CategoryIcon name={g.icon} className="size-5" />
                      </span>
                      <h3 className="truncate font-semibold">{g.name}</h3>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={<Button variant="ghost" size="icon-sm" className="rounded-full" aria-label="Goal options" />}
                      >
                        <MoreVerticalIcon />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setGoalDialog({ open: true, goal: g })}>
                          <PencilIcon /> Edit goal
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setHistoryGoal(g)}>
                          <HistoryIcon /> History
                        </DropdownMenuItem>
                        <DeleteGoalItem goal={g} />
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="mt-4 flex items-center gap-4">
                    <ProgressRing percent={pct} done={done}>
                      {done ? (
                        <TrophyIcon className="size-7 text-income" />
                      ) : (
                        <span className="text-lg font-bold">{Math.floor(pct)}%</span>
                      )}
                    </ProgressRing>
                    <div className="min-w-0">
                      <p className="truncate text-2xl font-bold tracking-tight">{fmt(g.saved)}</p>
                      <p className="text-sm text-muted-foreground">of {fmt(g.targetAmount)}</p>
                      {done ? (
                        <p className="mt-1 text-sm font-medium text-income">Goal reached!</p>
                      ) : (
                        <p className="mt-1 text-xs text-muted-foreground">{fmt(remaining)} to go</p>
                      )}
                    </div>
                  </div>

                  {g.deadline && !done && (
                    <p className="mt-4 flex items-center gap-1.5 rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground">
                      <CalendarIcon className="size-3.5" />
                      {months !== null && months > 0
                        ? `Save ${fmt(remaining / months)}/month to reach it by ${dateLabel(g.deadline)}`
                        : `Target date: ${dateLabel(g.deadline)}`}
                    </p>
                  )}

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <Button className="rounded-full" onClick={() => setMoneyDialog({ goal: g, kind: "deposit" })}>
                      <PlusIcon /> Add
                    </Button>
                    <Button
                      variant="outline"
                      className="rounded-full"
                      onClick={() => setMoneyDialog({ goal: g, kind: "withdraw" })}
                      disabled={g.saved <= 0}
                    >
                      <MinusIcon /> Take out
                    </Button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <Dialog open={goalDialog.open} onOpenChange={(o) => setGoalDialog((s) => ({ ...s, open: o }))}>
        <DialogContent className="rounded-3xl p-6 sm:max-w-md">
          {goalDialog.open && (
            <GoalForm
              key={goalDialog.goal?.id ?? "new"}
              goal={goalDialog.goal}
              currency={currency}
              onDone={() => setGoalDialog({ open: false, goal: null })}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={moneyDialog !== null} onOpenChange={(o) => !o && setMoneyDialog(null)}>
        <DialogContent className="rounded-3xl p-6 sm:max-w-sm">
          {moneyDialog && (
            <MoneyForm
              key={moneyDialog.goal.id}
              goal={moneyDialog.goal}
              initialKind={moneyDialog.kind}
              currency={currency}
              onDone={() => setMoneyDialog(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={liveHistoryGoal !== null} onOpenChange={(o) => !o && setHistoryGoal(null)}>
        <DialogContent className="rounded-3xl p-6 sm:max-w-md">
          {liveHistoryGoal && <History goal={liveHistoryGoal} currency={currency} />}
        </DialogContent>
      </Dialog>
    </>
  );
}

function DeleteGoalItem({ goal }: { goal: GoalDTO }) {
  const [confirm, setConfirm] = useState(false);
  const [, startTransition] = useTransition();
  return (
    <DropdownMenuItem
      variant="destructive"
      closeOnClick={confirm}
      onClick={() => {
        if (!confirm) return setConfirm(true);
        startTransition(async () => {
          const res = await deleteGoal(goal.id);
          if (res.ok) toast.success(`"${goal.name}" deleted`);
          else toast.error(res.error);
        });
      }}
    >
      <Trash2Icon /> {confirm ? "Click again to delete" : "Delete goal"}
    </DropdownMenuItem>
  );
}

function GoalForm({ goal, currency, onDone }: { goal: GoalDTO | null; currency: string; onDone: () => void }) {
  const [name, setName] = useState(goal?.name ?? "");
  const [target, setTarget] = useState(goal ? String(goal.targetAmount) : "");
  const [deadline, setDeadline] = useState(goal?.deadline ?? "");
  const [icon, setIcon] = useState<CategoryIconName>((goal?.icon as CategoryIconName) ?? "piggy-bank");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Give your goal a name");
    if (!target || Number(target) <= 0) return setError("Enter a target amount more than 0");
    startTransition(async () => {
      const res = await saveGoal({ id: goal?.id, name, targetAmount: target, deadline: deadline || null, icon });
      if (!res.ok) return setError(res.error);
      toast.success(goal ? "Goal updated" : "Goal created");
      onDone();
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle className="text-xl">{goal ? "Edit goal" : "New savings goal"}</DialogTitle>
        <DialogDescription>Give it a name, an amount and (optionally) a date.</DialogDescription>
      </DialogHeader>
      <div className="flex flex-col gap-2">
        <Label htmlFor="goal-name">Name</Label>
        <Input
          id="goal-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Emergency fund"
          maxLength={60}
          className="h-10 rounded-xl"
          autoFocus
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Icon</Label>
        <div className="grid grid-cols-6 gap-2">
          {GOAL_ICONS.map((name) => {
            const active = icon === name;
            return (
              <button
                key={name}
                type="button"
                onClick={() => setIcon(name)}
                aria-label={name}
                aria-pressed={active}
                className={cn(
                  "flex aspect-square items-center justify-center rounded-xl border transition-all",
                  active ? "border-primary bg-primary text-primary-foreground scale-105" : "hover:bg-muted",
                )}
              >
                <CategoryIcon name={name} className="size-5" />
              </button>
            );
          })}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="goal-target">Target</Label>
          <MoneyInput id="goal-target" value={target} onChange={setTarget} currencySymbol={currencySymbol(currency)} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="goal-deadline">By (optional)</Label>
          <Input
            id="goal-deadline"
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="h-10 rounded-xl"
          />
        </div>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <DialogFooter className="-mx-6 -mb-6 rounded-b-3xl">
        <Button type="submit" className="h-10 rounded-full px-6" disabled={pending}>
          {pending ? "Saving..." : goal ? "Save changes" : "Create goal"}
        </Button>
      </DialogFooter>
    </form>
  );
}

function MoneyForm({
  goal,
  initialKind,
  currency,
  onDone,
}: {
  goal: GoalDTO;
  initialKind: "deposit" | "withdraw";
  currency: string;
  onDone: () => void;
}) {
  const [kind, setKind] = useState(initialKind);
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(todayISO());
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const remaining = Math.max(0, goal.targetAmount - goal.saved);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return setError("Enter an amount more than 0");
    startTransition(async () => {
      const res = await addGoalDeposit({ goalId: goal.id, amount, kind, date });
      if (!res.ok) return setError(res.error);
      const reached = kind === "deposit" && goal.saved + Number(amount) >= goal.targetAmount && goal.saved < goal.targetAmount;
      toast.success(reached ? `You reached "${goal.name}"! 🎉` : kind === "deposit" ? "Money added" : "Money taken out");
      onDone();
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle className="text-xl">{goal.name}</DialogTitle>
        <DialogDescription>
          {formatMoney(goal.saved, currency)} saved · {formatMoney(remaining, currency)} to go
        </DialogDescription>
      </DialogHeader>
      <Segmented
        value={kind}
        onChange={setKind}
        options={[
          { value: "deposit", label: "Add money" },
          { value: "withdraw", label: "Take out", activeClass: "bg-expense" },
        ]}
      />
      <div className="flex flex-col gap-2">
        <Label htmlFor="deposit-amount">Amount</Label>
        <MoneyInput
          id="deposit-amount"
          value={amount}
          onChange={setAmount}
          currencySymbol={currencySymbol(currency)}
          autoFocus
          large
        />
        {kind === "deposit" && remaining > 0 && (
          <div className="flex flex-wrap gap-2">
            {[10, 50, 100].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setAmount(String(v))}
                className="rounded-full border px-3 py-1 text-xs transition-colors hover:bg-muted"
              >
                {formatMoney(v, currency)}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setAmount(String(Math.round(remaining * 100) / 100))}
              className="rounded-full border border-primary px-3 py-1 text-xs text-primary transition-colors hover:bg-primary/10"
            >
              Finish it ({formatMoney(remaining, currency)})
            </button>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="deposit-date">Date</Label>
        <Input
          id="deposit-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="h-10 rounded-xl"
          required
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <DialogFooter className="-mx-6 -mb-6 rounded-b-3xl">
        <Button type="submit" className="h-10 rounded-full px-6" disabled={pending}>
          {pending ? "Saving..." : kind === "deposit" ? "Add money" : "Take out"}
        </Button>
      </DialogFooter>
    </form>
  );
}

function History({ goal, currency }: { goal: GoalDTO; currency: string }) {
  const [, startTransition] = useTransition();
  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-xl">{goal.name}: history</DialogTitle>
        <DialogDescription>Every time you added or took out money.</DialogDescription>
      </DialogHeader>
      {goal.deposits.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">Nothing here yet.</p>
      ) : (
        <ul className="max-h-80 divide-y overflow-y-auto rounded-2xl border">
          <AnimatePresence initial={false}>
            {goal.deposits.map((d) => (
              <motion.li
                key={d.id}
                layout
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center justify-between gap-3 px-4 py-2.5"
              >
                <div>
                  <p className={cn("font-semibold", d.amount >= 0 ? "text-income" : "text-expense")}>
                    {d.amount >= 0 ? "+" : "-"}
                    {formatMoney(Math.abs(d.amount), currency)}
                  </p>
                  <p className="text-xs text-muted-foreground">{dateLabel(d.date)}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="rounded-full"
                  aria-label="Delete entry"
                  onClick={() =>
                    startTransition(async () => {
                      const res = await deleteGoalDeposit(d.id);
                      if (!res.ok) toast.error(res.error);
                    })
                  }
                >
                  <XIcon />
                </Button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </>
  );
}
