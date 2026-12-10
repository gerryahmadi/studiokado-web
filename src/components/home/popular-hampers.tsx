import { getDictionary } from "@/i18n/server";
import { toProductCard } from "@/lib/product-data";
import { getPopularHampers } from "@/lib/shop-data";
import { CarouselSection } from "./carousel-section";
import { ProductCard } from "./product-card";

// Top-selling quick hampers. /personal-gift passes its own `heading` (title only, as in Framer).
export async function PopularHampers({ heading }: { heading?: { eyebrow?: string; title: string; description?: string } }) {
  const [products, { home }] = await Promise.all([getPopularHampers(), getDictionary()]);
  if (products.length === 0) return null;
  const t = heading ?? home.popularHampers;

  return (
    <CarouselSection
      eyebrow={t.eyebrow}
      title={t.title}
      description={t.description}
    >
      {products.map((p) => (
        <ProductCard key={p.id} product={toProductCard(p)} wide className="w-[320px] shrink-0" />
      ))}
    </CarouselSection>
  );
}
