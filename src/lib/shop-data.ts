// Quick Hampers page (/quick-hampers, same path as Laravel's QuickHampersController@index).
// Page copy, banner, filters and products come from the Laravel API (GET /api/quick-hampers).
// The banner is set in the admin (Banner Images > "Quick Hampers - banner (new site)"); shopPage.banner is the fallback.

import type { Locale } from "@/i18n/config";
import { laravelHeaders, laravelUrl } from "./api";
import type { ProductSummary } from "./product-data";

export const QUICK_HAMPERS_PATH = "/quick-hampers";

// Query params Laravel's getProducts() reads; each takes a single value.
export const SHOP_QUERY_KEYS = ["search", "price", "occasion", "season", "category", "sort", "page"] as const;

// Values of the `sort` param (Laravel Controller::getProducts); "" keeps the admin order ("Relevance").
export const SHOP_SORTS = ["", "newest", "price-asc", "price-desc", "name-asc", "name-desc"] as const;

export type ShopFilterItem = { label: string; name: string; value: string };

export type ShopFilter = {
  name: string;
  title: string;
  items: ShopFilterItem[];
};

export type QuickHampersResponse = {
  page: {
    title: string;
    content: string | null;
    meta: { title: string; description: string | null; keywords: string | null };
  };
  banner: { image: string | null; image_mobile: string | null } | null;
  filters: ShopFilter[];
  products: ProductSummary[];
  pagination: { current_page: number; last_page: number; per_page: number; total: number };
};

export type ShopQuery = Partial<Record<(typeof SHOP_QUERY_KEYS)[number], string>>;

// Keeps only the params Laravel understands (first value if repeated).
export function toShopQuery(params: Record<string, string | string[] | undefined>): ShopQuery {
  const query: ShopQuery = {};
  for (const key of SHOP_QUERY_KEYS) {
    const value = params[key];
    const first = Array.isArray(value) ? value[0] : value;
    if (first) query[key] = first;
  }
  return query;
}

// `locale` picks the en/id page copy (content, meta) Laravel stores for /quick-hampers.
export async function getQuickHampers(query: ShopQuery = {}, locale: Locale = "en"): Promise<QuickHampersResponse> {
  const qs = new URLSearchParams({ ...query, locale }).toString();
  const res = await fetch(laravelUrl(`/api/quick-hampers?${qs}`), {
    headers: laravelHeaders(),
    next: { revalidate: 60 },
  });
  if (!res.ok) throw new Error(`Quick hampers API failed: ${res.status} ${res.statusText}`);
  return (await res.json()) as QuickHampersResponse;
}

// Top 10 quick hampers for the homepage "Popular Hampers" section (ranked by Laravel:
// quantity sold, then add-to-cart count). Returns [] on failure so the homepage still renders.
export async function getPopularHampers(): Promise<ProductSummary[]> {
  try {
    const res = await fetch(laravelUrl("/api/quick-hampers/popular"), {
      headers: laravelHeaders(),
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(`Popular hampers API failed: ${res.status} ${res.statusText}`);
    return ((await res.json()) as { products: ProductSummary[] }).products;
  } catch (error) {
    console.error(error);
    return [];
  }
}

// "You may also like" on /cart: `count` random quick hampers, skipping the slugs already in the cart.
// Picks from the first page of GET /api/quick-hampers. Returns [] on failure so the cart still renders.
export async function getRandomQuickHampers(count: number, exclude: string[] = []): Promise<ProductSummary[]> {
  try {
    const { products } = await getQuickHampers();
    const pool = products.filter((p) => !exclude.includes(p.slug));
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, count);
  } catch (error) {
    console.error(error);
    return [];
  }
}

// Copy (empty state, filter labels) lives in the `shop` dictionary.
export const shopPage = {
  banner: "/images/shop/quick-hampers-banner.jpg", // the Framer banner
};
