import type { Metadata } from "next";
import Image from "next/image";
import { Testimonials } from "@/components/home/testimonials";
import { SiteShell } from "@/components/layout/site-shell";
import { ShopCatalog } from "@/components/shop/shop-catalog";
import { format } from "@/i18n/format";
import { getDictionary, getLocale } from "@/i18n/server";
import { customerTestimonials } from "@/lib/home-data";
import { toProductCard } from "@/lib/product-data";
import { getQuickHampers, shopPage, toShopQuery } from "@/lib/shop-data";

// Same title rule as Laravel's QuickHampersController@index: meta title, plus " - Page N" when paginated.
export async function generateMetadata({ searchParams }: PageProps<"/[lang]/quick-hampers">): Promise<Metadata> {
  const query = toShopQuery(await searchParams);
  const locale = await getLocale();
  const [{ page }, { shop }] = await Promise.all([getQuickHampers(query, locale), getDictionary(locale)]);
  const title = query.page ? format(shop.meta.paged, { title: page.meta.title, page: query.page }) : page.meta.title;
  return {
    title: `${title} | Studiokado`,
    description: page.meta.description ?? undefined,
    keywords: page.meta.keywords ?? undefined,
  };
}

export default async function QuickHampersPage({ searchParams }: PageProps<"/[lang]/quick-hampers">) {
  const query = toShopQuery(await searchParams);
  const locale = await getLocale();
  const [{ page, banner, filters, products, pagination }, { shop, home }] = await Promise.all([
    getQuickHampers(query, locale),
    getDictionary(locale),
  ]);
  // The page title is a plain column in Laravel (not translated); other locales use the dictionary's heading.
  const heading = locale === "en" ? page.title : shop.heading;

  return (
    <SiteShell>
      <div className="pt-[calc(var(--top-bar-h)+80px)]">
        <div className="relative h-[75vh] min-h-[320px] w-full">
          {/* Admin: Banner Images > "Quick Hampers - banner (new site)"; the Framer banner when none is set. */}
          <Image
            src={banner?.image ?? shopPage.banner}
            alt={heading}
            fill
            priority
            sizes="100vw"
            className={`object-cover ${banner?.image_mobile && banner.image_mobile !== banner.image ? "hidden md:block" : ""}`}
          />
          {banner?.image_mobile && banner.image_mobile !== banner.image && (
            <Image src={banner.image_mobile} alt={heading} fill priority sizes="100vw" className="object-cover md:hidden" />
          )}
        </div>
        <div className="flex flex-col gap-3 bg-[#fffef5] px-6 py-[50px] md:px-10">
          <h1 className="font-heading text-4xl">{heading}</h1>
          {/* Admin-authored HTML, rendered unescaped like the Laravel blade view. */}
          {page.content && (
            <div className="max-w-2xl text-[#030607]/70" dangerouslySetInnerHTML={{ __html: page.content }} />
          )}
        </div>
        <ShopCatalog
          products={products.map(toProductCard)}
          filters={filters}
          pagination={pagination}
          query={query}
        />
        {/* "What are they saying" section from the Framer shop page. */}
        <Testimonials items={customerTestimonials(home.testimonials)} heading={shop.reviews} />
      </div>
    </SiteShell>
  );
}
