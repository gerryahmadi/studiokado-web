import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CorporateCtaBanner } from "@/components/corporate/corporate-cta-banner";
import { CorporateFaq } from "@/components/corporate/corporate-faq";
import { ProjectCard } from "@/components/corporate/project-card";
import { ScrollRow } from "@/components/corporate/scroll-row";
import { SiteShell } from "@/components/layout/site-shell";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { format } from "@/i18n/format";
import { getDictionary, getLocale } from "@/i18n/server";
import {
  categoryCopy,
  categoryPageLive,
  corporateBriefHref,
  corporateCategoryHref,
  getCorporateProject,
  projectDetailBackHref,
  whatsappHref,
} from "@/lib/corporate-data";
import { splitProjectContent } from "@/lib/project-content";

export async function generateMetadata({ params }: PageProps<"/[lang]/corporate-gift/projects/[slug]">): Promise<Metadata> {
  const [project, { corporate, common }] = await Promise.all([getCorporateProject((await params).slug, await getLocale()), getDictionary()]);
  if (!project) return {};
  return {
    title: `${format(corporate.meta.projectTitle, { project: project.meta.title })} | ${common.meta.titleSuffix}`,
    description: project.meta.description ?? project.subtitle ?? undefined,
  };
}

const button = "rounded-full px-6 py-3 text-base transition-opacity hover:opacity-90";

export default async function CorporateProjectDetailPage({ params }: PageProps<"/[lang]/corporate-gift/projects/[slug]">) {
  const [p, dictionary] = await Promise.all([getCorporateProject((await params).slug, await getLocale()), getDictionary()]);
  if (!p) notFound();
  const { corporate, common } = dictionary;
  const t = corporate.projectDetail;
  const category = categoryCopy(dictionary, p.category_slug);
  const categoryLabel = category?.label || p.category;

  const briefHref = corporateBriefHref(p.category_slug);
  const whatsapp = whatsappHref(p.whatsapp, format(t.whatsappMessage, { project: p.title }));
  const meta = [p.date && format(t.completed, { date: p.date }), p.location, t.by].filter(Boolean).join(" · ");

  const details = [
    [t.details.client, p.details.client],
    [t.details.occasion, p.details.occasion],
    [t.details.giftSet, p.details.gift_set],
    [t.details.services, p.details.services],
  ].filter((row): row is [string, string] => Boolean(row[1]));

  const hasNewContent = Boolean(p.about || p.content);
  const faq = p.faq.length > 0 ? p.faq : (category?.faq.items ?? []);
  const [mainImage, ...sideImages] = p.images;
  const contentSections = p.content ? splitProjectContent(p.content) : [];

  return (
    <SiteShell>
      <div className="bg-[#fbf8f4] px-5">
        <article className="mx-auto flex max-w-[1040px] flex-col gap-12 pb-20 pt-[calc(var(--top-bar-h)+123px)]">
          {/* Heading */}
          <header className="flex flex-col gap-4">
            <Breadcrumb
              items={[
                { label: t.breadcrumb.home, href: "/" },
                { label: t.breadcrumb.corporate, href: "/corporate-gift" },
                { label: t.breadcrumb.projects, href: projectDetailBackHref },
                { label: p.title },
              ]}
            />
            {categoryLabel && (
              <p className="text-sm uppercase tracking-[0.14em] text-aloeswood">
                {categoryPageLive(category) && p.category_slug ? (
                  <Link href={corporateCategoryHref(p.category_slug)} className="hover:underline">
                    {format(t.eyebrow, { category: categoryLabel })}
                  </Link>
                ) : (
                  format(t.eyebrow, { category: categoryLabel })
                )}
              </p>
            )}
            <h1 className="font-heading text-3xl leading-tight md:text-5xl">{p.heading}</h1>
            {p.subtitle && <p className="max-w-[820px] text-lg leading-relaxed">{p.subtitle}</p>}
            <p className="text-sm text-aloeswood">{meta}</p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href={briefHref} className={`${button} bg-bistre text-cream`}>
                {t.requestQuote}
              </Link>
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={`${button} bg-[#25d366] text-[#07331a]`}>
                {t.whatsapp}
              </a>
            </div>
          </header>

          {/* Gallery: one large photo, up to two beside it */}
          {mainImage && (
            <div className={`grid gap-3 ${sideImages.length > 0 ? "md:grid-cols-[2fr_1fr]" : ""}`}>
              <div className="relative h-[320px] overflow-hidden rounded-lg bg-ivory md:h-[460px]">
                <Image src={mainImage} alt={p.heading} fill priority sizes="(min-width: 768px) 700px, 100vw" className="object-cover" />
              </div>
              {sideImages.length > 0 && (
                <div className="grid grid-cols-2 gap-3 md:grid-cols-1 md:grid-rows-2">
                  {sideImages.slice(0, 2).map((src, i) => (
                    <div key={src} className={`relative h-[160px] overflow-hidden rounded-lg bg-ivory md:h-auto ${sideImages.length === 1 ? "col-span-2 md:row-span-2" : ""}`}>
                      <Image src={src} alt={`${p.heading} ${i + 2}`} fill sizes="(min-width: 768px) 340px, 50vw" className="object-cover" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {details.length > 0 && (
            <section className="rounded-xl border border-[#e3d5bd] bg-[#fdf6ec] p-6 md:p-8">
              <h2 className="mb-4 font-heading text-2xl">{t.detailsTitle}</h2>
              <dl className="divide-y divide-[#e3d5bd]">
                {details.map(([label, value]) => (
                  <div key={label} className="grid gap-1 py-3 sm:grid-cols-[180px_1fr] sm:gap-6">
                    <dt className="font-semibold">{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {hasNewContent ? (
            <>
              {/* Admin-authored HTML, rendered unescaped like the Laravel blade view. */}
              {p.about && (
                <section className="flex flex-col gap-4">
                  <h2 className="font-heading text-2xl md:text-3xl">{t.aboutTitle}</h2>
                  <div className="article-content" dangerouslySetInnerHTML={{ __html: p.about }} />
                </section>
              )}
              {contentSections.map((section, i) => (
                <section key={i} className="flex flex-col gap-6">
                  {section.title && <h2 className="font-heading text-2xl md:text-3xl" dangerouslySetInnerHTML={{ __html: section.title }} />}
                  {section.intro && <div className="article-content project-content" dangerouslySetInnerHTML={{ __html: section.intro }} />}
                  {section.items.length > 0 &&
                    (i === 0 ? (
                      // What's inside: one card per item.
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {section.items.map((item, j) => (
                          <div key={j} className="flex flex-col overflow-hidden rounded-xl border border-[#e3d5bd] bg-white">
                            {item.image && (
                              // Admin-uploaded image from the rich-text editor; any host, so not next/image.
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={item.image} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
                            )}
                            <div className="flex flex-col gap-2 p-5">
                              <h3 className="font-heading text-lg" dangerouslySetInnerHTML={{ __html: item.title }} />
                              {item.html && <div className="article-content text-sm" dangerouslySetInnerHTML={{ __html: item.html }} />}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      // How the project ran: one step per item.
                      <ol className="flex flex-col gap-3">
                        {section.items.map((item, j) => (
                          <li key={j} className="rounded-xl border-l-4 border-bistre bg-white px-5 py-4">
                            <h3 className="font-semibold" dangerouslySetInnerHTML={{ __html: item.title }} />
                            {item.html && <div className="article-content mt-1" dangerouslySetInnerHTML={{ __html: item.html }} />}
                          </li>
                        ))}
                      </ol>
                    ))}
                  {i === 0 && (
                    <Link href={briefHref} className={`${button} w-fit bg-bistre text-cream`}>
                      {t.planCta}
                    </Link>
                  )}
                </section>
              ))}
            </>
          ) : (
            p.sections.map((s, i) => (
              <section key={i} className="flex flex-col gap-5">
                {s.title && <h2 className="font-heading text-2xl md:text-3xl">{s.title}</h2>}
                {s.html && <div className="article-content" dangerouslySetInnerHTML={{ __html: s.html }} />}
                {s.image && (
                  <div className="relative h-[420px] overflow-hidden rounded-lg">
                    <Image src={s.image} alt={p.heading} fill sizes="(min-width: 1040px) 1040px, 100vw" className="object-cover" />
                  </div>
                )}
              </section>
            ))
          )}

          <CorporateFaq
            title={categoryLabel ? format(t.faqTitle, { category: categoryLabel }) : t.faqTitleGeneric}
            items={faq}
          />

          <CorporateCtaBanner
            title={p.cta.title || category?.detailCta.title || t.ctaTitle}
            text={p.cta.text || category?.detailCta.text || t.ctaText}
            primary={{ label: t.requestQuote, href: briefHref }}
            whatsapp={{ label: t.whatsapp, href: whatsapp }}
          />

          {p.related.length > 0 && (
            <ScrollRow title={t.related} labels={common.carousel} headingClassName="font-heading text-2xl md:text-3xl">
              {p.related.map((r) => (
                <ProjectCard key={r.slug} project={r} className="w-[220px] shrink-0 md:w-[calc(25%-12px)]" />
              ))}
            </ScrollRow>
          )}
        </article>
      </div>
    </SiteShell>
  );
}
