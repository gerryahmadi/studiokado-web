import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/shared/reveal";
import { getDictionary, getLocale } from "@/i18n/server";
import { corporateProjectHref, getCorporateLanding, type CorporateProject } from "@/lib/corporate-data";
import { corporateGifting } from "@/lib/home-data";
import { SectionHeading } from "./section-heading";

type Card = { key: string; href: string; client: string; image: string | null };

// Featured projects from the corporate CMS; the static Telkomsel card when there are none or the API is down.
async function projectCards(): Promise<Card[]> {
  let projects: CorporateProject[] = [];
  try {
    projects = (await getCorporateLanding(await getLocale())).featured_projects;
  } catch (error) {
    console.error(error);
  }
  const cards = projects
    .slice(0, corporateGifting.cards)
    .map((p) => ({ key: p.slug, href: corporateProjectHref(p.slug), client: p.client, image: p.image }));
  return cards.length > 0
    ? cards
    : [{ key: "fallback", href: corporateGifting.href, client: corporateGifting.client, image: corporateGifting.image }];
}

// "CORPORATE GIFTING" section in Framer: three "Card - A" project cards and a filled button.
export async function CorporateGifting() {
  const [{ home }, cards] = await Promise.all([getDictionary(), projectCards()]);
  const t = home.corporateGifting;

  return (
    <section className="relative z-10 bg-[#fffef5] px-6 py-[100px] text-aloeswood md:px-[60px]">
      <div className="mx-auto flex max-w-[1080px] flex-col items-center gap-6">
        <SectionHeading eyebrow={t.eyebrow} title={t.title} description={t.description} />
        <div className="grid w-full gap-5 md:grid-cols-3">
          {cards.map((c, i) => (
            <Reveal key={c.key} delay={i * 0.1}>
              <Link href={c.href} className="group relative block aspect-[347/340] overflow-hidden rounded-lg bg-ivory">
                {c.image && (
                  <Image
                    src={c.image}
                    alt={c.client}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/5 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex flex-col p-5 text-white">
                  <span className="text-xl font-bold">{c.client}</span>
                  <span className="text-sm">{t.projectSubtitle}</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
        <Link
          href={corporateGifting.href}
          className="rounded-lg bg-bistre px-8 py-3.5 text-white transition-opacity hover:opacity-90"
        >
          {t.cta}
        </Link>
      </div>
    </section>
  );
}
