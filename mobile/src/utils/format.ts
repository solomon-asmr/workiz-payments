const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

/** 12550 -> "$125.50" */
export function formatMoney(cents: number): string {
  return money.format(cents / 100);
}

/** 1250000 -> "$12.5K", 45000 -> "$450" (for small chart labels) */
export function formatMoneyShort(cents: number): string {
  const dollars = cents / 100;
  if (dollars >= 1000)
    return `$${(dollars / 1000).toFixed(1).replace(/\.0$/, "")}K`;
  return `$${Math.round(dollars)}`;
}

/** "Today, 2:45 PM" / "Yesterday, 9:10 AM" / "Dec 1, 4:00 PM" */
export function formatDateTime(ms: number): string {
  const date = new Date(ms);
  const time = date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return `Today, ${time}`;
  if (date.toDateString() === yesterday.toDateString())
    return `Yesterday, ${time}`;
  return `${date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}, ${time}`;
}

const BRAND_NAMES = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "Amex",
  discover: "Discover",
} as const;

export function formatBrand(brand: keyof typeof BRAND_NAMES): string {
  return BRAND_NAMES[brand];
}
