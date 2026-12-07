"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { corporateProjectHref, type CorporateProject } from "@/lib/corporate-data";
import { journalArticle } from "@/lib/journal-article";

const t = journalArticle.showcase;

// "Creations & client portfolio": featured corporate projects from the CMS, filterable by category.
export function Showcase({ projects }: { projects: CorporateProject[] }) {
  const categories = [...new Set(projects.map((p) => p.category).filter(Boolean))];
  const tabs: string[] = [t.all, ...categories];
  const [active, setActive] = useState<string>(t.all);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const shown = active === t.all ? projects : projects.filter((p) => p.category === active);

  // Arrow keys move between tabs (ARIA tablist pattern).
  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (i + step + tabs.length) % tabs.length;
    setActive(tabs[next]);
    tabRefs.current[next]?.focus();
  };

  return (
    <section aria-labelledby="showcase-heading" className="border-t border-bistre/15 bg-white px-5 py-16 md:py-24">
      <div className="mx-auto max-w-[1340px] md:px-8">
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h2 id="showcase-heading" className="font-heading text-2xl leading-[1.2] font-normal tracking-[-0.02em] sm:text-[28px] lg:text-[32px]">
              {t.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-bistre/80 sm:text-base">{t.text}</p>
          </div>
          {categories.length > 1 && (
            <div role="tablist" aria-label={t.filterLabel} className="flex flex-wrap items-center gap-2">
              {tabs.map((tab, i) => {
                const selected = tab === active;
                return (
                  <button
                    key={tab}
                    ref={(el) => {
                      tabRefs.current[i] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActive(tab)}
                    onKeyDown={(e) => onKeyDown(e, i)}
                    className={`rounded-full border px-4 py-2 text-xs font-medium transition-colors ${
                      selected ? "border-aloeswood bg-aloeswood text-white" : "border-bistre/15 bg-cream text-bistre/80 hover:border-aloeswood"
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <p className="sr-only" aria-live="polite">
          {shown.length} projects
        </p>
        <div className="grid grid-cols-1 gap-x-7 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => (
            <article key={p.slug} className="group flex flex-col justify-between">
              <Link href={corporateProjectHref(p.slug)} className="relative mb-4 block aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#fef9f7]">
                {p.image && (
                  <Image
                    src={p.image}
                    alt={p.client}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                    className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                )}
              </Link>
              <h3 className="text-base leading-snug font-bold tracking-tight sm:text-lg">
                <Link href={corporateProjectHref(p.slug)} className="hover:text-aloeswood">
                  {p.client}
                </Link>
              </h3>
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-bistre/15 pt-3 text-xs">
                {p.category && <span className="rounded-full bg-ivory px-2.5 py-0.5 font-medium text-bistre/80">{p.category}</span>}
                <Link href={corporateProjectHref(p.slug)} className="ml-auto shrink-0 font-medium text-aloeswood underline underline-offset-4 hover:text-bistre">
                  {t.detail} <span aria-hidden="true">→</span>
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-end gap-2.5 border-t border-bistre/15 pt-6">
          <Link href="/create-hampers/occasion" className="rounded-full bg-aloeswood px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-bistre">
            {t.personalCta}
          </Link>
          <Link
            href="/corporate-gift/projects"
            className="rounded-full border border-bistre/25 bg-white px-5 py-2.5 text-xs font-medium transition-colors hover:border-aloeswood hover:text-aloeswood"
          >
            {t.corporateCta}
          </Link>
        </div>
      </div>
    </section>
  );
}
