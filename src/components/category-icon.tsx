import {
  BabyIcon,
  BookIcon,
  BriefcaseIcon,
  BusIcon,
  CarIcon,
  CircleEllipsisIcon,
  ClapperboardIcon,
  CoffeeIcon,
  CoinsIcon,
  DumbbellIcon,
  FuelIcon,
  Gamepad2Icon,
  GiftIcon,
  GraduationCapIcon,
  HeartPulseIcon,
  HouseIcon,
  MusicIcon,
  PawPrintIcon,
  PiggyBankIcon,
  PlaneIcon,
  ReceiptIcon,
  ShirtIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  SmartphoneIcon,
  SparklesIcon,
  TrendingUpIcon,
  UtensilsIcon,
  WifiIcon,
  ZapIcon,
  type LucideIcon,
} from "lucide-react";
import { createElement } from "react";
import type { CategoryIconName } from "@/lib/categories";
import { cn } from "@/lib/utils";

const ICONS: Record<CategoryIconName, LucideIcon> = {
  utensils: UtensilsIcon,
  coffee: CoffeeIcon,
  "shopping-cart": ShoppingCartIcon,
  bus: BusIcon,
  car: CarIcon,
  fuel: FuelIcon,
  "shopping-bag": ShoppingBagIcon,
  shirt: ShirtIcon,
  receipt: ReceiptIcon,
  zap: ZapIcon,
  wifi: WifiIcon,
  smartphone: SmartphoneIcon,
  house: HouseIcon,
  "heart-pulse": HeartPulseIcon,
  dumbbell: DumbbellIcon,
  clapperboard: ClapperboardIcon,
  gamepad: Gamepad2Icon,
  music: MusicIcon,
  "graduation-cap": GraduationCapIcon,
  book: BookIcon,
  plane: PlaneIcon,
  gift: GiftIcon,
  baby: BabyIcon,
  paw: PawPrintIcon,
  briefcase: BriefcaseIcon,
  sparkles: SparklesIcon,
  coins: CoinsIcon,
  "piggy-bank": PiggyBankIcon,
  "trending-up": TrendingUpIcon,
  "circle-ellipsis": CircleEllipsisIcon,
};

export function getCategoryIcon(name?: string | null): LucideIcon {
  return ICONS[name as CategoryIconName] ?? CircleEllipsisIcon;
}

/** Renders the icon for a category/goal icon name. */
export function CategoryIcon({ name, className }: { name?: string | null; className?: string }) {
  return createElement(getCategoryIcon(name), { className });
}

/** Round coloured badge with the category's icon. */
export function CategoryBadge({
  icon,
  color,
  size = "md",
  className,
}: {
  icon?: string | null;
  color?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const c = color ?? "#64748b";
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full",
        size === "sm" && "size-7",
        size === "md" && "size-10",
        size === "lg" && "size-12",
        className,
      )}
      style={{ backgroundColor: `${c}22`, color: c }}
    >
      <CategoryIcon name={icon} className={size === "sm" ? "size-3.5" : size === "lg" ? "size-6" : "size-5"} />
    </span>
  );
}
