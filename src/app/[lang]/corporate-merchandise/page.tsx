import type { Metadata } from "next";
import { MerchCatalog } from "@/components/corporate/merch-catalog";
import { SiteShell } from "@/components/layout/site-shell";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { format } from "@/i18n/format";
import { getDictionary, getLocale } from "@/i18n/server";
import { localeTags } from "@/i18n/config";
import { getMerchCatalog, type MerchQuery } from "@/lib/merch-data";

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getDictionary()).merch.meta.catalogTitle} | Studiokado` };
}

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function CorporateMerchandisePage({ searchParams }: PageProps<"/[lang]/corporate-merchandise">) {
  const params = await searchParams;
  const query: MerchQuery = {
    category: first(params.category),
    keyword: first(params.keyword)?.trim() || undefined,
    page: first(params.page),
  };
  const [catalog, { merch: t }, locale] = await Promise.all([getMerchCatalog(query), getDictionary(), getLocale()]);
  const category = catalog.categories.find((c) => String(c.id) === query.category);

  return (
    <SiteShell>
      <div className="bg-white px-5">
        <div className="mx-auto flex max-w-[1380px] flex-col gap-8 px-0 pb-12 pt-[calc(var(--top-bar-h)+123px)] md:px-[50px]">
          <Breadcrumb
            items={[
              { label: t.breadcrumb.home, href: "/corporate-gift" },
              { label: t.breadcrumb.merchandise, href: "/corporate-merchandise" },
              { label: category?.name ?? t.catalog.title },
            ]}
          />
          <div className="flex flex-col gap-1">
            <h1 className="font-heading text-4xl md:text-5xl">{category?.name ?? t.catalog.title}</h1>
            <p>
              {format(t.catalog.items, { count: new Intl.NumberFormat(localeTags[locale]).format(catalog.pagination.total) })}
            </p>
          </div>
          <MerchCatalog {...catalog} query={query} />
        </div>
      </div>
    </SiteShell>
  );
}
