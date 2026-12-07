// Create Hampers flow (package -> items -> card -> review). Boxes, items and cards come from Laravel
// (GET /api/hampers/packagings, /api/hampers/items, /api/hampers/cards); the finished box is added to
// the cart with POST /api/cart/hamper. A box holds as many items as its slot capacity allows.

import { laravelHeaders, laravelUrl } from "./api";
import type { ShopFilter, ShopQuery } from "./shop-data";

export const HAMPER_ITEMS_PATH = "/create-hampers/items";

export type HamperBox = {
  id: number;
  name: string;
  size: string;
  price: number;
  stock: number | null;
  image: string | null;
  slot_capacity: number;
};
export type HamperItem = { id: number; name: string; price: number; stock: number | null; image: string | null; slot: number };
export type HamperCard = { id: number; name: string; price: number; stock: number | null; image: string | null };

export type HamperItemsResponse = {
  filters: ShopFilter[];
  products: HamperItem[];
  pagination: { current_page: number; last_page: number; per_page: number; total: number };
};

export const HAMPER_PLACEHOLDER_IMAGE = "/images/hamper/box-broken-white.png";

export const isSoldOut = (p: { stock: number | null }) => p.stock !== null && p.stock < 1;

// The wizard's pages in order. Titles and intros live in the `hamper` dictionary (hamper.steps /
// hamper.intro), keyed by `key`. Shown to the customer as four steps ("Step 2 of 4"): box, items and
// card are the three parts of step 2, "Build your box".
export const hamperSteps = [
  { key: "occasion", href: "/create-hampers/occasion", group: "occasion" },
  { key: "package", href: "/create-hampers/package", group: "build" },
  { key: "items", href: "/create-hampers/items", group: "build" },
  { key: "card", href: "/create-hampers/card", group: "build" },
  { key: "delivery", href: "/create-hampers/delivery", group: "delivery" },
  { key: "review", href: "/create-hampers/review", group: "review" },
] as const;

export const hamperStepGroups = ["occasion", "build", "delivery", "review"] as const;

export type HamperStepKey = (typeof hamperSteps)[number]["key"];
export type HamperStepGroup = (typeof hamperStepGroups)[number];

export const hamperStepHref = (key: HamperStepKey) => hamperSteps.find((s) => s.key === key)!.href;

// Step 1 occasions. `query` preselects the matching products on the items step (catalog occasion or
// season filters, see /api/hampers/items); null shows the whole catalog.
export const hamperOccasions = [
  // The catalog splits birthdays into "for her" / "for him" and filters on one value, so no preset.
  { key: "birthday", query: null },
  { key: "wedding", query: { occasion: "wedding" } },
  { key: "baby", query: { occasion: "baby-shower" } },
  { key: "graduation", query: { occasion: "graduation" } },
  { key: "eid", query: null },
  { key: "christmas", query: { season: "christmas" } },
  { key: "thanks", query: { occasion: "no-occasion-just-appreciation" } },
  { key: "justBecause", query: null },
] as const;

export type HamperOccasion = (typeof hamperOccasions)[number]["key"];

export const hamperRecipients = ["friend", "family", "partner", "colleague", "client"] as const;
export type HamperRecipient = (typeof hamperRecipients)[number];

// Items step link for an occasion, with its catalog filter.
export function hamperItemsHref(occasion: string | null | undefined) {
  const query = hamperOccasions.find((o) => o.key === occasion)?.query;
  return query ? `${HAMPER_ITEMS_PATH}?${new URLSearchParams(query)}` : HAMPER_ITEMS_PATH;
}

// Earliest shipping date, the same rule as Laravel's Order::minDeliveryDate(): today until 15:00
// Jakarta time, tomorrow after. Checkout checks it again against the cart.
export function earliestDeliveryDate(now = new Date()): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  const today = `${parts.year}-${parts.month}-${parts.day}`;
  return Number(parts.hour) >= 15 ? addDays(today, 1) : today;
}

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export const jakartaToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());

async function hamperFetch<T>(path: string): Promise<T> {
  const res = await fetch(laravelUrl(path), {
    headers: laravelHeaders(),
    next: { revalidate: 60 },
  });
  if (!res.ok) throw new Error(`Hamper API ${path} failed: ${res.status} ${res.statusText}`);
  return (await res.json()) as T;
}

export const getHamperBoxes = () => hamperFetch<HamperBox[]>("/api/hampers/packagings");

export const getHamperCards = () => hamperFetch<HamperCard[]>("/api/hampers/cards");

// Same filters and paging as Quick Hampers (search, price, occasion, category, page).
export function getHamperItems(query: ShopQuery = {}) {
  const qs = new URLSearchParams(query).toString();
  return hamperFetch<HamperItemsResponse>(`/api/hampers/items${qs ? `?${qs}` : ""}`);
}
