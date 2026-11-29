import { Clock, Mail, MapPin, MessageCircle } from "lucide-react";
import Link from "next/link";
import { Reveal, WordReveal } from "@/components/shared/reveal";
import { SectionLabel } from "@/components/shared/section-label";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import { policyContact } from "./policy-data";

// Building blocks shared by the Shipping and Returns & Refunds pages (copy from the Notion briefs,
// kept in the `shipping` / `returns` dictionaries).

export function PolicyPage({ children }: { children: React.ReactNode }) {
  return <div className="bg-[#fffef5] px-6 pb-[150px] pt-[calc(var(--top-bar-h)+113px)] md:px-[60px]">{children}</div>;
}

export function PolicyHero({
  eyebrow,
  title,
  description,
  highlights,
}: {
  eyebrow: string;
  title: string;
  description: string;
  highlights: { label: string; value: string }[];
}) {
  return (
    <header className="mx-auto flex max-w-[1200px] flex-col gap-12">
      <div className="flex flex-col items-center gap-5 text-center">
        <SectionLabel>{eyebrow}</SectionLabel>
        <WordReveal
          as="h1"
          text={title}
          stagger={0.05}
          className="max-w-4xl font-heading text-4xl leading-[1.2] md:text-[56px]"
        />
        <WordReveal text={description} delay={0.3} stagger={0.01} className="max-w-3xl leading-relaxed text-[#030607]/75" />
      </div>
      <ul
        className={cn(
          "grid gap-4 sm:grid-cols-2",
          highlights.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4",
        )}
      >
        {highlights.map((h, i) => (
          <Reveal
            as="li"
            key={h.label}
            delay={0.4 + i * 0.08}
            className="flex flex-col gap-2 rounded-xl border border-bistre/10 bg-white p-6"
          >
            <span className="text-sm uppercase tracking-wide text-aloeswood">{h.label}</span>
            <span className="font-heading text-lg leading-snug">{h.value}</span>
          </Reveal>
        ))}
      </ul>
    </header>
  );
}

export function PolicySection({
  id,
  label,
  title,
  description,
  children,
}: {
  id?: string;
  label: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mx-auto flex max-w-[1200px] scroll-mt-32 flex-col gap-10 pt-[100px]">
      <Reveal className="flex max-w-3xl flex-col items-start gap-4">
        <SectionLabel>{label}</SectionLabel>
        <WordReveal as="h2" text={title} className="font-heading text-2xl md:text-3xl" />
        {description && <p className="leading-relaxed text-[#030607]/75">{description}</p>}
      </Reveal>
      {children}
    </section>
  );
}

// Real <table> from md up; each row becomes a labelled card on small screens.
export function PolicyTable({ columns, rows }: { columns: string[]; rows: string[][] }) {
  return (
    <Reveal>
      <table className="w-full border-collapse text-left">
        <thead className="hidden md:table-header-group">
          <tr className="border-b border-bistre/20">
            {columns.map((c) => (
              <th key={c} scope="col" className="px-5 py-4 text-sm font-normal uppercase tracking-wide text-aloeswood">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="flex flex-col gap-3 md:table-row-group">
          {rows.map((row) => (
            <tr
              key={row[0]}
              className="flex flex-col gap-3 rounded-xl border border-bistre/10 bg-white p-5 md:table-row md:rounded-none md:border-0 md:border-b md:bg-transparent md:p-0"
            >
              {row.map((cell, i) => (
                <td
                  key={i}
                  className={cn("flex flex-col gap-1 md:table-cell md:px-5 md:py-5 md:align-top", i === 0 && "font-heading text-lg md:text-base")}
                >
                  <span className="font-sans text-xs uppercase tracking-wide text-aloeswood md:hidden">{columns[i]}</span>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Reveal>
  );
}

export function PolicyNote({ children }: { children: React.ReactNode }) {
  return (
    <Reveal>
      <p className="rounded-xl border-l-4 border-aloeswood bg-ivory px-5 py-4 text-sm leading-relaxed">{children}</p>
    </Reveal>
  );
}

export function PolicyCards({
  items,
  numbered = false,
  columns = 3,
}: {
  items: { title: string; description: string }[];
  numbered?: boolean;
  columns?: 2 | 3;
}) {
  return (
    <ol className={cn("grid gap-4 md:gap-5", columns === 3 ? "md:grid-cols-3" : "md:grid-cols-2")}>
      {items.map((item, i) => (
        <Reveal
          as="li"
          key={item.title}
          delay={i * 0.08}
          className="flex flex-col gap-3 rounded-xl border border-bistre/10 bg-white p-7"
        >
          {numbered && (
            <span className="flex size-9 items-center justify-center rounded-full bg-bistre font-heading text-white">
              {i + 1}
            </span>
          )}
          <h3 className="text-lg font-bold leading-snug">{item.title}</h3>
          <p className="leading-relaxed text-[#030607]/80">{item.description}</p>
        </Reveal>
      ))}
    </ol>
  );
}

export function PolicyBullets({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn("flex flex-col gap-2", className)}>
      {items.map((item) => (
        <li key={item} className="flex gap-3 leading-relaxed">
          <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-aloeswood" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

// Horizontal numbered flow on desktop, vertical on mobile.
export function PolicySteps({ items }: { items: { title: string; description: string }[] }) {
  return (
    <ol className="grid gap-4 md:grid-cols-4 md:gap-0">
      {items.map((step, i) => (
        <Reveal as="li" key={step.title} delay={i * 0.1} className="relative flex gap-4 md:flex-col md:pr-6">
          <div className="flex flex-col items-center md:flex-row">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-aloeswood font-heading text-lg text-white">
              {i + 1}
            </span>
            {i < items.length - 1 && (
              <span aria-hidden className="w-px flex-1 bg-bistre/20 md:h-px md:w-auto md:flex-1 md:ml-3" />
            )}
          </div>
          <div className="flex flex-col gap-2 pb-6 md:pb-0">
            <h3 className="text-lg font-bold">{step.title}</h3>
            <p className="text-sm leading-relaxed text-[#030607]/80">{step.description}</p>
          </div>
        </Reveal>
      ))}
    </ol>
  );
}

export type PolicyFaqItem = { q: string; a: string; points: string[] };

// Accordion plus schema.org FAQPage, like the /faqs page.
export function PolicyFaq({ label, title, items }: { label: string; title: string; items: PolicyFaqItem[] }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: [f.a, ...f.points].join(" ") },
    })),
  };

  return (
    <PolicySection label={label} title={title}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Reveal>
        <Accordion className="w-full max-w-[900px]">
          {items.map((f) => (
            <AccordionItem key={f.q} value={f.q} className="border-b border-bistre/15">
              <AccordionTrigger className="py-5 font-heading text-lg font-normal hover:no-underline">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="pb-5 text-base">
                <p>{f.a}</p>
                {f.points.length > 0 && (
                  <ol className="mt-3 list-decimal space-y-1 pl-5">
                    {f.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ol>
                )}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Reveal>
    </PolicySection>
  );
}

export type PolicyContactCopy = {
  label: string;
  title: string;
  description: string;
  whatsappLabel: string;
  emailLabel: string;
  hoursLabel: string;
  hours: string;
  addressLabel: string;
  address: string;
};

export function PolicyContact({ t }: { t: PolicyContactCopy }) {
  const rows = [
    { icon: MessageCircle, label: t.whatsappLabel, value: policyContact.whatsapp, href: policyContact.whatsappHref, external: true },
    { icon: Mail, label: t.emailLabel, value: policyContact.email, href: `mailto:${policyContact.email}` },
    { icon: Clock, label: t.hoursLabel, value: t.hours },
    ...(t.address ? [{ icon: MapPin, label: t.addressLabel, value: t.address }] : []),
  ];

  return (
    <section className="mx-auto mt-[100px] flex max-w-[1200px] flex-col gap-8 rounded-xl bg-[#fbf8f4] px-6 py-10 md:flex-row md:items-start md:gap-16 md:px-12 md:py-14">
      <Reveal className="flex flex-col items-start gap-4 md:w-2/5">
        <SectionLabel>{t.label}</SectionLabel>
        <WordReveal as="h2" text={t.title} className="font-heading text-2xl md:text-3xl" />
        <p className="leading-relaxed text-[#030607]/75">{t.description}</p>
      </Reveal>
      <Reveal delay={0.15} className="flex-1">
        <dl className="flex flex-col divide-y divide-bistre/10">
          {rows.map(({ icon: Icon, label, value, href, external }) => (
            <div key={label} className="flex gap-4 py-4 first:pt-0 last:pb-0">
              <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-aloeswood" strokeWidth={1.5} />
              <div className="flex flex-col gap-0.5">
                <dt className="text-sm text-[#030607]/60">{label}</dt>
                <dd>
                  {href ? (
                    <a
                      href={href}
                      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="underline-offset-4 hover:underline"
                    >
                      {value}
                    </a>
                  ) : (
                    value
                  )}
                </dd>
              </div>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  );
}

export function PolicyLink({
  href,
  inverted = false,
  children,
}: {
  href: string;
  /** For dark backgrounds. */
  inverted?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "w-fit rounded-lg border px-6 py-3 text-center text-sm transition-colors",
        inverted
          ? "border-[#fafafa] text-[#fafafa] hover:bg-[#fafafa] hover:text-bistre"
          : "border-bistre hover:bg-bistre hover:text-white",
      )}
    >
      {children}
    </Link>
  );
}
