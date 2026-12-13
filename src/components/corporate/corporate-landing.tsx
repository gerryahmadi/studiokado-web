import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { QuoteForm } from "@/components/corporate/quote-form";
import { Faq } from "@/components/home/faq";
import { Testimonials } from "@/components/home/testimonials";
import { ReachMap } from "@/components/corporate/reach-map";
import { FeatureCards } from "@/components/shared/feature-cards";
import { Reveal, WordReveal } from "@/components/shared/reveal";
import { SectionLabel } from "@/components/shared/section-label";
import { getDictionary } from "@/i18n/server";
import {
  corporateBriefHref,
  corporateHero,
  corporateProjectHref,
  expertiseCards,
  expertiseHref,
  liveCategorySlugs,
  processImage,
  processSteps,
  corporateSpecialists,
  // merchandiseHref, // for the hidden Merchandise section below
  orderDetailCards,
  orderDetailIcons,
  whatsappHref,
  whyUsCards,
  whyUsIcons,
  type CorporateLandingResponse,
} from "@/lib/corporate-data";

function Heading({ label, title, description }: { label?: string; title: string; description?: string }) {
  return (
    <Reveal className="mx-auto flex w-full max-w-3xl flex-col items-center gap-4 text-center">
      {label && <SectionLabel>{label}</SectionLabel>}
      <WordReveal as="h2" text={title} className="font-heading text-2xl md:text-3xl" />
      {description && <WordReveal text={description} delay={0.3} stagger={0.02} className="max-w-[80%] leading-relaxed" />}
    </Reveal>
  );
}

const button = "rounded-lg px-[30px] py-[15px] text-center transition-opacity hover:opacity-90";
const outlineCta =
  "w-full rounded-lg border border-bistre px-6 py-3 text-center text-sm transition-colors hover:bg-bistre hover:text-white md:w-[32%]";

function Marquee({ logos, reverse = false }: { logos: string[]; reverse?: boolean }) {
  // Items are rendered twice so translating by -50% loops seamlessly.
  const loop = [...logos, ...logos];
  // Scale the duration with the logo count so the scroll speed stays the same however many logos the CMS has.
  const duration = Math.max(logos.length, 1) * 2.3;
  return (
    <div className="mx-auto w-full max-w-[90%] overflow-hidden">
      <ul
        className="flex w-max items-center gap-16"
        style={{ animation: `marquee ${duration}s linear infinite ${reverse ? "reverse" : ""}` }}
      >
        {loop.map((src, i) => (
          <li key={i} className="relative h-[90px] w-[122px] shrink-0 opacity-80">
            <Image src={src} alt="" fill sizes="122px" className="object-contain" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function CorporateLanding({ data }: { data: CorporateLandingResponse }) {
  const dictionary = await getDictionary();
  const t = dictionary.corporate;
  const liveCategories = liveCategorySlugs(dictionary);
  const logos = data.logos.map((l) => l.image);
  // Two rows of logos scrolling in opposite directions.
  const half = Math.ceil(logos.length / 2);
  const whatsapp = whatsappHref(data.whatsapp);
  const heroImage = data.hero?.image ?? corporateHero.landingImage;
  const heroImageMobile = data.hero?.image_mobile ?? heroImage;
  const heroColor = data.hero?.color ?? corporateHero.landingColor;

  return (
    <div className="bg-[#fffef5] px-5 pt-[calc(var(--top-bar-h)+80px)]">
      {/* Hero: Framer layout (photo, dark-blue heading and text, white eyebrow). Image and text color come from the
          admin (Banner Images > "Corporate Gift - hero (new site)"), the copy from the revamp_corporate page. */}
      {/* Full-bleed: cancels the page's 20px side padding. */}
      <section
        className="relative -mx-5 flex min-h-[630px] items-end overflow-hidden p-5 pb-12 md:h-[746px] md:items-start md:px-[60px] md:pb-[60px] md:pt-6"
        style={{ color: heroColor }}
      >
        <Image
          src={heroImage}
          alt=""
          fill
          priority
          sizes="100vw"
          className={`object-cover object-[40%_center] md:object-right ${heroImageMobile !== heroImage ? "hidden md:block" : ""}`}
        />
        {heroImageMobile !== heroImage && (
          <Image src={heroImageMobile} alt="" fill priority sizes="100vw" className="object-cover md:hidden" />
        )}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/50 to-transparent" />
        <div className="relative z-10 flex w-full flex-col gap-6">
          <div className="flex flex-col gap-4">
            <WordReveal text={t.hero.eyebrow} className="text-white" />
            <WordReveal
              as="h1"
              text={t.hero.title}
              delay={0.15}
              stagger={0.06}
              className="max-w-[75%] font-heading text-2xl leading-[1.25] md:max-w-[520px] md:text-[64px] md:leading-[1.1]"
            />
            <WordReveal text={t.hero.description} delay={0.5} stagger={0.015} className="max-w-[75%] md:max-w-[480px]" />
          </div>
          <Reveal delay={0.8} className="flex gap-4">
            <Link href={corporateHero.primaryHref} className={`${button} whitespace-nowrap bg-white !px-5 text-sm text-bistre md:!px-[30px] md:text-base`}>
              {t.hero.primary}
            </Link>
            <Link href={corporateHero.secondaryHref} className={`${button} whitespace-nowrap border border-white !px-5 text-sm text-white md:!px-[30px] md:text-base`}>
              {t.hero.secondary}
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Trusted by */}
      <section className="flex flex-col items-center gap-6 px-0 pb-[100px] pt-20 md:px-[60px]">
        <Reveal className="flex flex-col items-center gap-6">
          <SectionLabel>{t.trustedBy.label}</SectionLabel>
          <WordReveal as="h2" text={t.trustedBy.title} className="max-w-[70%] text-center font-heading text-2xl md:text-3xl" />
        </Reveal>
        <Reveal delay={0.2} className="flex w-full flex-col gap-6">
          <Marquee logos={logos.slice(0, half)} />
          <Marquee logos={logos.slice(half)} reverse />
        </Reveal>
      </section>

      {/* Why Studiokado */}
      <section className="mx-auto flex max-w-[1200px] flex-col gap-6 py-[100px] md:px-[60px]">
        <Heading label={t.whyUs.label} title={t.whyUs.title} />
        <FeatureCards cards={whyUsCards.map((key) => ({ ...t.whyUs.cards[key], icon: whyUsIcons[key] }))} />
      </section>

      {/* Placed above the expertise cards on purpose (commit "Move testimonials above custom gift boxes");
          Framer has it further down. */}
      <Testimonials items={data.testimonials} heading={t.clientFeedback} className="px-0 py-[100px]" />

      {/* Our expertise: one card per gifting occasion ("IXUCG0wzS" in Framer) */}
      <section className="mx-auto flex max-w-[1200px] flex-col items-center gap-12 py-[100px] md:px-[60px]">
        <Heading label={t.customGifts.label} title={t.customGifts.title} description={t.customGifts.description} />
        <div className="grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {expertiseCards.map((card, i) => {
            const copy = t.customGifts.cards[card.key];
            return (
              <Reveal key={card.key} delay={(i % 3) * 0.1}>
                <Link
                  href={expertiseHref(card.key, liveCategories)}
                  className="group flex h-full flex-col gap-8 rounded-[20px] border border-sandwisp p-5"
                >
                  <div className="flex items-start gap-7">
                    <div className="flex flex-1 flex-col gap-4">
                      <h3 className="font-heading text-xl leading-snug">{copy.title}</h3>
                      <p className="text-xs leading-relaxed">{copy.description}</p>
                    </div>
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-ivory transition-colors group-hover:bg-aloeswood group-hover:text-white">
                      <ArrowUpRight className="size-5" aria-hidden />
                    </span>
                  </div>
                  <div className="relative mt-auto aspect-[305/240] overflow-hidden rounded-[20px]">
                    <Image
                      src={card.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
        <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={outlineCta}>
          {t.customGifts.cta}
        </a>
      </section>

      {/* Order details */}
      <section className="bg-sandwisp px-6 py-[100px] md:px-[60px]">
        <div className="mx-auto flex max-w-[1080px] flex-col gap-6">
          <Heading label={t.orderDetails.label} title={t.orderDetails.title} />
          <FeatureCards
            variant="plain"
            cards={orderDetailCards.map((key) => ({ ...t.orderDetails.cards[key], icon: orderDetailIcons[key] }))}
          />
        </div>
      </section>

      {/* Success stories: featured projects from the CMS in Framer's "Card - A" style */}
      {data.featured_projects.length > 0 && (
        <section className="mx-auto flex max-w-[1200px] flex-col items-center gap-9 py-[100px] md:px-[60px]">
          <Heading label={t.successStories.label} title={t.successStories.title} />
          <div className="grid w-full grid-cols-2 gap-4 md:grid-cols-4">
            {data.featured_projects.slice(0, 4).map((p, i) => (
              <Reveal key={p.slug} delay={i * 0.1}>
                <Link
                  href={corporateProjectHref(p.slug)}
                  className="group relative block aspect-[258/252] overflow-hidden rounded-lg bg-ivory"
                >
                  {p.image && (
                    <Image
                      src={p.image}
                      alt={p.client}
                      fill
                      sizes="(min-width: 768px) 25vw, 50vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-5 text-white">
                    <span className="text-lg font-bold leading-tight md:text-xl">{p.client}</span>
                    <span className="text-sm">{p.category}</span>
                    <span className="mt-1 text-sm underline-offset-4 group-hover:underline">{t.successStories.viewProject}</span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
          <Link href={corporateBriefHref()} className={outlineCta}>
            {t.successStories.cta}
          </Link>
        </section>
      )}

      {/* Merchandise ("Card - A"): hidden because the Framer page doesn't have it, kept for later use.
          To show it again, remove this comment and restore the merchandiseHref import.
      <section className="mx-auto flex max-w-[1200px] flex-col items-center gap-9 pb-[100px] pt-20 md:px-[60px]">
        <Heading label={t.merchandise.label} title={t.merchandise.title} description={t.merchandise.description} />
        <div className="grid w-full max-w-[1080px] grid-cols-2 gap-4 md:flex md:h-[500px]">
          {data.merchandise.slice(0, 4).map((m, i) => (
            <Reveal key={i} delay={i * 0.1} className="md:flex-1">
              <Link
                href={merchandiseHref}
                className="group relative block aspect-[0.6] h-full overflow-hidden md:aspect-auto"
              >
                <Image
                  src={m.image}
                  alt={m.title}
                  fill
                  sizes="(min-width: 768px) 25vw, 50vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex flex-col p-5 text-white">
                  <span className="text-xl font-bold">{m.title}</span>
                  <span className="text-sm">{m.subtitle}</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
        <Link href={merchandiseHref} className={outlineCta}>
          {t.merchandise.cta}
        </Link>
      </section>
      */}

      {/* How to order in 4 steps */}
      <section className="mx-auto grid max-w-[1200px] items-center gap-12 py-[100px] md:grid-cols-2 md:px-[60px]">
        <Reveal className="flex flex-col items-start gap-8">
          <div className="flex flex-col items-start gap-4">
            <SectionLabel>{t.process.label}</SectionLabel>
            <h2 className="font-heading text-2xl md:text-3xl">{t.process.title}</h2>
          </div>
          <div className="relative aspect-[475/366] w-full overflow-hidden rounded-[32px]">
            <Image src={processImage} alt="" fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
          </div>
        </Reveal>
        <ol className="flex flex-col gap-8">
          {processSteps.map((key, i) => (
            <Reveal as="li" key={key} delay={i * 0.1} className="flex items-start gap-5">
              <span className="flex h-12 w-[60px] shrink-0 items-center justify-center rounded-full bg-aloeswood font-heading text-2xl text-white">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="flex flex-col gap-3">
                <h3 className="font-heading text-xl md:text-2xl">{t.process.steps[key].title}</h3>
                <p className="leading-relaxed">{t.process.steps[key].description}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* Delivery options. Framer's image box under the copy holds the dotted world map; hovering it lights up
          the countries Studiokado ships to. */}
      <section className="mx-auto flex max-w-[1200px] flex-col items-center gap-12 py-[100px] md:px-[60px]">
        <Heading label={t.delivery.label} title={t.delivery.title} description={t.delivery.description} />
        {/* The map's own heading isn't in Framer, hidden but kept for later use:
        <Heading label={t.reach.label} title={t.reach.title} description={t.reach.description} />
        */}
        <Reveal className="w-full">
          <ReachMap />
        </Reveal>
      </section>

      {/* Request a quote */}
      <section id="quote" className="mx-auto flex max-w-[1200px] scroll-mt-32 flex-col gap-8 pb-[100px] pt-[50px] md:px-[60px]">
        <Heading title={t.quote.title} description={t.quote.description} />
        <QuoteForm t={t.quote} options={dictionary.brief.options} />
      </section>

      <Faq items={data.faq} heading={t.faqHeading} narrow className="px-0" />

      {/* Specialists */}
      <section className="mb-20 flex flex-col gap-4 rounded-xl bg-[#fbf8f4] px-6 py-9 md:px-8">
        <Reveal className="flex flex-col items-center gap-3 p-5 text-center">
          <WordReveal as="h2" text={t.specialists.title} className="font-heading text-2xl md:text-3xl" />
          <WordReveal text={t.specialists.description} delay={0.3} stagger={0.02} />
        </Reveal>
        <div className="grid gap-10 px-5 pb-5 md:grid-cols-2 md:gap-[52px]">
          {corporateSpecialists.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.15} className="flex flex-col items-center gap-6 sm:flex-row md:[&+&]:border-l md:[&+&]:border-bistre/20 md:[&+&]:pl-[52px]">
              <div className="relative aspect-[0.65] w-40 shrink-0 overflow-hidden rounded-full sm:w-[38%]">
                <Image src={p.image} alt={p.name} fill sizes="200px" className="object-cover" />
              </div>
              <div className="flex flex-col items-start gap-4">
                <div className="flex flex-col items-start gap-2">
                  <p className="font-heading text-xl">{p.name}</p>
                  <span className="rounded-full bg-[#e7d7c4] px-3 py-2 text-sm">{t.specialists.people[p.key].role}</span>
                </div>
                <p className="text-sm">{t.specialists.people[p.key].description}</p>
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${button} bg-aloeswood text-white`}
                >
                  {t.specialists.cta}
                </a>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
