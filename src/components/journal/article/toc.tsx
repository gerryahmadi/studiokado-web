"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { format } from "@/i18n/format";
import { journalArticle, type TocItem } from "@/lib/journal-article";
import { useReadProgress } from "./reading-progress";

const t = journalArticle;

// Id of the heading the reader is in: the last one that has scrolled past the top third of the window.
function useActiveHeading(items: TocItem[]) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const headings = items.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => !!el);
    if (headings.length === 0) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight / 3;
      let current: string | null = null;
      for (const h of headings) if (h.getBoundingClientRect().top <= line) current = h.id;
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
    };
  }, [items]);

  return active;
}

// Smooth-scrolls to the heading (its scroll-margin-top clears the fixed navbar) and updates the URL hash
// without the instant jump of a plain anchor. Jumps instantly for visitors who prefer reduced motion.
function scrollToHeading(e: React.MouseEvent<HTMLAnchorElement>, id: string) {
  const target = document.getElementById(id);
  if (!target || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  history.replaceState(null, "", `#${id}`);
}

// Left rail (xl and up): sticky list with scrollspy and "x% read"; the share bar goes in `children`.
export function TocRail({ items, children }: { items: TocItem[]; children?: React.ReactNode }) {
  const percent = useReadProgress();
  const active = useActiveHeading(items);

  return (
    <aside aria-label={t.tocTitle} className="sticky top-[calc(var(--top-bar-h)+99px)] flex max-h-[calc(100vh-123px-var(--top-bar-h))] flex-col">
      <div className="mb-3 flex items-baseline justify-between gap-2 border-b border-bistre/15 pb-3 text-xs">
        <span className="font-semibold">{t.tocTitle}</span>
        <span className="text-bistre/70 tabular-nums">{format(t.tocRead, { percent })}</span>
      </div>
      {items.length > 0 && (
        <nav className="custom-scrollbar flex-1 space-y-0.5 overflow-y-auto border-l border-bistre/15 text-xs leading-snug">
          {items.map((item) => {
            const isActive = item.id === active;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => scrollToHeading(e, item.id)}
                aria-current={isActive ? "location" : undefined}
                className={`-ml-px block rounded-r-md border-l py-1.5 pr-2.5 transition-colors ${
                  item.level === 3 ? "pl-5" : "pl-3"
                } ${
                  isActive
                    ? "border-aloeswood bg-cream font-medium text-bistre"
                    : "border-transparent text-bistre/70 hover:text-bistre"
                }`}
              >
                {item.title}
              </a>
            );
          })}
        </nav>
      )}
      {children}
    </aside>
  );
}

// Below xl: a collapsible list above the article.
export function TocDropdown({ items }: { items: TocItem[] }) {
  if (items.length === 0) return null;
  return (
    <details className="group my-6 rounded-xl border border-bistre/15 bg-cream px-4 py-3.5 xl:hidden">
      <summary className="flex list-none items-center justify-between text-xs font-semibold [&::-webkit-details-marker]:hidden">
        <span>{t.tocMobileTitle}</span>
        <ChevronDown className="size-4 text-bistre/70 transition-transform group-open:rotate-180" strokeWidth={1.75} />
      </summary>
      <nav className="mt-2.5 space-y-1.5 border-t border-bistre/15 pt-3 text-xs text-bistre/80">
        {items.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            onClick={(e) => {
              // Fold the list away first: collapsing it mid-scroll would shift the heading and miss the target.
              e.currentTarget.closest("details")?.removeAttribute("open");
              scrollToHeading(e, item.id);
            }}
            className={`block py-1 hover:text-aloeswood ${item.level === 3 ? "pl-3 text-bistre/70" : ""}`}
          >
            {item.title}
          </a>
        ))}
      </nav>
    </details>
  );
}
