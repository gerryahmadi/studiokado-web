import Image from "next/image";
import Link from "next/link";
import { AnchorLink } from "@/components/shared/anchor-link";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { Reveal, WordReveal } from "@/components/shared/reveal";
import { SectionLabel } from "@/components/shared/section-label";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { getDictionary } from "@/i18n/server";
import {
  aboutAnchors,
  aboutImages,
  aboutLinks,
  aboutServices,
  corporateEmail,
  factRows,
  faqJsonLd,
  whatsappDisplay,
} from "@/lib/about-data";

// /about-us. Copy comes from the `about` dictionary (src/i18n/messages/*/about.json), written from
// the client's Notion brief "about-us". Images are placeholders from existing site photography
// until Studiokado supplies its own studio documentation.

const button = "rounded-lg px-[30px] py-[15px] text-center transition-opacity hover:opacity-90";
const outlineCta =
  "inline-block rounded-lg border border-bistre px-6 py-3 text-center text-sm transition-colors hover:bg-bistre hover:text-white";

function Heading({
  label,
  title,
  description,
  align = "center",
}: {
  label: string;
  title: string;
  description?: string;
  align?: "center" | "left";
}) {
  const centered = align === "center";
  return (
    <Reveal
      className={`flex w-full flex-col gap-4 ${centered ? "mx-auto max-w-3xl items-center text-center" : "items-start"}`}
    >
      <SectionLabel>{label}</SectionLabel>
      <WordReveal as="h2" text={title} className="font-heading text-2xl md:text-3xl" />
      {description && (
        <WordReveal
          text={description}
          delay={0.3}
          stagger={0.02}
          className={`leading-relaxed ${centered ? "md:max-w-[80%]" : ""}`}
        />
      )}
    </Reveal>
  );
}

function Paragraphs({ items, className }: { items: string[]; className?: string }) {
  return (
    <div className={`flex flex-col gap-4 leading-relaxed ${className ?? ""}`}>
      {items.map((p) => (
        <p key={p}>{p}</p>
      ))}
    </div>
  );
}

export async function AboutLanding() {
  const t = (await getDictionary()).about;
  const whatsapp = aboutLinks.whatsapp;

  return (
    <div className="bg-[#fffef5] pt-[calc(var(--top-bar-h)+80px)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(t.faq.items)).replace(/</g, "\\u003c") }}
      />

      {/* Hero */}
      <section className="px-6 pt-10 md:px-[60px] md:pt-16">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-10">
          <Breadcrumb items={[{ label: t.breadcrumb.home, href: "/" }, { label: t.breadcrumb.current }]} />
          <div className="flex flex-col gap-10 md:flex-row md:items-center md:gap-16">
            <div className="flex flex-1 flex-col gap-6">
              <WordReveal text={t.hero.eyebrow} className="text-sm tracking-widest text-aloeswood" />
              <WordReveal
                as="h1"
                text={t.hero.title}
                delay={0.15}
                stagger={0.06}
                className="font-heading text-4xl leading-[1.15] md:text-[56px]"
              />
              <Reveal delay={0.4}>
                <Paragraphs items={t.hero.paragraphs} className="max-w-[560px]" />
              </Reveal>
              <Reveal delay={0.6} className="flex flex-wrap gap-4">
                <Link href={aboutLinks.collection} className={`${button} bg-[#8b5e3c] text-white`}>
                  {t.hero.primary}
                </Link>
                <Link href={aboutLinks.corporate} className={`${button} border border-bistre`}>
                  {t.hero.secondary}
                </Link>
              </Reveal>
            </div>
            <Reveal delay={0.2} className="relative aspect-[4/5] w-full overflow-hidden rounded-xl md:w-[44%]">
              <Image
                src={aboutImages.hero}
                alt={t.hero.imageAlt}
                fill
                priority
                sizes="(min-width: 768px) 44vw, 100vw"
                className="object-cover"
              />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Anchor navigation */}
      <nav aria-label={t.nav.label} className="sticky top-[calc(var(--top-bar-h)+88px)] z-20 mt-16 px-6 md:px-[60px]">
        <ul className="mx-auto flex max-w-[1200px] gap-2 overflow-x-auto rounded-full border border-bistre/10 bg-[#fffef5]/90 p-2 backdrop-blur [scrollbar-width:none] md:justify-center">
          {aboutAnchors.map((key) => (
            <li key={key} className="shrink-0">
              <AnchorLink
                href={`#${key}`}
                className="block rounded-full px-4 py-1.5 text-sm transition-colors hover:bg-bistre/5"
              >
                {t.nav[key]}
              </AnchorLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* What Studiokado is */}
      <section className="px-6 py-[100px] md:px-[60px]">
        <div className="mx-auto flex max-w-[900px] flex-col items-center gap-8 text-center">
          <WordReveal as="h2" text={t.intro.title} className="font-heading text-2xl md:text-3xl" />
          <Reveal delay={0.2}>
            <Paragraphs items={t.intro.paragraphs} />
          </Reveal>
          <Reveal delay={0.3} as="ul" className="flex flex-wrap justify-center gap-2">
            {t.intro.facts.map((f) => (
              <li key={f} className="rounded-full bg-ivory px-4 py-2 text-sm">
                {f}
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Story */}
      <section id="story" className="scroll-mt-48 bg-white px-6 py-[100px] md:px-[60px]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-10 md:flex-row md:items-center md:gap-16">
          <Reveal className="relative aspect-square w-full overflow-hidden rounded-xl md:w-[45%]">
            <Image
              src={aboutImages.story}
              alt={t.story.imageAlt}
              fill
              sizes="(min-width: 768px) 45vw, 100vw"
              className="object-cover"
            />
          </Reveal>
          <div className="flex flex-1 flex-col gap-6">
            <Heading label={t.story.label} title={t.story.title} align="left" />
            <Reveal delay={0.2}>
              <Paragraphs items={t.story.paragraphs} />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Philosophy */}
      <section className="px-6 py-[100px] md:px-[60px]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-12">
          <Heading label={t.philosophy.label} title={t.philosophy.title} />
          <Reveal delay={0.2} className="mx-auto max-w-3xl text-center">
            <Paragraphs items={t.philosophy.paragraphs} />
          </Reveal>
          <ol className="grid gap-4 md:grid-cols-3 md:gap-5">
            {t.philosophy.cards.map((c, i) => (
              <Reveal
                as="li"
                key={c.title}
                delay={i * 0.1}
                className="flex flex-col gap-4 rounded-xl border border-black/5 bg-white p-8 md:p-10"
              >
                <span aria-hidden className="font-heading text-3xl text-aloeswood">
                  0{i + 1}
                </span>
                <h3 className="text-xl font-bold">{c.title}</h3>
                <p className="leading-relaxed">{c.description}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="scroll-mt-48 bg-white px-6 py-[100px] md:px-[60px]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-12">
          <Heading label={t.services.label} title={t.services.title} description={t.services.description} />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {aboutServices.map(({ key, href }, i) => {
              const s = t.services.items[key];
              return (
                <Reveal
                  as="li"
                  key={key}
                  delay={(i % 3) * 0.1}
                  className="flex flex-col gap-3 rounded-xl border border-black/5 bg-[#fffef5] p-8"
                >
                  <h3 className="font-heading text-2xl">{s.name}</h3>
                  <p className="font-bold">{s.tagline}</p>
                  <p className="flex-1 leading-relaxed">{s.description}</p>
                  {href && s.cta && (
                    <Link href={href} className="mt-2 text-sm text-aloeswood underline underline-offset-4">
                      {s.cta}
                    </Link>
                  )}
                </Reveal>
              );
            })}
            <Reveal
              as="li"
              delay={0.2}
              className="flex flex-col items-start justify-center gap-5 rounded-xl bg-bistre p-8 text-[#fafafa]"
            >
              <p className="font-heading text-2xl">{t.services.more}</p>
              <Link href={aboutLinks.collection} className={`${button} bg-[#fffef5] text-bistre`}>
                {t.services.moreCta}
              </Link>
            </Reveal>
          </ul>
        </div>
      </section>

      {/* How we work */}
      <section id="process" className="scroll-mt-48 px-6 py-[100px] md:px-[60px]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-12">
          <Heading label={t.process.label} title={t.process.title} description={t.process.description} />
          <ol className="grid gap-4 md:grid-cols-5">
            {t.process.steps.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 0.1} className="flex flex-col gap-3 border-t border-bistre/20 pt-5">
                <span className="font-heading text-3xl text-aloeswood">{i + 1}</span>
                <h3 className="text-lg font-bold">{s.title}</h3>
                <p className="text-sm leading-relaxed">{s.description}</p>
              </Reveal>
            ))}
          </ol>
          <Reveal className="flex flex-col gap-5 rounded-xl bg-ivory p-8 md:flex-row md:items-center md:justify-between md:p-10">
            <div className="flex max-w-2xl flex-col gap-2">
              <h3 className="font-heading text-xl md:text-2xl">{t.process.callout.title}</h3>
              <p className="leading-relaxed">{t.process.callout.description}</p>
            </div>
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className={`${button} shrink-0 bg-aloeswood text-white`}
            >
              {t.process.callout.cta}
            </a>
          </Reveal>
        </div>
      </section>

      {/* Team */}
      <section id="team" className="scroll-mt-48 bg-white px-6 py-[100px] md:px-[60px]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-12">
          <Heading label={t.team.label} title={t.team.title} />
          <Reveal delay={0.2} className="mx-auto max-w-3xl text-center">
            <Paragraphs items={t.team.paragraphs} />
          </Reveal>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {t.team.groups.map((g, i) => (
              <Reveal
                as="li"
                key={g.name}
                delay={i * 0.1}
                className="flex flex-col gap-3 rounded-xl border border-black/5 bg-[#fffef5] p-8"
              >
                <h3 className="font-heading text-xl">{g.name}</h3>
                <p className="font-bold">{g.tagline}</p>
                <p className="text-sm leading-relaxed">{g.description}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Behind the scenes */}
      <section className="px-6 py-[100px] md:px-[60px]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-12 md:flex-row md:gap-16">
          <div className="flex flex-col gap-6 md:w-[40%]">
            <Heading label={t.behindScenes.label} title={t.behindScenes.title} align="left" />
            <Reveal delay={0.2}>
              <Paragraphs items={t.behindScenes.paragraphs} />
            </Reveal>
          </div>
          <ol className="grid flex-1 gap-4 sm:grid-cols-2">
            {t.behindScenes.stages.map((s, i) => (
              <Reveal
                as="li"
                key={s.title}
                delay={(i % 2) * 0.1}
                className="flex gap-4 rounded-xl border border-black/5 bg-white p-6"
              >
                <span aria-hidden className="font-heading text-2xl text-aloeswood">
                  {i + 1}
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-bold">{s.title}</h3>
                  <p className="text-sm leading-relaxed">{s.description}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Corporate experience */}
      <section id="corporate" className="scroll-mt-48 bg-white px-6 py-[100px] md:px-[60px]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-12">
          <Heading label={t.corporate.label} title={t.corporate.title} />
          <Reveal delay={0.2} className="mx-auto max-w-3xl text-center">
            <Paragraphs items={t.corporate.paragraphs} />
          </Reveal>
          <div className="flex flex-col gap-6">
            <h3 className="text-center font-heading text-xl">{t.corporate.casesTitle}</h3>
            <ul className="grid gap-4 md:grid-cols-3">
              {t.corporate.cases.map((c, i) => (
                <Reveal
                  as="li"
                  key={c.client}
                  delay={i * 0.1}
                  className="flex flex-col gap-4 rounded-xl border border-black/5 bg-[#fffef5] p-8"
                >
                  <h4 className="font-heading text-2xl">{c.client}</h4>
                  <dl className="flex flex-col gap-3 text-sm">
                    <div>
                      <dt className="text-aloeswood">{t.corporate.categoryLabel}</dt>
                      <dd className="font-bold">{c.category}</dd>
                    </div>
                    <div>
                      <dt className="text-aloeswood">{t.corporate.scopeLabel}</dt>
                      <dd className="leading-relaxed">{c.scope}</dd>
                    </div>
                  </dl>
                </Reveal>
              ))}
            </ul>
          </div>
          <div className="text-center">
            <Link href={aboutLinks.projects} className={outlineCta}>
              {t.corporate.cta}
            </Link>
          </div>
        </div>
      </section>

      {/* Quick facts */}
      <section className="px-6 py-[100px] md:px-[60px]">
        <div className="mx-auto flex max-w-[900px] flex-col gap-10">
          <Heading label={t.facts.label} title={t.facts.title} description={t.facts.description} />
          <Reveal className="overflow-hidden rounded-xl border border-bistre/10 bg-white">
            <table className="w-full text-left text-sm md:text-base">
              <thead className="bg-ivory">
                <tr>
                  <th scope="col" className="px-5 py-4 w-[40%] font-bold md:w-[38%]">
                    {t.facts.keyHeader}
                  </th>
                  <th scope="col" className="px-5 py-4 font-bold">
                    {t.facts.valueHeader}
                  </th>
                </tr>
              </thead>
              <tbody>
                {factRows.map((key) => {
                  const row = t.facts.rows[key];
                  return (
                    <tr key={key} className="border-t border-bistre/10 align-top">
                      <th scope="row" className="px-5 py-4 font-normal text-aloeswood">
                        {row.key}
                      </th>
                      <td className="px-5 py-4">
                        {key === "email" ? (
                          <a href={`mailto:${corporateEmail}`} className="underline underline-offset-4">
                            {row.value}
                          </a>
                        ) : key === "whatsapp" ? (
                          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                            {whatsappDisplay}
                          </a>
                        ) : (
                          row.value
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-48 bg-white px-6 py-[100px] md:px-[60px]">
        <div className="mx-auto flex max-w-[900px] flex-col gap-10">
          <Heading label={t.faq.label} title={t.faq.title} />
          <Accordion className="w-full">
            {t.faq.items.map((f) => (
              <AccordionItem key={f.q} value={f.q} className="border-b border-bistre/15">
                <AccordionTrigger className="py-5 text-left font-heading text-lg font-normal hover:no-underline">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="pb-5 text-base leading-relaxed">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="px-6 pb-[120px] pt-[100px] md:px-[60px]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-10 rounded-xl bg-[#fbf8f4] px-6 py-12 md:px-12">
          <Reveal className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
            <WordReveal as="h2" text={t.closing.title} className="font-heading text-2xl md:text-3xl" />
            <p className="leading-relaxed">{t.closing.description}</p>
          </Reveal>
          <ul className="grid gap-4 md:grid-cols-3">
            {(["collection", "corporate", "whatsapp"] as const).map((key, i) => {
              const c = t.closing.cards[key];
              const external = key === "whatsapp";
              const href = external ? whatsapp : key === "collection" ? aboutLinks.collection : aboutLinks.corporate;
              return (
                <Reveal as="li" key={key} delay={i * 0.1} className="flex flex-col gap-3 rounded-xl bg-white p-8">
                  <h3 className="font-heading text-xl">{c.title}</h3>
                  <p className="flex-1 text-sm leading-relaxed">{c.description}</p>
                  {external ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${button} mt-2 bg-aloeswood text-white`}
                    >
                      {c.cta}
                    </a>
                  ) : (
                    <Link href={href} className={`${button} mt-2 border border-bistre`}>
                      {c.cta}
                    </Link>
                  )}
                </Reveal>
              );
            })}
          </ul>
        </div>
      </section>
    </div>
  );
}
