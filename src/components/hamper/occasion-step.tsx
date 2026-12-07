"use client";

import {
  Baby,
  Cake,
  Check,
  Gem,
  GraduationCap,
  Heart,
  Moon,
  Sparkles,
  TreePine,
  type LucideIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useI18n } from "@/i18n/client";
import { hamperOccasions, hamperRecipients, hamperStepHref, type HamperOccasion } from "@/lib/hamper-data";
import { useHamper } from "@/lib/hamper-store";
import { cn } from "@/lib/utils";
import { HamperHeader } from "./hamper-header";

const icons: Record<HamperOccasion, LucideIcon> = {
  birthday: Cake,
  wedding: Gem,
  baby: Baby,
  graduation: GraduationCap,
  eid: Moon,
  christmas: TreePine,
  thanks: Heart,
  justBecause: Sparkles,
};

// Step 1: the occasion (one card) and who receives the box (chips, optional). The occasion picks the
// products shown first on the items step and the message ideas on the card step.
export function OccasionStep() {
  const router = useRouter();
  const { t: messages } = useI18n();
  const t = messages.hamper;
  const hamper = useHamper();
  const { occasion, recipients, resumable, step } = hamper;
  const [showError, setShowError] = useState(false);

  return (
    <div className="flex flex-col items-center gap-10">
      <HamperHeader current="occasion" />

      {resumable && (
        <div className="flex w-full max-w-[720px] flex-col gap-3 rounded-xl border border-[#e3d5bd] bg-[#fdf6ec] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold">{t.resume.title}</p>
            <p className="text-sm text-bistre/70">{t.resume.text}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => {
                hamper.resume();
                router.push(hamperStepHref(step));
              }}
              className="rounded-full bg-[#690000] px-5 py-2.5 text-sm text-white"
            >
              {t.resume.continue}
            </button>
            <button type="button" onClick={hamper.reset} className="rounded-full border border-bistre/30 px-5 py-2.5 text-sm">
              {t.resume.restart}
            </button>
          </div>
        </div>
      )}

      <div className="flex w-full max-w-[720px] flex-col gap-10">
        <fieldset className="flex flex-col gap-4">
          <legend className="mb-4 text-lg font-medium">{t.occasion.occasionLabel}</legend>
          <div role="radiogroup" aria-label={t.occasion.occasionLabel} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {hamperOccasions.map(({ key }) => {
              const Icon = icons[key];
              const selected = occasion === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    hamper.setOccasion(key);
                    setShowError(false);
                  }}
                  className={cn(
                    "relative flex min-h-[104px] flex-col items-start justify-between gap-3 rounded-xl border p-4 text-left transition-colors",
                    selected ? "border-[#b10000] bg-[#fdf1ef] shadow-[inset_0_0_0_1px_#b10000]" : "border-bistre/15 bg-white hover:border-bistre/40",
                  )}
                >
                  <Icon className="size-7 text-[#ce6a47]" strokeWidth={1.5} />
                  <span className="pr-5 text-sm font-medium leading-snug sm:text-base">{t.occasion.options[key]}</span>
                  {selected && (
                    <span className="absolute right-3 top-3 grid size-5 place-items-center rounded-full bg-[#b10000] text-white">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 flex flex-wrap items-baseline gap-x-2 text-lg font-medium">
            {t.occasion.recipientsLabel}
            <span className="text-sm font-normal text-bistre/60">{t.occasion.recipientsHint}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {hamperRecipients.map((key) => {
              const selected = recipients.includes(key);
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => hamper.setRecipients(selected ? recipients.filter((r) => r !== key) : [...recipients, key])}
                  className={cn(
                    "flex min-h-11 items-center gap-1.5 rounded-full border px-4 py-2 text-sm transition-colors",
                    selected ? "border-bistre bg-bistre text-cream" : "border-bistre/25 bg-white hover:border-bistre/60",
                  )}
                >
                  {selected && <Check className="size-3.5" strokeWidth={2.5} />}
                  {t.occasion.recipients[key]}
                </button>
              );
            })}
          </div>
        </fieldset>

        {showError && !occasion && (
          <p role="alert" className="text-sm text-[#b10000]">
            {t.occasion.required}
          </p>
        )}

        <button
          type="button"
          onClick={() => (occasion ? router.push(hamperStepHref("package")) : setShowError(true))}
          className="h-14 w-full rounded-full bg-[#690000] text-base text-white transition-opacity hover:opacity-90 sm:w-auto sm:self-end sm:px-12"
        >
          {t.occasion.next} →
        </button>
      </div>
    </div>
  );
}
