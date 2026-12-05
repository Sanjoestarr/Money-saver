"use client";

import { CheckIcon, LogOutIcon, MonitorIcon, MoonIcon, PlusIcon, SunIcon, Trash2Icon } from "lucide-react";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useState, useSyncExternalStore, useTransition } from "react";
import { toast } from "sonner";
import { CurrencyPicker } from "@/components/app/currency-picker";
import { Segmented } from "@/components/app/shared";
import { CategoryBadge, CategoryIcon } from "@/components/category-icon";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { deleteCategory, saveCategory, updateProfile } from "@/lib/actions";
import { signOut } from "@/lib/auth-client";
import { CATEGORY_COLORS, CATEGORY_ICONS, type CategoryIconName } from "@/lib/categories";
import type { CategoryDTO } from "@/lib/queries";
import { cn } from "@/lib/utils";

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border bg-card p-5 sm:p-6"
    >
      <h2 className="font-semibold">{title}</h2>
      <p className="mb-5 text-sm text-muted-foreground">{description}</p>
      {children}
    </motion.section>
  );
}

export function SettingsView({
  user,
  categories,
}: {
  user: { name: string; email: string; currency: string };
  categories: CategoryDTO[];
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="flex flex-col gap-4">
        <ProfileSection user={user} />
        <AppearanceSection />
        <AccountSection email={user.email} />
      </div>
      <CategoriesSection categories={categories} />
    </div>
  );
}

function ProfileSection({ user }: { user: { name: string; currency: string } }) {
  const [name, setName] = useState(user.name);
  const [currency, setCurrency] = useState(user.currency);
  const [pending, startTransition] = useTransition();
  const changed = name !== user.name || currency !== user.currency;

  function save(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await updateProfile({ name, currency });
      if (res.ok) toast.success("Profile saved");
      else toast.error(res.error);
    });
  }

  return (
    <Section title="Profile" description="Your name and the currency used across the app.">
      <form onSubmit={save} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="profile-name">Name</Label>
          <Input id="profile-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className="h-10 rounded-xl" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="profile-currency">Currency</Label>
          <CurrencyPicker id="profile-currency" value={currency} onChange={setCurrency} />
          <p className="text-xs text-muted-foreground">
            This only changes the symbol shown. Amounts are not converted.
          </p>
        </div>
        <Button type="submit" disabled={!changed || pending} className="self-start rounded-full px-5">
          {pending ? "Saving..." : "Save"}
        </Button>
      </form>
    </Section>
  );
}

const subscribe = () => () => {};

function AppearanceSection() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const options = [
    { value: "light", label: "Light", icon: SunIcon, preview: "bg-[#f7faf9]" },
    { value: "dark", label: "Dark", icon: MoonIcon, preview: "bg-[#141c1d]" },
    { value: "system", label: "System", icon: MonitorIcon, preview: "bg-gradient-to-r from-[#f7faf9] from-50% to-[#141c1d] to-50%" },
  ];

  function choose(value: string) {
    const root = document.documentElement;
    root.classList.add("theme-transition");
    setTheme(value);
    window.setTimeout(() => root.classList.remove("theme-transition"), 350);
  }

  return (
    <Section title="Appearance" description="Choose how Money Saver looks on this device.">
      <div className="grid grid-cols-3 gap-3">
        {options.map((o) => {
          const active = mounted && theme === o.value;
          return (
            <button
              key={o.value}
              type="button"
              onClick={() => choose(o.value)}
              aria-pressed={active}
              className={cn(
                "relative flex flex-col gap-2 rounded-2xl border-2 p-2 text-left transition-all hover:-translate-y-0.5",
                active ? "border-primary" : "border-transparent bg-muted/50",
              )}
            >
              <span className={cn("h-14 rounded-xl border", o.preview)} />
              <span className="flex items-center gap-1.5 px-1 text-sm font-medium">
                <o.icon className="size-4" /> {o.label}
              </span>
              {active && (
                <motion.span
                  layoutId="theme-check"
                  className="absolute top-3 right-3 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground"
                >
                  <CheckIcon className="size-3" />
                </motion.span>
              )}
            </button>
          );
        })}
      </div>
    </Section>
  );
}

function AccountSection({ email }: { email: string }) {
  const router = useRouter();
  return (
    <Section title="Account" description={`Signed in as ${email}`}>
      <Button
        variant="outline"
        className="rounded-full"
        onClick={async () => {
          await signOut();
          router.push("/login");
          router.refresh();
        }}
      >
        <LogOutIcon /> Sign out
      </Button>
    </Section>
  );
}

function CategoriesSection({ categories }: { categories: CategoryDTO[] }) {
  const [type, setType] = useState<"EXPENSE" | "INCOME">("EXPENSE");
  const [editing, setEditing] = useState<{ open: boolean; category: CategoryDTO | null }>({ open: false, category: null });
  const list = categories.filter((c) => c.type === type);

  return (
    <Section title="Categories" description="Organise your money the way you think about it.">
      <div className="mb-4 flex items-center gap-2">
        <Segmented
          value={type}
          onChange={setType}
          options={[
            { value: "EXPENSE", label: "Expenses" },
            { value: "INCOME", label: "Income" },
          ]}
          className="flex-1"
        />
        <Button size="icon" className="rounded-full" aria-label="Add category" onClick={() => setEditing({ open: true, category: null })}>
          <PlusIcon />
        </Button>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {list.map((c, i) => (
          <motion.li key={c.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}>
            <button
              type="button"
              onClick={() => setEditing({ open: true, category: c })}
              className="flex w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition-colors hover:bg-muted/60"
            >
              <CategoryBadge icon={c.icon} color={c.color} size="sm" />
              <span className="flex-1 truncate text-sm font-medium">{c.name}</span>
              <span className="text-xs text-muted-foreground">{c.transactionCount}</span>
            </button>
          </motion.li>
        ))}
      </ul>

      <Dialog open={editing.open} onOpenChange={(o) => setEditing((s) => ({ ...s, open: o }))}>
        <DialogContent className="rounded-3xl p-6 sm:max-w-md">
          {editing.open && (
            <CategoryForm
              key={editing.category?.id ?? "new"}
              category={editing.category}
              type={type}
              onDone={() => setEditing({ open: false, category: null })}
            />
          )}
        </DialogContent>
      </Dialog>
    </Section>
  );
}

function CategoryForm({
  category,
  type,
  onDone,
}: {
  category: CategoryDTO | null;
  type: "EXPENSE" | "INCOME";
  onDone: () => void;
}) {
  const [name, setName] = useState(category?.name ?? "");
  const [icon, setIcon] = useState<CategoryIconName>((category?.icon as CategoryIconName) ?? "circle-ellipsis");
  const [color, setColor] = useState<string>(category?.color ?? CATEGORY_COLORS[0]);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const finalType = category?.type ?? type;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Enter a name");
    startTransition(async () => {
      const res = await saveCategory({
        id: category?.id,
        name,
        icon,
        color: color as (typeof CATEGORY_COLORS)[number],
        type: finalType,
      });
      if (!res.ok) return setError(res.error);
      toast.success(category ? "Category updated" : "Category added");
      onDone();
    });
  }

  function remove() {
    if (!category) return;
    startTransition(async () => {
      const res = await deleteCategory(category.id);
      if (!res.ok) return setError(res.error);
      toast.success("Category deleted");
      onDone();
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <DialogHeader>
        <div className="flex items-center gap-3">
          <CategoryBadge icon={icon} color={color} size="lg" />
          <div>
            <DialogTitle className="text-xl">{category ? "Edit category" : "New category"}</DialogTitle>
            <DialogDescription>{finalType === "INCOME" ? "Income" : "Expense"} category</DialogDescription>
          </div>
        </div>
      </DialogHeader>
      <div className="flex flex-col gap-2">
        <Label htmlFor="cat-name">Name</Label>
        <Input id="cat-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} className="h-10 rounded-xl" autoFocus placeholder="Coffee" />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Colour</Label>
        <div className="flex flex-wrap gap-2">
          {CATEGORY_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Colour ${c}`}
              aria-pressed={color === c}
              onClick={() => setColor(c)}
              className={cn(
                "size-7 rounded-full transition-transform hover:scale-110",
                color === c && "scale-110 ring-2 ring-foreground ring-offset-2 ring-offset-background",
              )}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label>Icon</Label>
        <div className="grid max-h-40 grid-cols-8 gap-1.5 overflow-y-auto pr-1">
          {CATEGORY_ICONS.map((n) => {
            const active = icon === n;
            return (
              <button
                key={n}
                type="button"
                aria-label={n}
                aria-pressed={active}
                onClick={() => setIcon(n)}
                className={cn(
                  "flex aspect-square items-center justify-center rounded-lg transition-colors",
                  active ? "text-white" : "text-muted-foreground hover:bg-muted",
                )}
                style={active ? { backgroundColor: color } : undefined}
              >
                <CategoryIcon name={n} className="size-4" />
              </button>
            );
          })}
        </div>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <DialogFooter className="-mx-6 -mb-6 gap-2 rounded-b-3xl sm:justify-between">
        {category ? (
          <Button type="button" variant="destructive" className="rounded-full" onClick={remove} disabled={pending}>
            <Trash2Icon /> Delete
          </Button>
        ) : (
          <span />
        )}
        <Button type="submit" className="h-10 rounded-full px-6" disabled={pending}>
          {pending ? "Saving..." : category ? "Save changes" : "Add category"}
        </Button>
      </DialogFooter>
    </form>
  );
}
