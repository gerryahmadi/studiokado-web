import { Mail, MapPin } from "lucide-react";
import Image from "next/image";
import { AnchorLink } from "@/components/shared/anchor-link";
import { Reveal, WordReveal } from "@/components/shared/reveal";
import { SectionLabel } from "@/components/shared/section-label";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { format } from "@/i18n/format";
import { getDictionary } from "@/i18n/server";

// /careers ("Join our team" in the footer). Copy from the Notion brief "join-our-team"; applications go by
// email (no form), so every apply button is a mailto: with the subject format HR asked for.
const CAREERS_EMAIL = "careers@studiokado.co.id";
const CC_EMAIL = "info@studiokado.co.id";
const heroImage = "/images/home/event.png";

const mailto = (subject: string) =>
  `mailto:${CAREERS_EMAIL}?cc=${CC_EMAIL}&subject=${encodeURIComponent(subject)}`;

const button = "rounded-lg px-[30px] py-[15px] text-center transition-opacity hover:opacity-90";

function Heading({ label, title, description }: { label: string; title: string; description?: string }) {
  return (
    <Reveal className="mx-auto flex w-full max-w-3xl flex-col items-center gap-4 text-center">
      <SectionLabel>{label}</SectionLabel>
      <WordReveal as="h2" text={title} className="font-heading text-2xl md:text-3xl" />
      {description && <WordReveal text={description} delay={0.3} stagger={0.02} className="leading-relaxed md:max-w-[80%]" />}
    </Reveal>
  );
}

export async function CareersLanding() {
  const t = (await getDictionary()).careers;

  return (
    <div className="bg-white px-5 pt-[calc(var(--top-bar-h)+80px)]">
      {/* Hero */}
      <section className="-mx-5 bg-[#fffef5] px-6 py-16 md:px-[60px] md:py-24">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-10 md:flex-row md:gap-16">
          <div className="flex flex-1 flex-col gap-6">
            <WordReveal text={t.hero.eyebrow} className="text-sm uppercase tracking-wide text-[#8b5e3c]" />
            <WordReveal
              as="h1"
              text={t.hero.title}
              delay={0.15}
              stagger={0.06}
              className="font-heading text-4xl leading-[1.2] md:text-[56px]"
            />
            <WordReveal text={t.hero.description} delay={0.5} stagger={0.01} className="max-w-[640px] leading-relaxed" />
            <Reveal delay={0.8} className="flex flex-wrap gap-4">
              <AnchorLink href="#positions" className={`${button} bg-[#8b5e3c] text-white`}>
                {t.hero.primary}
              </AnchorLink>
              <AnchorLink href="#culture" className={`${button} border border-bistre text-bistre`}>
                {t.hero.secondary}
              </AnchorLink>
            </Reveal>
          </div>
          <Reveal delay={0.3} className="relative aspect-[1.5] w-full max-w-[520px] md:w-[45%]">
            <Image src={heroImage} alt={t.hero.imageAlt} fill priority sizes="(min-width: 768px) 45vw, 100vw" className="object-contain" />
          </Reveal>
        </div>
      </section>

      {/* Culture & benefits */}
      <section id="culture" className="mx-auto flex max-w-[1200px] scroll-mt-32 flex-col gap-10 py-[100px] md:px-[60px]">
        <Heading label={t.culture.label} title={t.culture.title} description={t.culture.description} />
        <ul className="grid gap-4 md:grid-cols-2 md:gap-5">
          {t.culture.cards.map((c, i) => (
            <Reveal
              as="li"
              key={c.title}
              delay={(i % 2) * 0.1}
              className="flex flex-col gap-3 rounded-xl border border-black/5 bg-[#fffef5] p-8 md:p-10"
            >
              <h3 className="text-xl font-bold">{c.title}</h3>
              <p className="leading-relaxed">{c.description}</p>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* Values */}
      <section className="-mx-5 bg-[#fbf8f4] px-6 py-[100px] md:px-[60px]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-10">
          <Heading label={t.values.label} title={t.values.title} />
          <ol className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {t.values.items.map((v, i) => (
              <Reveal as="li" key={v.title} delay={i * 0.1} className="flex flex-col gap-3">
                <span className="font-heading text-3xl text-[#8b5e3c]">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="text-lg font-bold">{v.title}</h3>
                <p className="text-sm leading-relaxed">{v.description}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Open positions */}
      <section id="positions" className="mx-auto flex max-w-[900px] scroll-mt-32 flex-col gap-10 py-[100px] md:px-[60px]">
        <Heading label={t.positions.label} title={t.positions.title} description={t.positions.description} />
        <Reveal>
          <Accordion className="w-full">
            {t.positions.items.map((p) => (
              <AccordionItem key={p.title} value={p.title} className="border-b border-bistre/15">
                <AccordionTrigger className="py-6 hover:no-underline">
                  <span className="flex flex-col items-start gap-1.5 text-left">
                    <span className="font-heading text-xl font-normal">{p.title}</span>
                    <span className="flex items-center gap-1 text-sm font-normal text-neutral-600">
                      <MapPin className="size-4" strokeWidth={1.5} aria-hidden />
                      {t.positions.location}
                    </span>
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pb-6 text-base">
                  <div className="flex flex-col gap-5">
                    <div className="flex flex-col gap-1.5">
                      <h3 className="font-bold">{t.positions.responsibilities}</h3>
                      <p className="leading-relaxed">{p.responsibilities}</p>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <h3 className="font-bold">{t.positions.requirements}</h3>
                      <p className="leading-relaxed">{p.requirements}</p>
                    </div>
                    <a
                      href={mailto(format(t.positions.subject, { position: p.title }))}
                      className={`${button} w-fit bg-aloeswood text-white`}
                    >
                      {t.positions.apply}
                    </a>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>

        {/* Open application */}
        <Reveal className="flex flex-col items-start gap-4 rounded-xl border border-black/5 bg-[#fffef5] p-8 md:p-10">
          <SectionLabel>{t.openApplication.label}</SectionLabel>
          <h3 className="font-heading text-2xl">{t.openApplication.title}</h3>
          <p className="leading-relaxed">{t.openApplication.description}</p>
          <p className="text-sm">
            {t.openApplication.subjectLabel}{" "}
            <code className="rounded bg-[#3d2c22]/10 px-1.5 py-0.5 text-[13px]">{t.openApplication.subject}</code>
          </p>
          <a href={mailto(t.openApplication.subject)} className={`${button} border border-bistre text-bistre`}>
            {t.openApplication.cta}
          </a>
        </Reveal>
      </section>

      {/* Recruitment process */}
      <section className="-mx-5 bg-[#fbf8f4] px-6 py-[100px] md:px-[60px]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-12">
          <Heading label={t.process.label} title={t.process.title} />
          <ol className="grid gap-6 md:grid-cols-5 md:gap-4">
            {t.process.steps.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 0.1} className="flex gap-4 md:flex-col">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#8b5e3c] font-heading text-lg text-white">
                  {i + 1}
                </span>
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-bold">{s.title}</h3>
                  <p className="text-sm leading-relaxed">{s.description}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* How to apply */}
      <section className="mx-auto flex max-w-[1200px] flex-col gap-10 py-[100px] md:px-[60px]">
        <Heading label={t.apply.label} title={t.apply.title} />
        <Reveal className="mx-auto grid w-full max-w-[900px] gap-8 rounded-xl bg-bistre p-8 text-[#fafafa] md:grid-cols-2 md:p-12">
          <dl className="flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              <dt className="text-sm opacity-70">{t.apply.emailLabel}</dt>
              <dd>
                <a href={mailto(format(t.positions.subject, { position: t.apply.genericPosition }))} className="flex items-center gap-2 text-lg underline-offset-4 hover:underline">
                  <Mail className="size-5" strokeWidth={1.5} aria-hidden />
                  {CAREERS_EMAIL}
                </a>
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-sm opacity-70">{t.apply.ccLabel}</dt>
              <dd>{CC_EMAIL}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-sm opacity-70">{t.apply.subjectLabel}</dt>
              <dd className="break-words">{t.apply.subjectExample}</dd>
              <dd className="text-sm opacity-70">{t.apply.subjectHint}</dd>
            </div>
          </dl>
          <div className="flex flex-col gap-4">
            <p className="font-bold">{t.apply.checklistTitle}</p>
            <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm leading-relaxed">
              {t.apply.checklist.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
            <a
              href={mailto(format(t.positions.subject, { position: t.apply.genericPosition }))}
              className={`${button} mt-2 w-fit bg-[#fafafa] text-bistre`}
            >
              {t.apply.cta}
            </a>
          </div>
        </Reveal>
        <Reveal className="text-center text-sm text-neutral-600">
          <p className="font-bold text-bistre">{t.apply.company}</p>
          <p>{t.apply.address}</p>
        </Reveal>
      </section>
    </div>
  );
}
