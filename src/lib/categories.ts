/** Icon names a category can use (mapped to real icons in category-icon.tsx). */
export const CATEGORY_ICONS = [
  "utensils",
  "coffee",
  "shopping-cart",
  "bus",
  "car",
  "fuel",
  "shopping-bag",
  "shirt",
  "receipt",
  "zap",
  "wifi",
  "smartphone",
  "house",
  "heart-pulse",
  "dumbbell",
  "clapperboard",
  "gamepad",
  "music",
  "graduation-cap",
  "book",
  "plane",
  "gift",
  "baby",
  "paw",
  "briefcase",
  "sparkles",
  "coins",
  "piggy-bank",
  "trending-up",
  "circle-ellipsis",
] as const;

export type CategoryIconName = (typeof CATEGORY_ICONS)[number];

export const CATEGORY_COLORS = [
  "#14b8a6",
  "#22c55e",
  "#84cc16",
  "#eab308",
  "#f97316",
  "#ef4444",
  "#ec4899",
  "#a855f7",
  "#6366f1",
  "#3b82f6",
  "#06b6d4",
  "#64748b",
] as const;

type Seed = { name: string; icon: CategoryIconName; color: string; type: "INCOME" | "EXPENSE" };

/** Categories every new account starts with. Users can edit or delete them. */
export const DEFAULT_CATEGORIES: Seed[] = [
  { name: "Food", icon: "utensils", color: "#f97316", type: "EXPENSE" },
  { name: "Groceries", icon: "shopping-cart", color: "#84cc16", type: "EXPENSE" },
  { name: "Transport", icon: "bus", color: "#3b82f6", type: "EXPENSE" },
  { name: "Shopping", icon: "shopping-bag", color: "#ec4899", type: "EXPENSE" },
  { name: "Bills", icon: "receipt", color: "#eab308", type: "EXPENSE" },
  { name: "Home", icon: "house", color: "#a855f7", type: "EXPENSE" },
  { name: "Health", icon: "heart-pulse", color: "#ef4444", type: "EXPENSE" },
  { name: "Entertainment", icon: "clapperboard", color: "#6366f1", type: "EXPENSE" },
  { name: "Education", icon: "graduation-cap", color: "#06b6d4", type: "EXPENSE" },
  { name: "Other", icon: "circle-ellipsis", color: "#64748b", type: "EXPENSE" },
  { name: "Salary", icon: "briefcase", color: "#14b8a6", type: "INCOME" },
  { name: "Side income", icon: "sparkles", color: "#22c55e", type: "INCOME" },
  { name: "Gifts", icon: "gift", color: "#ec4899", type: "INCOME" },
  { name: "Other income", icon: "coins", color: "#64748b", type: "INCOME" },
];
