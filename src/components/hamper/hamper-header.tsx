"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { Fragment, useEffect } from "react";
import { WordReveal } from "@/components/shared/reveal";
import { useI18n } from "@/i18n/client";
import { hamperSteps, type HamperStepKey } from "@/lib/hamper-data";
import { useHamper } from "@/lib/hamper-store";

// Framer's wizard header: the page intro ("Let's Begin With" + red "The Perfect Box"), then the four steps
// (Packaging, Items, Card, Review) joined by short lines; done steps get a check, the current one a ring.
export function HamperHeader({ current }: { current: HamperStepKey }) {
  const t = useI18n().t.hamper;
  const { visit } = useHamper();
  const { eyebrow, title, description } = t.intro[current];
  const currentIndex = hamperSteps.findIndex((s) => s.key === current);

  // Remembered as the place to come back to. The first step doesn't count: it holds the
  // "continue your last box" offer, which visiting it must not answer.
  useEffect(() => {
    if (current !== "package") visit(current);
  }, [current, visit]);

  return (
    <div className="flex w-full flex-col items-center gap-10">
      <div className="flex max-w-[520px] flex-col items-center gap-5 text-center">
        <div className="flex flex-wrap items-baseline justify-center gap-2.5">
          {eyebrow && <span className="text-sm">{eyebrow}</span>}
          {title && <WordReveal as="h1" text={title} className="font-heading text-2xl text-[#b10000] md:text-[28px]" />}
        </div>
        <WordReveal text={description} delay={0.3} stagger={0.02} className="text-lg leading-relaxed" />
      </div>

      <nav aria-label={t.steps.progress}>
        <ol className="flex items-center gap-2 text-sm sm:gap-5">
          {hamperSteps.map((step, i) => {
            const done = i < currentIndex;
            const active = i === currentIndex;
            return (
              <Fragment key={step.key}>
                {i > 0 && (
                  <li aria-hidden className={`h-[3px] w-4 rounded-full sm:w-8 ${i <= currentIndex ? "bg-[#b10000]" : "bg-[#d9d9d9]"}`} />
                )}
                <li>
                  <Link
                    href={step.href}
                    aria-current={active ? "step" : undefined}
                    className={`flex items-center gap-2 ${done || active ? "font-medium text-[#b10000]" : "text-bistre"}`}
                  >
                    <span
                      className={`grid size-6 place-items-center rounded-full border ${
                        done ? "border-[#b10000] bg-[#b10000] text-white" : active ? "border-[#b10000]" : "border-[#d9d9d9]"
                      }`}
                    >
                      {done && <Check className="size-3.5" strokeWidth={2.5} />}
                    </span>
                    {t.steps[step.key]}
                  </Link>
                </li>
              </Fragment>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
