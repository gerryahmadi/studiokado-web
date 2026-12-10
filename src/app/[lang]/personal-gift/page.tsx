import type { Metadata } from "next";
import { BrideStory } from "@/components/home/bride-story";
import { Hero } from "@/components/home/hero";
import { Journal } from "@/components/home/journal";
import { Occasions } from "@/components/home/occasions";
import { PopularHampers } from "@/components/home/popular-hampers";
import { SpecialEvent } from "@/components/home/special-event";
import { SiteShell } from "@/components/layout/site-shell";
import { getDictionary } from "@/i18n/server";

// Personal Gift page (Framer page "/personal-gift", node mR5D8TrHi). Built from the home sections; copy in
// home.personalGift. Framer's "Special Summer" row is left out: it only holds dummy discounted products.
export async function generateMetadata(): Promise<Metadata> {
  const { home, common } = await getDictionary();
  const t = home.personalGift.meta;
  return { title: `${t.title} | ${common.meta.titleSuffix}`, description: t.description };
}

export default async function PersonalGiftPage() {
  const { home } = await getDictionary();

  return (
    <SiteShell>
      <Hero />
      <PopularHampers heading={home.personalGift.bestSelling} />
      <BrideStory />
      <Occasions />
      <SpecialEvent variant="personal" />
      <Journal />
    </SiteShell>
  );
}
