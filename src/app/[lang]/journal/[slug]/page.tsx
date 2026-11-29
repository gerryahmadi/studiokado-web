import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { redirect } from "next/navigation";
import { ArticleCardDetailed } from "@/components/journal/article-cards";
import { CatalogModal, MobileDock } from "@/components/journal/article/actions";
import { ARTICLE_BODY_ID, ReadingProgress } from "@/components/journal/article/reading-progress";
import {
  ArticleFaq,
  ArticleMeta,
  ArticleTopRow,
  AuthorBox,
  ConversionSidebar,
  KeyTakeaways,
  ProductCard,
} from "@/components/journal/article/sections";
import { ShareFooter, ShareRail } from "@/components/journal/article/share";
import { Showcase } from "@/components/journal/article/showcase";
import { TocDropdown, TocRail } from "@/components/journal/article/toc";
import { SiteShell } from "@/components/layout/site-shell";
import { Reveal, WordReveal } from "@/components/shared/reveal";
import { getCorporateLanding, type CorporateProject } from "@/lib/corporate-data";
import { readingMinutes, splitForCards, withHeadingIds, type TocItem } from "@/lib/journal-article";
import { getJournalPost, journalHref, journalPage } from "@/lib/journal-data";

const FAQ_ID = "faq";

// Absolute URLs for structured data. Env SITE_URL overrides (e.g. the revamp staging domain).
const SITE_URL = (process.env.SITE_URL ?? "https://studiokado.co.id").replace(/\/+$/, "");

// Same as Laravel's JournalController@show: unknown slugs go back to the journal index.
async function loadPost(slug: string) {
  const data = await getJournalPost(slug);
  if (!data) redirect("/journal");
  return data;
}

// The portfolio strip is extra: an outage of the corporate API must not take the article down.
async function loadProjects(): Promise<CorporateProject[]> {
  try {
    return (await getCorporateLanding("en")).featured_projects.slice(0, 6);
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: PageProps<"/[lang]/journal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await getJournalPost(slug);
  if (!data) return {};
  const { meta, cover_image } = data.post;
  return {
    title: `${meta.title} | Studiokado`,
    description: meta.description ?? undefined,
    openGraph: cover_image ? { images: [cover_image], type: "article" } : { type: "article" },
  };
}

export default async function JournalArticlePage({ params }: PageProps<"/[lang]/journal/[slug]">) {
  const { slug } = await params;
  const [{ post, other_posts, products }, projects] = await Promise.all([loadPost(slug), loadProjects()]);

  const takeaways = post.key_takeaways ?? [];
  const faqs = post.faqs ?? [];
  const { html, toc: headings } = withHeadingIds(post.content ?? "", [FAQ_ID, "key-takeaways-heading"]);
  const toc: TocItem[] = faqs.length ? [...headings, { id: FAQ_ID, title: "FAQ", level: 2 }] : headings;
  const minutes = post.reading_minutes ?? readingMinutes(html);
  // Gift box cards go between article sections; any that don't find a slot follow the article.
  const parts = splitForCards(html, products.length);
  const leftover = products.slice(parts.length - 1);
  // 16:10 in the reading column: the 4:3 cover crops better than the 11:3 header strip.
  const image = post.cover_image ?? post.header_image;

  const url = `${SITE_URL}${journalHref(post.slug)}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title,
      description: post.meta.description ?? undefined,
      image: image ?? undefined,
      datePublished: post.published_at ?? undefined,
      dateModified: post.updated_at ?? undefined,
      mainEntityOfPage: url,
      author: { "@type": "Organization", name: "Studiokado", url: SITE_URL },
      publisher: { "@type": "Organization", name: "PT Studio Kado Indonesia", url: SITE_URL },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { name: "Home", item: SITE_URL },
        { name: "Journal", item: `${SITE_URL}/journal` },
        { name: post.title, item: url },
      ].map((c, i) => ({ "@type": "ListItem", position: i + 1, ...c })),
    },
    ...(faqs.length
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.question,
              acceptedAnswer: { "@type": "Answer", text: f.answer },
            })),
          },
        ]
      : []),
  ];

  return (
    <SiteShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ReadingProgress />

      <div className="bg-white px-5 pt-[calc(var(--top-bar-h)+113px)]">
        <div className="mx-auto max-w-[1340px] md:px-8">
          <ArticleTopRow title={post.title} category={post.category} />
          <header className="max-w-[820px]">
            <h1 className="text-2xl leading-[1.24] font-bold tracking-[-0.02em] text-balance sm:text-3xl lg:text-[34px]">{post.title}</h1>
            {post.excerpt && <p className="mt-4 max-w-[64ch] text-base leading-relaxed text-bistre/80 sm:text-lg">{post.excerpt}</p>}
            <ArticleMeta postId={post.id} title={post.title} category={post.category} minutes={minutes} updatedAt={post.updated_at} />
          </header>
        </div>

        {/* 3 columns from xl (TOC | article | sidebar), 2 from lg, stacked below. */}
        <div className="mx-auto grid max-w-[1340px] grid-cols-1 items-start justify-between gap-8 py-8 md:px-8 md:py-10 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[220px_minmax(0,1fr)_300px] xl:gap-10 2xl:grid-cols-[236px_minmax(0,700px)_324px]">
          <div className="hidden xl:block xl:self-stretch">
            <TocRail items={toc}>
              <ShareRail title={post.title} itemId={post.id} />
            </TocRail>
          </div>

          <div className="min-w-0 max-w-[700px]">
            {image && (
              <figure className="mb-8 overflow-hidden rounded-xl border border-bistre/15 bg-[#fef9f7]">
                <div className="relative aspect-[16/10] w-full">
                  <Image src={image} alt={post.title} fill priority sizes="(min-width: 1280px) 700px, (min-width: 1024px) 60vw, 100vw" className="object-cover" />
                </div>
              </figure>
            )}

            <KeyTakeaways items={takeaways} />
            <TocDropdown items={toc} />

            <div id={ARTICLE_BODY_ID}>
              {parts.map((part, i) => (
                <Fragment key={i}>
                  {/* Admin-authored HTML, rendered unescaped like the Laravel blade view. */}
                  <div className="article-content" dangerouslySetInnerHTML={{ __html: part }} />
                  {i < parts.length - 1 && <ProductCard product={products[i]} />}
                </Fragment>
              ))}
              {leftover.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
              <ArticleFaq id={FAQ_ID} items={faqs} />
            </div>

            <ShareFooter title={post.title} itemId={post.id} />
            <AuthorBox />
          </div>

          <ConversionSidebar postId={post.id} title={post.title} />
        </div>
      </div>

      {projects.length > 0 && <Showcase projects={projects} />}

      {other_posts.length > 0 && (
        <section className="border-t border-bistre/15 bg-[#fef9f7] px-5 py-16 md:py-24">
          <div className="mx-auto flex max-w-[1340px] flex-col gap-8 md:gap-10 md:px-8">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <WordReveal
                as="h2"
                text={journalPage.alsoLike}
                className="font-heading text-2xl leading-[1.2] font-normal tracking-[-0.02em] sm:text-[28px] lg:text-[32px]"
              />
              <Link href="/journal" className="text-sm font-medium text-aloeswood underline underline-offset-4 hover:text-bistre">
                {journalPage.showAll} →
              </Link>
            </div>
            <div className="grid gap-6 md:grid-cols-3 lg:gap-8">
              {other_posts.map((a, i) => (
                <Reveal key={a.id} delay={(i % 3) * 0.1}>
                  <ArticleCardDetailed article={a} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <MobileDock />
      <CatalogModal articleTitle={post.title} />
    </SiteShell>
  );
}
