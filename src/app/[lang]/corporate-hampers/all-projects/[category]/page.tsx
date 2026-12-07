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
import { Reveal } from "@/components/shared/reveal";
import { format } from "@/i18n/format";
import { getDictionary, getLocale } from "@/i18n/server";
import {
  categoryCopy,
  categoryPageLive,
  corporateBriefHref,
  corporateContact,
  corporateHero,
  corporateProjectHref,
  getCorporateProjects,
  projectDetailBackHref,
  whatsappHref,
} from "@/lib/corporate-data";

// Category page of the corporate portfolio (Employee Appreciation, Company Anniversary, ...), at the old
// site's URL. Copy: corporate-categories.json, editable in the CMS (Pages > "Revamp - Projects: ...").
// Projects: the category's clients in the admin; the copy's project list picks the featured ones.

export async function generateMetadata({ params }: PageProps<"/[lang]/corporate-hampers/all-projects/[category]">): Promise<Metadata> {
  const [dictionary, { category }] = await Promise.all([getDictionary(), params]);
  const copy = categoryCopy(dictionary, category);
  if (!categoryPageLive(copy)) return {};
  return {
    title: `${copy.meta.title || copy.label} | ${dictionary.common.meta.titleSuffix}`,
    description: copy.meta.description || undefined,
  };
}

const button = "rounded-full px-6 py-3 text-base transition-opacity hover:opacity-90";

// "Budget — your per-package ..." -> bold label, then the explanation.
function Need({ text }: { text: string }) {
  const [label, ...rest] = text.split(" — ");
  return rest.length > 0 ? (
    <>
      <strong className="font-semibold">{label}</strong> — {rest.join(" — ")}
    </>
  ) : (
    text
  );
}

export default async function CorporateCategoryPage({ params }: PageProps<"/[lang]/corporate-hampers/all-projects/[category]">) {
  const [{ category: slug }, locale] = await Promise.all([params, getLocale()]);
  const [dictionary, data] = await Promise.all([getDictionary(locale), getCorporateProjects(locale)]);
  const copy = categoryCopy(dictionary, slug);
  const group = data.categories.find((c) => c.slug === slug);
  if (!categoryPageLive(copy) || !group) notFound();

  const { corporate, common } = dictionary;
  const t = corporate.category;
  const label = copy.label || group.title;
  const brief = corporateBriefHref(slug);
  const whatsapp = whatsappHref(data.whatsapp, format(t.whatsappMessage, { category: label }));

  const bySlug = new Map(group.projects.map((p) => [p.slug, p]));
  const featured = copy.projects.items.map((item) => ({ ...item, project: bySlug.get(item.slug) ?? null }));
  const featuredSlugs = new Set(featured.map((f) => f.slug));
  const others = group.projects.filter((p) => !featuredSlugs.has(p.slug));
  const heroImage = featured.find((f) => f.project?.image)?.project?.image ?? group.projects.find((p) => p.image)?.image ?? data.hero_image ?? corporateHero.image;

  return (
    <SiteShell>
      <div className="bg-[#fbf8f4] px-5">
        <div className="mx-auto flex max-w-[1040px] flex-col gap-16 pb-20 pt-[calc(var(--top-bar-h)+123px)]">
          {/* Hero */}
          <section className="flex flex-col gap-4">
            <Breadcrumb
              items={[
                { label: t.breadcrumb.home, href: "/" },
                { label: t.breadcrumb.corporate, href: "/corporate-gift" },
                { label: t.breadcrumb.projects, href: projectDetailBackHref },
                { label },
              ]}
            />
            <h1 className="font-heading text-3xl leading-tight md:text-5xl">{copy.hero.title || label}</h1>
            {copy.hero.tagline && <p className="text-lg text-aloeswood md:text-xl">{copy.hero.tagline}</p>}
            {copy.hero.intro && <p className="max-w-[860px] text-base leading-relaxed">{copy.hero.intro}</p>}
            {copy.hero.cta && (
              <Link href={brief} className={`${button} mt-1 w-fit bg-bistre text-cream`}>
                {copy.hero.cta}
              </Link>
            )}
            <div className="relative mt-4 h-[260px] overflow-hidden rounded-lg bg-ivory md:h-[380px]">
              <Image src={heroImage} alt={copy.hero.imageAlt || label} fill priority sizes="(min-width: 1040px) 1040px, 100vw" className="object-cover" />
            </div>
          </section>

          {copy.tailored.title && (
            <section className="flex flex-col gap-4">
              <h2 className="font-heading text-2xl md:text-3xl">{copy.tailored.title}</h2>
              {copy.tailored.paragraphs.map((text) => (
                <p key={text} className="text-base leading-relaxed">
                  {text}
                </p>
              ))}
            </section>
          )}

          {copy.ideas.items.length > 0 && (
            <section className="flex flex-col gap-6">
              <h2 className="font-heading text-2xl md:text-3xl">{copy.ideas.title}</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {copy.ideas.items.map((idea, i) => (
                  <Reveal key={idea.title} delay={i * 0.08} className="rounded-lg border border-[#e3d5bd] bg-white p-6">
                    <h3 className="mb-2 font-heading text-xl">{idea.title}</h3>
                    <p className="text-base leading-relaxed">{idea.text}</p>
                  </Reveal>
                ))}
              </div>
            </section>
          )}

          {featured.length > 0 && (
            <section className="flex flex-col gap-6">
              <h2 className="font-heading text-2xl md:text-3xl">{copy.projects.title}</h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {featured.map((f, i) => {
                  const href = f.project ? corporateProjectHref(f.project.slug) : null;
                  return (
                    <Reveal key={f.slug} delay={(i % 3) * 0.08} className="flex flex-col overflow-hidden rounded-lg border border-[#e3d5bd] bg-white">
                      <div className="relative aspect-[4/3] bg-ivory">
                        {f.project?.image && (
                          <Image src={f.project.image} alt={f.imageAlt || f.name} fill sizes="(min-width: 1024px) 340px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                        )}
                      </div>
                      <div className="flex flex-1 flex-col gap-3 p-5">
                        <h3 className="font-heading text-xl">{f.name}</h3>
                        <p className="flex-1 whitespace-pre-line text-sm leading-relaxed">{f.text}</p>
                        {href && (
                          <Link href={href} className="w-fit text-sm font-medium text-aloeswood underline underline-offset-4 hover:text-bistre">
                            {t.viewProject}
                          </Link>
                        )}
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </section>
          )}

          {others.length > 0 && (
            <ScrollRow title={featured.length > 0 ? t.moreProjects : label} labels={common.carousel}>
              {others.map((p) => (
                <ProjectCard key={p.slug} project={p} className="w-[220px] shrink-0 md:w-[calc(25%-12px)]" />
              ))}
            </ScrollRow>
          )}

          {copy.needs.items.length > 0 && (
            <section className="flex flex-col gap-4 rounded-xl border border-[#e3d5bd] bg-[#fdf6ec] p-6 md:p-10">
              <h2 className="font-heading text-2xl md:text-3xl">{copy.needs.title}</h2>
              {copy.needs.lead && <p className="text-base">{copy.needs.lead}</p>}
              <ul className="flex list-disc flex-col gap-2 pl-6 text-base leading-relaxed marker:text-aloeswood">
                {copy.needs.items.map((need) => (
                  <li key={need}>
                    <Need text={need} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {copy.steps.items.length > 0 && (
            <section className="flex flex-col gap-6">
              <h2 className="font-heading text-2xl md:text-3xl">{copy.steps.title}</h2>
              <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {copy.steps.items.map((step, i) => (
                  <li key={step.title} className="flex flex-col gap-2 rounded-lg bg-[#efe6d8] p-5">
                    <span className="font-heading text-3xl text-aloeswood">{i + 1}</span>
                    <h3 className="font-semibold">{step.title}</h3>
                    <p className="text-sm leading-relaxed">{step.text}</p>
                  </li>
                ))}
              </ol>
              {copy.steps.cta && (
                <Link href={brief} className={`${button} w-fit bg-bistre text-cream`}>
                  {copy.steps.cta}
                </Link>
              )}
            </section>
          )}

          <CorporateFaq title={copy.faq.title} items={copy.faq.items} />

          <CorporateCtaBanner
            title={copy.closing.title || copy.detailCta.title}
            text={copy.closing.text || copy.detailCta.text}
            primary={{ label: copy.closing.cta || corporate.projectDetail.requestQuote, href: brief }}
            whatsapp={{ label: t.whatsapp, href: whatsapp }}
            footer={
              <>
                {t.email}:{" "}
                <a href={`mailto:${corporateContact.email}`} className="underline underline-offset-4">
                  {corporateContact.email}
                </a>
                {" · "}
                {t.whatsappLabel}:{" "}
                <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                  {corporateContact.whatsapp}
                </a>
              </>
            }
          />
        </div>
      </div>
    </SiteShell>
  );
}
