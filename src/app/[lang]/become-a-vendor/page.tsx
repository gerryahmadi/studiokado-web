import type { Metadata } from "next";
import Image from "next/image";
import { SiteShell } from "@/components/layout/site-shell";
import { AnchorLink } from "@/components/shared/anchor-link";
import { Reveal, WordReveal } from "@/components/shared/reveal";
import { SectionLabel } from "@/components/shared/section-label";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { VendorForm } from "@/components/vendor/vendor-form";
import { getDictionary } from "@/i18n/server";
import {
  vendorAnchors,
  vendorBenefitKeys,
  vendorCategoryGroupKeys,
  vendorContact,
  vendorCriteriaKeys,
  vendorFaqKeys,
  vendorStepKeys,
} from "@/lib/vendor-data";

export async function generateMetadata(): Promise<Metadata> {
  const { vendor } = await getDictionary();
  return { title: vendor.meta.title, description: vendor.meta.description };
}

function Heading({ label, title, description }: { label: string; title: string; description?: string }) {
  return (
    <Reveal className="mx-auto flex w-full max-w-3xl flex-col items-center gap-4 text-center">
      <SectionLabel>{label}</SectionLabel>
      <WordReveal as="h2" text={title} className="font-heading text-2xl md:text-3xl" />
      {description && <WordReveal text={description} delay={0.3} stagger={0.02} className="leading-relaxed md:max-w-[80%]" />}
    </Reveal>
  );
}

const button = "rounded-lg px-[30px] py-[15px] text-center transition-opacity hover:opacity-90";

export default async function BecomeAVendorPage() {
  const { vendor: t } = await getDictionary();

  return (
    <SiteShell>
      <div className="bg-[#fffef5] px-6 pt-[calc(var(--top-bar-h)+80px)] md:px-[60px]">
        {/* Hero */}
        <section className="mx-auto flex max-w-[1200px] flex-col gap-10 py-16 md:flex-row md:items-center md:gap-16 md:py-[100px]">
          <div className="flex flex-1 flex-col gap-6">
            <WordReveal text={t.hero.eyebrow} className="text-sm uppercase tracking-wide text-[#8b5e3c]" />
            <WordReveal
              as="h1"
              text={t.hero.title}
              delay={0.15}
              stagger={0.05}
              className="font-heading text-4xl leading-[1.2] md:text-5xl"
            />
            <WordReveal text={t.hero.description} delay={0.5} stagger={0.01} className="leading-relaxed" />
            <Reveal delay={0.8} className="flex flex-wrap gap-4">
              <AnchorLink href={`#${vendorAnchors.form}`} className={`${button} bg-[#8b5e3c] text-white`}>
                {t.hero.primary}
              </AnchorLink>
              <AnchorLink href={`#${vendorAnchors.criteria}`} className={`${button} border border-bistre`}>
                {t.hero.secondary}
              </AnchorLink>
            </Reveal>
          </div>
          <Reveal delay={0.2} className="relative aspect-[736/1104] w-full max-w-[420px] self-center overflow-hidden rounded-xl md:w-[38%]">
            <Image
              src="/images/home/path-personal.png"
              alt={t.hero.imageAlt}
              fill
              priority
              sizes="(min-width: 768px) 420px, 100vw"
              className="object-cover"
            />
          </Reveal>
        </section>

        {/* Benefits */}
        <section className="mx-auto flex max-w-[1200px] flex-col gap-12 py-[80px]">
          <Heading label={t.benefits.label} title={t.benefits.title} description={t.benefits.description} />
          <ul className="grid gap-4 md:grid-cols-2 md:gap-5">
            {vendorBenefitKeys.map((key, i) => (
              <Reveal
                as="li"
                key={key}
                delay={(i % 2) * 0.1}
                className="flex flex-col gap-3 rounded-xl border border-black/5 bg-white p-8 md:p-10"
              >
                <h3 className="text-xl font-bold">{t.benefits.cards[key].title}</h3>
                <p className="leading-relaxed">{t.benefits.cards[key].description}</p>
              </Reveal>
            ))}
          </ul>
        </section>

        {/* Product categories */}
        <section className="mx-auto flex max-w-[1200px] flex-col gap-12 py-[80px]">
          <Heading label={t.categories.label} title={t.categories.title} description={t.categories.description} />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {vendorCategoryGroupKeys.map((key, i) => (
              <Reveal
                as="li"
                key={key}
                delay={(i % 3) * 0.1}
                className="flex flex-col gap-3 rounded-xl bg-[#fbf8f4] p-8"
              >
                <h3 className="font-heading text-xl">{t.categories.groups[key].title}</h3>
                <p className="text-sm leading-relaxed">{t.categories.groups[key].description}</p>
              </Reveal>
            ))}
          </ul>
        </section>

        {/* Curation criteria */}
        <section id={vendorAnchors.criteria} className="mx-auto flex max-w-[1000px] scroll-mt-32 flex-col gap-12 py-[80px]">
          <Heading label={t.criteria.label} title={t.criteria.title} description={t.criteria.description} />
          <ol className="flex flex-col divide-y divide-bistre/15 border-y border-bistre/15">
            {vendorCriteriaKeys.map((key, i) => (
              <Reveal as="li" key={key} delay={i * 0.05} className="flex gap-6 py-6">
                <span className="font-heading text-2xl text-[#8b5e3c]">{String(i + 1).padStart(2, "0")}</span>
                <div className="flex flex-col gap-1.5">
                  <h3 className="text-lg font-bold">{t.criteria.items[key].title}</h3>
                  <p className="leading-relaxed">{t.criteria.items[key].description}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </section>

        {/* Onboarding steps */}
        <section className="mx-auto flex max-w-[1200px] flex-col gap-12 py-[80px]">
          <Heading label={t.steps.label} title={t.steps.title} />
          <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {vendorStepKeys.map((key, i) => (
              <Reveal
                as="li"
                key={key}
                delay={i * 0.1}
                className="flex flex-col gap-5 rounded-xl border border-black/5 bg-white p-8"
              >
                <span className="flex size-12 items-center justify-center rounded-full bg-aloeswood font-heading text-xl text-white">
                  {i + 1}
                </span>
                <div className="flex flex-col gap-2">
                  <h3 className="text-lg font-bold">{t.steps.items[key].title}</h3>
                  <p className="text-sm leading-relaxed">{t.steps.items[key].description}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </section>

        {/* Application form */}
        <section id={vendorAnchors.form} className="mx-auto flex max-w-[1200px] scroll-mt-32 flex-col gap-12 py-[80px]">
          <Heading label={t.form.label} title={t.form.title} description={t.form.description} />
          <div className="flex flex-col gap-10 md:flex-row md:items-start md:gap-[80px]">
            <div className="min-w-0 flex-1 rounded-xl border border-black/5 bg-white p-6 md:p-10">
              <VendorForm t={t.form} />
            </div>
            <div className="hidden w-[320px] shrink-0 md:sticky md:top-[calc(var(--top-bar-h)+113px)] md:block">
              <div className="relative aspect-[0.854] w-full">
                <Image src="/images/inquiry/side.png" alt="" fill sizes="320px" className="object-contain" />
              </div>
            </div>
          </div>
        </section>

        {/* Vendor FAQ */}
        <section className="mx-auto flex max-w-[1080px] flex-col items-center gap-12 py-[80px]">
          <Heading label={t.faq.label} title={t.faq.title} />
          <Accordion className="w-full max-w-[800px]">
            {vendorFaqKeys.map((key) => (
              <AccordionItem key={key} value={key} className="border-b border-bistre/15">
                <AccordionTrigger className="py-5 font-heading text-lg font-normal hover:no-underline">
                  {t.faq.items[key].q}
                </AccordionTrigger>
                <AccordionContent className="pb-5 text-base">{t.faq.items[key].a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        {/* Contact */}
        <section className="mx-auto mb-20 flex max-w-[1200px] flex-col gap-8 rounded-xl bg-[#fbf8f4] px-6 py-12 md:px-12">
          <Reveal className="flex flex-col items-center gap-3 text-center">
            <WordReveal as="h2" text={t.contact.title} className="font-heading text-2xl md:text-3xl" />
            <p>{t.contact.description}</p>
          </Reveal>
          <dl className="grid gap-6 text-center md:grid-cols-3 md:text-left">
            <div className="flex flex-col gap-1">
              <dt className="text-sm text-[#030607]/60">{t.contact.emailLabel}</dt>
              <dd>
                <a href={`mailto:${vendorContact.email}`} className="underline-offset-4 hover:underline">
                  {vendorContact.email}
                </a>
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-sm text-[#030607]/60">{t.contact.whatsappLabel}</dt>
              <dd>
                <a
                  href={`https://wa.me/${vendorContact.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline-offset-4 hover:underline"
                >
                  {vendorContact.whatsappLabel}
                </a>
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-sm text-[#030607]/60">{t.contact.addressLabel}</dt>
              <dd className="whitespace-pre-line text-sm">{t.contact.address}</dd>
            </div>
          </dl>
        </section>
      </div>
    </SiteShell>
  );
}
