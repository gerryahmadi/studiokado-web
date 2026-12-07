"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { WordReveal } from "@/components/shared/reveal";
import { useI18n } from "@/i18n/client";
import { format } from "@/i18n/format";
import { hamperStepGroups, hamperSteps, type HamperStepKey } from "@/lib/hamper-data";
import { useHamper } from "@/lib/hamper-store";

// Page intro ("Let's Begin With The Perfect Box"), then "Step 2 of 4" with a progress line, the four
// steps, and under "Build your box" its three parts (box, items, card).
export function HamperHeader({ current }: { current: HamperStepKey }) {
  const t = useI18n().t.hamper;
  const { visit } = useHamper();
  const { eyebrow, title, description } = t.intro[current];
  const step = hamperSteps.find((s) => s.key === current)!;
  const groupIndex = hamperStepGroups.indexOf(step.group);
  const buildParts = hamperSteps.filter((s) => s.group === "build");
  const buildIndex = buildParts.findIndex((s) => s.key === current);

  // Remembered as the place to come back to. The first step doesn't count: it holds the
  // "continue your last box" offer, which visiting it must not answer.
  useEffect(() => {
    if (current !== "occasion") visit(current);
  }, [current, visit]);

  return (
    <div className="flex w-full flex-col items-center gap-10">
      <div className="flex max-w-[480px] flex-col items-center gap-3 text-center">
        <div className="flex flex-wrap items-baseline justify-center gap-2.5">
          {eyebrow && <span className="text-lg">{eyebrow}</span>}
          {title && <WordReveal as="h1" text={title} className="font-heading text-3xl md:text-4xl" />}
        </div>
        <WordReveal text={description} delay={0.3} stagger={0.02} className="text-sm" />
      </div>

      <nav aria-label={t.steps.progress} className="flex w-full max-w-[720px] flex-col gap-3">
        <div className="flex items-center justify-between gap-4 text-sm">
          <span className="font-medium">{format(t.steps.stepOf, { current: groupIndex + 1, total: hamperStepGroups.length })}</span>
          <span className="text-bistre/70">{t.steps[step.group]}</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-[#efe6d8]" aria-hidden>
          <div
            className="h-full rounded-full bg-[#b10000] transition-[width] duration-300"
            style={{
              // Inside "Build your box" the line also moves part by part.
              width: `${((groupIndex + (buildIndex >= 0 ? (buildIndex + 1) / (buildParts.length + 1) : 1)) / hamperStepGroups.length) * 100}%`,
            }}
          />
        </div>
        <ol className="grid grid-cols-4 gap-2 text-center text-xs sm:text-sm">
          {hamperStepGroups.map((group, i) => {
            const first = hamperSteps.find((s) => s.group === group)!;
            const done = i < groupIndex;
            const active = i === groupIndex;
            return (
              <li key={group}>
                <Link
                  href={first.href}
                  aria-current={active ? "step" : undefined}
                  className={`flex flex-col items-center gap-1 ${active ? "font-semibold" : done ? "" : "text-bistre/50"}`}
                >
                  <span
                    className={`grid size-6 place-items-center rounded-full border text-[11px] ${
                      done ? "border-[#b10000] bg-[#b10000] text-white" : active ? "border-[#b10000] text-[#b10000]" : "border-bistre/30"
                    }`}
                  >
                    {done ? <Check className="size-3.5" strokeWidth={2} /> : i + 1}
                  </span>
                  {t.steps[group]}
                </Link>
              </li>
            );
          })}
        </ol>
        {buildIndex >= 0 && (
          <ol className="flex items-center justify-center gap-2 text-sm" aria-label={t.steps.build}>
            {buildParts.map((s, i) => (
              <li key={s.key} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden className="text-bistre/30">·</span>}
                <Link
                  href={s.href}
                  aria-current={s.key === current ? "step" : undefined}
                  className={`rounded-full px-3 py-1 ${s.key === current ? "bg-bistre text-cream" : i < buildIndex ? "text-bistre" : "text-bistre/50"}`}
                >
                  {t.steps[s.key as "package" | "items" | "card"]}
                </Link>
              </li>
            ))}
          </ol>
        )}
      </nav>
    </div>
  );
}
