import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Price } from "@/components/price";
import { format } from "@/i18n/format";
import { journalArticle as t, stripTags } from "@/lib/journal-article";
import { PRODUCT_PLACEHOLDER_IMAGE, productHref, type ProductSummary } from "@/lib/product-data";
import { CatalogButton, WaLink } from "./actions";
import { ShareHeader } from "./share";
import { SkEmblem } from "./sk-emblem";

const primaryButton =
  "flex items-center justify-center rounded-full bg-aloeswood px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-bistre";
const secondaryButton =
  "flex items-center justify-center rounded-full border border-bistre/25 bg-white px-4 py-2.5 text-xs font-medium transition-colors hover:border-aloeswood hover:text-aloeswood";
const pill = "rounded-full bg-ivory px-2.5 py-0.5 font-medium text-bistre/80";
const dot = <span aria-hidden="true" className="text-bistre/30">·</span>;

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date(iso));

// "Back to Journal" + breadcrumb row.
export function ArticleTopRow({ title, category }: { title: string; category?: string | null }) {
  const crumbs = [{ label: t.home, href: "/" }, { label: "Journal", href: "/journal" }, ...(category ? [{ label: category }] : [])];
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-xs text-bistre/70">
      <Link href="/journal" className="inline-flex items-center gap-1.5 font-medium text-bistre underline-offset-4 hover:text-aloeswood hover:underline">
        <ArrowUpRight className="size-4 -scale-x-100" strokeWidth={1.5} />
        {t.backToJournal}
      </Link>
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5">
          {crumbs.map((c) => (
            <li key={c.label} className="flex items-center gap-1.5">
              {c.href ? (
                <Link href={c.href} className="hover:text-bistre">
                  {c.label}
                </Link>
              ) : (
                <span>{c.label}</span>
              )}
              <span aria-hidden="true" className="text-bistre/30">/</span>
            </li>
          ))}
          <li aria-current="page" className="max-w-[220px] truncate font-medium text-bistre sm:max-w-xs">
            {title}
          </li>
        </ol>
      </nav>
    </div>
  );
}

// Curator + category + reading time on the left, updated date + share on the right.
export function ArticleMeta({
  postId,
  title,
  category,
  minutes,
  updatedAt,
}: {
  postId: number;
  title: string;
  category?: string | null;
  minutes: number;
  updatedAt: string | null;
}) {
  return (
    <div className="mt-6 flex flex-col justify-between gap-4 border-y border-bistre/15 py-4 sm:flex-row sm:items-center">
      <div className="flex items-center gap-3.5">
        <SkEmblem />
        <div className="text-xs leading-relaxed">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="font-semibold">{t.author}</span>
            {dot}
            <span className="text-bistre/80">{t.authorRole}</span>
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-bistre/70">
            {category && (
              <>
                <span className={pill}>{category}</span>
                {dot}
              </>
            )}
            <span className="tabular-nums">{format(t.readingTime, { count: minutes })}</span>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-bistre/15 pt-2.5 sm:justify-end sm:border-t-0 sm:pt-0">
        {updatedAt && (
          <time dateTime={updatedAt} className="text-xs text-bistre/70 tabular-nums">
            {format(t.updated, { date: formatDate(updatedAt) })}
          </time>
        )}
        <ShareHeader title={title} itemId={postId} />
      </div>
    </div>
  );
}

// Admin lines like "Lead: body" -> bold lead.
function splitLead(line: string) {
  const i = line.indexOf(":");
  return i > 0 && i < 80 ? { lead: line.slice(0, i + 1), body: line.slice(i + 1).trim() } : { lead: "", body: line };
}

export function KeyTakeaways({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="key-takeaways-heading" className="my-8 rounded-xl border border-bistre/15 bg-cream p-5 md:p-6">
      <div className="flex flex-col justify-between gap-2 border-b border-bistre/15 pb-3 sm:flex-row sm:items-baseline">
        <h2 id="key-takeaways-heading" className="text-base font-bold tracking-tight">
          {t.takeawaysTitle}
        </h2>
        <span className="text-xs text-bistre/70 tabular-nums">{format(t.takeawaysCount, { count: items.length })}</span>
      </div>
      <ol className="divide-y divide-bistre/15 text-sm">
        {items.map((line, i) => {
          const { lead, body } = splitLead(line);
          return (
            <li key={i} className="flex items-baseline gap-3.5 py-3">
              <span className="shrink-0 text-xs font-semibold text-aloeswood tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <span>
                {lead && <strong className="font-semibold">{lead}</strong>} {body}
              </span>
            </li>
          );
        })}
      </ol>
      <div className="border-t border-bistre/15 pt-3 text-xs">
        <Link href="/create-hampers/occasion" className="font-medium text-bistre/80 underline underline-offset-4 hover:text-bistre">
          {t.takeawaysCta}
        </Link>
      </div>
    </section>
  );
}

// In-article gift box card (sits between article sections).
export function ProductCard({ product }: { product: ProductSummary }) {
  const href = productHref(product.slug);
  return (
    <div className="my-8 overflow-hidden rounded-xl border border-bistre/15 bg-white">
      <div className="grid grid-cols-1 md:grid-cols-12">
        <Link href={href} className="relative block h-56 border-b border-bistre/15 bg-[#fef9f7] md:col-span-5 md:h-auto md:min-h-60 md:border-r md:border-b-0">
          <Image src={product.image ?? PRODUCT_PLACEHOLDER_IMAGE} alt={product.name} fill sizes="(min-width: 768px) 300px, 100vw" className="object-cover" />
        </Link>
        <div className="flex flex-col justify-between p-5 md:col-span-7 md:p-6">
          <div>
            <h4 className="text-lg font-bold tracking-tight">
              <Link href={href} className="hover:text-aloeswood">
                {product.name}
              </Link>
            </h4>
            <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 border-b border-bistre/15 pb-3 text-xs">
              <span className="font-semibold tabular-nums">
                <Price value={product.price} />
              </span>
              {dot}
              <span className={pill}>{t.productCard.badge}</span>
              {dot}
              <span className="text-bistre/70">{t.productCard.leadTime}</span>
            </div>
            {product.excerpt && (
              <p className="line-clamp-4 py-3.5 text-[13px] leading-relaxed text-bistre/80">{stripTags(product.excerpt)}</p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2.5 border-t border-bistre/15 pt-3.5">
            <Link href={href} className={`${primaryButton} min-w-[165px] flex-1`}>
              {t.productCard.view}
            </Link>
            <Link href="/create-hampers/occasion" className={secondaryButton}>
              {t.productCard.build}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Facts({ rows }: { rows: readonly (readonly [string, string])[] }) {
  return (
    <dl className="my-4 divide-y divide-bistre/15 border-y border-bistre/15 text-xs">
      {rows.map(([k, v], i) => (
        <div key={k} className="flex items-center justify-between gap-2 py-2.5">
          <dt className="text-bistre/70">{k}</dt>
          <dd className={i === 0 ? "font-semibold tabular-nums" : "font-medium text-bistre/80"}>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

// Right rail: personal gifting panel + corporate panel (sticky from lg).
export function ConversionSidebar({ postId, title }: { postId: number; title: string }) {
  const s = t.sidebar;
  return (
    <aside aria-label="Studiokado services" className="space-y-6 lg:sticky lg:top-[calc(var(--top-bar-h)+99px)]">
      <div className="rounded-xl border border-bistre/15 bg-cream p-5">
        <h3 className="text-base font-bold tracking-tight">{s.personalTitle}</h3>
        <p className="mt-1.5 text-xs leading-relaxed text-bistre/80">{s.personalText}</p>
        <Facts rows={s.personalFacts} />
        <div className="space-y-2.5">
          <Link href="/create-hampers/occasion" className={primaryButton}>
            {s.createHampers}
          </Link>
          <Link href="/quick-hampers" className={secondaryButton}>
            {s.quickHampers}
          </Link>
        </div>
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-bistre/15 pt-3 text-xs">
          <span className="text-bistre/70">{s.needAdvice}</span>
          <WaLink
            text={format(t.whatsapp.personal, { title })}
            context="Right Rail Personal Assist"
            mode="personal"
            itemId={postId}
            className="font-medium text-aloeswood underline underline-offset-4 hover:text-bistre"
          >
            {s.chat}
          </WaLink>
        </div>
      </div>

      <div className="rounded-xl border border-bistre/15 bg-white p-5">
        <h3 className="border-b border-bistre/15 pb-3 text-sm font-bold tracking-tight">{s.corporateTitle}</h3>
        <ul className="divide-y divide-bistre/15 text-xs">
          {s.corporateLinks.map(([label, href]) => (
            <li key={href}>
              <Link href={href} className="flex items-center justify-between gap-2 py-2.5 font-medium hover:text-aloeswood">
                <span>{label}</span>
                <span aria-hidden="true" className="text-bistre/50">→</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="my-4 border-y border-bistre/15 py-2.5 text-xs text-bistre/70">{s.corporateNote}</p>
        <div className="space-y-2.5">
          <WaLink
            text={format(t.whatsapp.corporate, { title })}
            context="Right Rail Corporate Desk"
            mode="corporate"
            itemId={postId}
            className={primaryButton}
          >
            {s.chat}
          </WaLink>
          <CatalogButton className={`${secondaryButton} w-full`}>{s.catalog}</CatalogButton>
        </div>
      </div>
    </aside>
  );
}

export function ArticleFaq({ id, items }: { id: string; items: { question: string; answer: string }[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby={id} className="mt-10">
      <h2 id={id} className="scroll-mt-[calc(var(--top-bar-h)+103px)] border-b border-bistre/15 pb-2 text-2xl font-bold leading-snug">
        {t.faqTitle}
      </h2>
      <dl className="divide-y divide-bistre/15 border-b border-bistre/15">
        {items.map((f) => (
          <div key={f.question} className="py-4">
            <dt className="text-sm font-bold">{f.question}</dt>
            <dd className="mt-1.5 text-sm leading-relaxed text-bistre/80">{f.answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function AuthorBox() {
  const a = t.authorBox;
  return (
    <div className="mt-8 flex flex-col justify-between gap-4 border-t border-bistre/15 pt-6 text-xs text-bistre/80 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3.5">
        <SkEmblem className="mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold text-bistre">{a.title}</div>
          <p className="max-w-xl leading-relaxed">{a.text}</p>
        </div>
      </div>
      <Link href="/create-hampers/occasion" className={`${secondaryButton} shrink-0`}>
        {a.cta}
      </Link>
    </div>
  );
}
