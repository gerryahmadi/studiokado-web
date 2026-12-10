"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useI18n } from "@/i18n/client";
import { SHOP_SORTS, type ShopFilter, type ShopQuery } from "@/lib/shop-data";

// Filter chips, sort select and page links shared by Quick Hampers and the Create Hampers items step.
// Filtering and paging happen in Laravel; every control is a link that changes the query string.
// Changing a filter resets to page 1, like the Laravel filter form.
export const catalogHref = (basePath: string, query: ShopQuery, changes: ShopQuery) => {
  const next = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...query, page: undefined, ...changes })) {
    if (value) next.set(key, value);
  }
  const qs = next.toString();
  return qs ? `${basePath}?${qs}` : basePath;
};

export function CatalogFilterPanel({
  basePath,
  filters,
  query,
  clearLabel,
}: {
  basePath: string;
  filters: ShopFilter[];
  query: ShopQuery;
  clearLabel: string;
}) {
  const active = filters.some((f) => query[f.name as keyof ShopQuery]);
  const clearHref = query.search ? catalogHref(basePath, {}, { search: query.search }) : basePath;

  return (
    <div className="flex flex-col gap-5">
      {filters.map((filter) => {
        const selected = query[filter.name as keyof ShopQuery];
        return (
          <div key={filter.name} className="flex flex-col gap-2">
            <span className="text-sm font-bold">{filter.title}</span>
            <div className="flex flex-wrap gap-2">
              {filter.items.map((item) => {
                const on = selected === item.value;
                return (
                  <Link
                    key={item.value}
                    href={catalogHref(basePath, query, { [filter.name]: on ? undefined : item.value })}
                    scroll={false}
                    aria-current={on ? "true" : undefined}
                    className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                      on ? "border-bistre bg-bistre text-white" : "border-bistre/30 bg-white hover:border-bistre"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
      {active && (
        <Link href={clearHref} scroll={false} className="self-start text-sm underline underline-offset-4">
          {clearLabel}
        </Link>
      )}
    </div>
  );
}

export function CatalogPagination({
  basePath,
  query,
  pagination,
}: {
  basePath: string;
  query: ShopQuery;
  pagination: { current_page: number; last_page: number };
}) {
  const { t } = useI18n();
  if (pagination.last_page <= 1) return null;
  return (
    <nav aria-label={t.shop.pagination} className="flex flex-wrap justify-center gap-2 px-6">
      {Array.from({ length: pagination.last_page }, (_, i) => i + 1).map((n) => {
        const current = n === pagination.current_page;
        return (
          <Link
            key={n}
            href={catalogHref(basePath, query, { page: n === 1 ? undefined : String(n) })}
            aria-current={current ? "page" : undefined}
            className={`flex size-9 items-center justify-center rounded-full text-sm ${
              current ? "bg-bistre text-white" : "border border-bistre/30 bg-white hover:border-bistre"
            }`}
          >
            {n}
          </Link>
        );
      })}
    </nav>
  );
}

// "Sort by" select (Framer: Quick Hampers "Sort Relevance", Create Hampers "Sort by: A-Z").
// Sorting happens in Laravel; picking an option rewrites the query string and resets to page 1.
export function CatalogSort({ basePath, query }: { basePath: string; query: ShopQuery }) {
  const t = useI18n().t.shop.sort;
  const router = useRouter();
  const options = t.options as Record<string, string>;
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-[#030607]/60">{t.label}</span>
      <select
        value={query.sort ?? ""}
        onChange={(e) => router.push(catalogHref(basePath, query, { sort: e.target.value || undefined }), { scroll: false })}
        className="rounded-md border border-bistre/20 bg-white px-3 py-1.5 text-sm text-bistre"
      >
        {SHOP_SORTS.map((value) => (
          <option key={value} value={value}>
            {options[value || "relevance"]}
          </option>
        ))}
      </select>
    </label>
  );
}
