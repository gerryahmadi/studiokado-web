import type { Metadata } from "next";
import Link from "next/link";
import { BriefForm } from "@/components/corporate/brief-form";
import { SiteShell } from "@/components/layout/site-shell";
import { getDictionary, getLocale } from "@/i18n/server";
import { isOccasion } from "@/lib/brief-data";
import { getCorporateProjects, liveCategorySlugs } from "@/lib/corporate-data";

export async function generateMetadata(): Promise<Metadata> {
  const { brief, common } = await getDictionary();
  return { title: `${brief.meta.title} | ${common.meta.titleSuffix}`, description: brief.meta.description };
}

export default async function CorporateBriefPage({ searchParams }: PageProps<"/[lang]/corporate-gift/brief">) {
  const [{ occasion }, dictionary, projects] = await Promise.all([
    searchParams,
    getDictionary(),
    getLocale().then((locale) => getCorporateProjects(locale).catch(() => null)),
  ]);
  const { brief, corporate } = dictionary;
  const preset = typeof occasion === "string" && isOccasion(occasion) ? occasion : null;

  return (
    <SiteShell>
      <div className="bg-[#faf6f0] px-5 pb-32 pt-[calc(var(--top-bar-h)+48px)] text-bistre lg:pb-20">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
          <nav aria-label="Breadcrumb" className="text-sm text-bistre/60">
            <Link href="/" className="hover:underline">
              {corporate.projectDetail.breadcrumb.home}
            </Link>
            {" / "}
            <Link href="/corporate-gift" className="hover:underline">
              {corporate.projectDetail.breadcrumb.corporate}
            </Link>
            {" / "}
            <span aria-current="page">{brief.title}</span>
          </nav>
          <header className="flex max-w-[760px] flex-col gap-3">
            <h1 className="font-heading text-4xl md:text-5xl">{brief.title}</h1>
            <p className="text-lg leading-relaxed text-bistre/80">{brief.intro}</p>
          </header>
          <BriefForm t={brief} occasion={preset} whatsapp={projects?.whatsapp ?? null} liveCategories={liveCategorySlugs(dictionary)} />
        </div>
      </div>
    </SiteShell>
  );
}
