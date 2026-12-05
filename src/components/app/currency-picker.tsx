"use client";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { CURRENCIES, type CurrencyOption } from "@/lib/format";

/** Searchable list of every currency, e.g. type "yen", "JPY" or "¥". */
export function CurrencyPicker({
  id,
  value,
  onChange,
}: {
  id?: string;
  value: string;
  onChange: (code: string) => void;
}) {
  const selected = CURRENCIES.find((c) => c.code === value) ?? null;

  return (
    <Combobox<CurrencyOption>
      items={CURRENCIES}
      value={selected}
      onValueChange={(c) => c && onChange(c.code)}
      itemToStringLabel={(c) => `${c.label} · ${c.code}`}
      isItemEqualToValue={(a, b) => a.code === b.code}
    >
      <ComboboxInput id={id} placeholder="Search currency, e.g. ringgit or USD" className="h-10 w-full rounded-xl" />
      <ComboboxContent>
        <ComboboxEmpty>No currency found.</ComboboxEmpty>
        <ComboboxList>
          {(c: CurrencyOption) => (
            <ComboboxItem key={c.code} value={c}>
              <span className="w-10 shrink-0 font-mono text-xs text-muted-foreground">{c.code}</span>
              <span className="flex-1 truncate">{c.name}</span>
              <span className="text-muted-foreground">{c.symbol}</span>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
