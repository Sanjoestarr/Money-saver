"use client";

import { Trash2Icon } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  CategorySelect,
  MoneyInput,
  Segmented,
  currencySymbol,
  type CategoryOption,
} from "@/components/app/shared";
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
import { deleteTransaction, saveTransaction } from "@/lib/actions";
import { todayISO } from "@/lib/format";

export type CategoryWithType = CategoryOption & { type: "INCOME" | "EXPENSE" };

export type EditableTransaction = {
  id: string;
  amount: number;
  date: string;
  note: string | null;
  categoryId: string;
  type: "INCOME" | "EXPENSE";
};

export function TransactionDialog({
  open,
  onOpenChange,
  categories,
  currency,
  transaction,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: CategoryWithType[];
  currency: string;
  transaction?: EditableTransaction | null;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl p-6 sm:max-w-md">
        {/* key resets the form each time it opens for a different item */}
        {open && (
          <TransactionForm
            key={transaction?.id ?? "new"}
            categories={categories}
            currency={currency}
            transaction={transaction}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function TransactionForm({
  categories,
  currency,
  transaction,
  onDone,
}: {
  categories: CategoryWithType[];
  currency: string;
  transaction?: EditableTransaction | null;
  onDone: () => void;
}) {
  const [type, setType] = useState<"EXPENSE" | "INCOME">(transaction?.type ?? "EXPENSE");
  const [amount, setAmount] = useState(transaction ? String(transaction.amount) : "");
  const [categoryId, setCategoryId] = useState(transaction?.categoryId ?? "");
  const [date, setDate] = useState(transaction?.date ?? todayISO());
  const [note, setNote] = useState(transaction?.note ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const options = categories.filter((c) => c.type === type);

  function changeType(t: "EXPENSE" | "INCOME") {
    setType(t);
    if (!categories.some((c) => c.id === categoryId && c.type === t)) setCategoryId("");
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!amount || Number(amount) <= 0) return setError("Enter an amount more than 0");
    if (!categoryId) return setError("Pick a category");
    startTransition(async () => {
      const res = await saveTransaction({ id: transaction?.id, amount, categoryId, date, note });
      if (!res.ok) return setError(res.error);
      toast.success(transaction ? "Transaction updated" : type === "INCOME" ? "Income added" : "Expense added");
      onDone();
    });
  }

  function remove() {
    if (!transaction) return;
    if (!confirmDelete) return setConfirmDelete(true);
    startTransition(async () => {
      const res = await deleteTransaction(transaction.id);
      if (!res.ok) return setError(res.error);
      toast.success("Transaction deleted");
      onDone();
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle className="text-xl">
          {transaction ? "Edit transaction" : "Add transaction"}
        </DialogTitle>
        <DialogDescription>Record money you spent or received.</DialogDescription>
      </DialogHeader>

      <Segmented
        value={type}
        onChange={changeType}
        options={[
          { value: "EXPENSE", label: "Expense", activeClass: "bg-expense" },
          { value: "INCOME", label: "Income", activeClass: "bg-income" },
        ]}
      />

      <div className="flex flex-col gap-2">
        <Label htmlFor="tx-amount">Amount</Label>
        <MoneyInput
          id="tx-amount"
          value={amount}
          onChange={setAmount}
          currencySymbol={currencySymbol(currency)}
          autoFocus={!transaction}
          large
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="tx-category">Category</Label>
        <CategorySelect id="tx-category" categories={options} value={categoryId} onChange={setCategoryId} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="tx-date">Date</Label>
          <Input
            id="tx-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="h-10 rounded-xl"
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="tx-note">Note (optional)</Label>
          <Input
            id="tx-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={type === "INCOME" ? "December salary" : "Lunch with friends"}
            maxLength={200}
            className="h-10 rounded-xl"
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <DialogFooter className="-mx-6 -mb-6 gap-2 rounded-b-3xl sm:justify-between">
        {transaction ? (
          <Button
            type="button"
            variant="destructive"
            onClick={remove}
            disabled={pending}
            className="rounded-full"
          >
            <Trash2Icon /> {confirmDelete ? "Tap again to delete" : "Delete"}
          </Button>
        ) : (
          <span />
        )}
        <Button type="submit" disabled={pending} className="h-10 rounded-full px-6">
          {pending ? "Saving..." : transaction ? "Save changes" : "Add"}
        </Button>
      </DialogFooter>
    </form>
  );
}
