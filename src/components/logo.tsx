import { PiggyBankIcon } from "lucide-react";
import Link from "next/link";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-2 font-semibold tracking-tight"
    >
      <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/30 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
        <PiggyBankIcon className="size-5" />
      </span>
      <span className="text-lg">Money Saver</span>
    </Link>
  );
}
