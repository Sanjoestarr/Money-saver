"use client";

import {
  ActivityIcon,
  ArrowLeftRightIcon,
  SearchIcon,
  ShieldCheckIcon,
  TargetIcon,
  Trash2Icon,
  UserPlusIcon,
  UsersIcon,
  WalletIcon,
} from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { AnimatedNumber, Stagger, StaggerItem } from "@/components/motion";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Input } from "@/components/ui/input";
import { deleteUserAsOwner } from "@/lib/admin-actions";
import type { AdminOverview, AdminUserRow } from "@/lib/admin-queries";
import { cn } from "@/lib/utils";

function Card({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("rounded-3xl border bg-card p-5 sm:p-6", className)} {...props} />;
}

const whole = (n: number) => Math.round(n).toLocaleString("en");

function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" });
}

function timeAgo(iso: string | null) {
  if (!iso) return "Never";
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 60) return "Just now";
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return shortDate(iso);
}

function Stat({
  icon: Icon,
  label,
  value,
  hint,
  highlight,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  hint?: string;
  highlight?: boolean;
}) {
  return (
    <Card className={cn("relative overflow-hidden", highlight && "bg-primary text-primary-foreground")}>
      {highlight && <Icon className="absolute -right-4 -bottom-4 size-28 opacity-15" />}
      <p className={cn("flex items-center gap-1.5 text-sm", highlight ? "opacity-90" : "text-muted-foreground")}>
        {!highlight && (
          <span className="flex size-6 items-center justify-center rounded-full bg-secondary text-primary">
            <Icon className="size-3.5" />
          </span>
        )}
        {label}
      </p>
      <AnimatedNumber value={value} format={whole} className="mt-1 block text-3xl font-bold tracking-tight" />
      {hint && <p className={cn("mt-2 text-sm", highlight ? "opacity-90" : "text-muted-foreground")}>{hint}</p>}
    </Card>
  );
}

export function AdminView({ data, ownerId }: { data: AdminOverview; ownerId: string }) {
  const { totals } = data;
  const [query, setQuery] = useState("");
  // Kept after closing so the dialog text doesn't blank out while it fades away.
  const [toDelete, setToDelete] = useState<AdminUserRow | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const signupsLast30 = data.signups.reduce((s, d) => s + d.count, 0);
  const chartData = data.signups.map((d) => ({
    ...d,
    label: new Date(`${d.day}T00:00:00Z`).toLocaleDateString("en", { day: "numeric", month: "short", timeZone: "UTC" }),
  }));
  const chartConfig = { count: { label: "Sign-ups", color: "var(--primary)" } } satisfies ChartConfig;

  const users = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data.users;
    return data.users.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
  }, [data.users, query]);

  function confirmDelete() {
    if (!toDelete) return;
    const target = toDelete;
    startTransition(async () => {
      const res = await deleteUserAsOwner(target.id);
      if (res.ok) {
        toast.success(`Deleted ${target.email}`);
        setConfirmOpen(false);
      } else {
        toast.error(res.error);
      }
    });
  }

  return (
    <>
      <div className="mb-6 md:mb-8">
        <p className="text-sm text-muted-foreground">Only you can see this page</p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Owner dashboard</h1>
      </div>

      <Stagger className="grid gap-4" step={0.07}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StaggerItem>
            <Stat icon={UsersIcon} label="Total users" value={totals.users} hint={`${totals.newThisMonth} joined this month`} highlight />
          </StaggerItem>
          <StaggerItem>
            <Stat icon={UserPlusIcon} label="New this week" value={totals.newThisWeek} hint="Last 7 days" />
          </StaggerItem>
          <StaggerItem>
            <Stat
              icon={ActivityIcon}
              label="Active this week"
              value={totals.activeThisWeek}
              hint={totals.users > 0 ? `${Math.round((totals.activeThisWeek / totals.users) * 100)}% of users` : undefined}
            />
          </StaggerItem>
          <StaggerItem>
            <Stat icon={ArrowLeftRightIcon} label="Transactions logged" value={totals.transactions} hint="By all users" />
          </StaggerItem>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <StaggerItem className="lg:col-span-2">
            <Card className="h-full">
              <div className="mb-4 flex items-baseline justify-between">
                <h2 className="font-semibold">Sign-ups, last 30 days</h2>
                <span className="text-sm text-muted-foreground">{signupsLast30} total</span>
              </div>
              <ChartContainer config={chartConfig} className="aspect-auto h-60 w-full">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="signupFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-count)" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="var(--color-count)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={28} />
                  <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                  <Area
                    dataKey="count"
                    type="monotone"
                    stroke="var(--color-count)"
                    strokeWidth={2}
                    fill="url(#signupFill)"
                    animationDuration={900}
                  />
                </AreaChart>
              </ChartContainer>
            </Card>
          </StaggerItem>
          <StaggerItem>
            <Card className="flex h-full flex-col gap-3">
              <h2 className="font-semibold">What people use</h2>
              {[
                { icon: ArrowLeftRightIcon, label: "Transactions", value: totals.transactions },
                { icon: WalletIcon, label: "Budgets", value: totals.budgets },
                { icon: TargetIcon, label: "Savings goals", value: totals.goals },
              ].map((row) => (
                <div key={row.label} className="flex items-center gap-3 rounded-2xl bg-muted/50 px-4 py-3">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-secondary text-primary">
                    <row.icon className="size-4" />
                  </span>
                  <span className="flex-1 text-sm">{row.label}</span>
                  <span className="font-semibold tabular-nums">{whole(row.value)}</span>
                </div>
              ))}
              <p className="mt-auto text-xs text-muted-foreground">
                Counts only. Users&apos; amounts and notes stay private.
              </p>
            </Card>
          </StaggerItem>
        </div>

        <StaggerItem>
          <Card className="px-0 sm:px-0">
            <div className="mb-4 flex flex-col gap-3 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <h2 className="font-semibold">
                Users <span className="font-normal text-muted-foreground">({data.users.length})</span>
              </h2>
              <div className="relative sm:w-72">
                <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search name or email"
                  className="h-9 rounded-full pl-9"
                  aria-label="Search users"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="border-y bg-muted/40 text-left text-xs text-muted-foreground">
                    <th className="px-5 py-2.5 font-medium sm:px-6">User</th>
                    <th className="px-3 py-2.5 font-medium">Joined</th>
                    <th className="px-3 py-2.5 font-medium">Last active</th>
                    <th className="px-3 py-2.5 font-medium">Login</th>
                    <th className="px-3 py-2.5 text-right font-medium">Transactions</th>
                    <th className="px-3 py-2.5 text-right font-medium">Budgets</th>
                    <th className="px-3 py-2.5 text-right font-medium">Goals</th>
                    <th className="px-5 py-2.5 sm:px-6">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    const protectedRow = u.isOwner || u.id === ownerId;
                    return (
                      <tr key={u.id} className="border-b last:border-b-0 hover:bg-muted/30">
                        <td className="max-w-64 px-5 py-3 sm:px-6">
                          <div className="flex items-center gap-1.5 truncate font-medium">
                            <span className="truncate">{u.name || "—"}</span>
                            {u.isOwner && (
                              <ShieldCheckIcon className="size-3.5 shrink-0 text-primary" aria-label="Owner" />
                            )}
                          </div>
                          <div className="truncate text-xs text-muted-foreground">{u.email}</div>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">{shortDate(u.joined)}</td>
                        <td className="px-3 py-3 whitespace-nowrap text-muted-foreground">{timeAgo(u.lastActive)}</td>
                        <td className="px-3 py-3 whitespace-nowrap">{u.loginMethods.join(", ") || "—"}</td>
                        <td className="px-3 py-3 text-right tabular-nums">{u.transactions}</td>
                        <td className="px-3 py-3 text-right tabular-nums">{u.budgets}</td>
                        <td className="px-3 py-3 text-right tabular-nums">{u.goals}</td>
                        <td className="px-5 py-3 text-right sm:px-6">
                          {!protectedRow && (
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Delete ${u.email}`}
                              className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => {
                                setToDelete(u);
                                setConfirmOpen(true);
                              }}
                            >
                              <Trash2Icon />
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {users.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-6 py-10 text-center text-muted-foreground">
                        {query ? "No users match that search." : "No users yet."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </StaggerItem>
      </Stagger>

      <AlertDialog open={confirmOpen} onOpenChange={(open) => !pending && setConfirmOpen(open)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this user?</AlertDialogTitle>
            <AlertDialogDescription>
              <span className="font-medium text-foreground">{toDelete?.email}</span> and everything they saved
              (transactions, budgets, goals) will be removed for good. This can&apos;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
            <Button variant="destructive" onClick={confirmDelete} disabled={pending}>
              {pending ? "Deleting…" : "Delete user"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
