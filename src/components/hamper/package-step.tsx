"use client";

import { Check } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Price } from "@/components/price";
import { useI18n } from "@/i18n/client";
import { format } from "@/i18n/format";
import { HAMPER_ITEMS_PATH, HAMPER_PLACEHOLDER_IMAGE, hamperStepHref, isSoldOut, type HamperBox } from "@/lib/hamper-data";
import { useHamper } from "@/lib/hamper-store";
import { cn } from "@/lib/utils";
import { HamperHeader } from "./hamper-header";

// Swatch for a box colour, matched on its name ("Broken White", "Posh Blue", ...); others get a neutral dot.
const swatches: [RegExp, string][] = [
  [/white|putih|ivory|cream/i, "#f3eee4"],
  [/black|hitam/i, "#2b2522"],
  [/blue|biru|navy/i, "#3c5a8a"],
  [/pink|rose|merah muda/i, "#e7b3b6"],
  [/green|hijau|sage/i, "#8ea58a"],
  [/red|merah/i, "#b23a3a"],
  [/brown|coklat|cokelat|kraft/i, "#8b5e3c"],
];
const swatch = (name: string) => swatches.find(([re]) => re.test(name))?.[1] ?? "#cfc6bb";

// Step 1, Packaging: the box. Boxes come as colour × size (each a packaging in the admin): pick a size card, then a
// colour chip. Sold-out combinations stay visible, marked, instead of disappearing.
export function PackageStep({ boxes }: { boxes: HamperBox[] }) {
  const router = useRouter();
  const hamper = useHamper();
  const { box: selected, selectBox, resumable, step } = hamper;
  const { t: messages } = useI18n();
  const t = messages.hamper.package;

  const sizes = useMemo(() => {
    const bySize = new Map<string, HamperBox[]>();
    for (const b of boxes) bySize.set(b.size, [...(bySize.get(b.size) ?? []), b]);
    return [...bySize.entries()]
      .map(([size, list]) => ({ size, boxes: list, price: Math.min(...list.map((b) => b.price)), capacity: Math.max(...list.map((b) => b.slot_capacity)) }))
      .sort((a, b) => a.capacity - b.capacity || a.price - b.price);
  }, [boxes]);
  const colors = useMemo(() => [...new Set(boxes.map((b) => b.name))], [boxes]);

  // The customer's pick on this page; until then the box already in the hamper (or the first one).
  const [pick, setPick] = useState<{ size: string; color: string } | null>(null);
  const size = pick?.size ?? selected?.size ?? sizes[0]?.size ?? "";
  const color = pick?.color ?? selected?.name ?? colors[0] ?? "";
  const boxFor = (s: string, c: string) => boxes.find((b) => b.size === s && b.name === c);
  const current = boxFor(size, color);

  // Choosing a size or colour selects that box right away when it is available.
  const choose = (s: string, c: string) => {
    setPick({ size: s, color: c });
    const box = boxFor(s, c);
    if (box && !isSoldOut(box)) selectBox(box);
  };

  return (
    <div className="flex flex-col items-center gap-10">
      <HamperHeader current="package" />

      {resumable && (
        <div className="flex w-full max-w-[960px] flex-col gap-3 rounded-xl border border-[#e3d5bd] bg-[#fdf6ec] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold">{messages.hamper.resume.title}</p>
            <p className="text-sm text-bistre/70">{messages.hamper.resume.text}</p>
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
              {messages.hamper.resume.continue}
            </button>
            <button type="button" onClick={hamper.reset} className="rounded-full border border-bistre/30 px-5 py-2.5 text-sm">
              {messages.hamper.resume.restart}
            </button>
          </div>
        </div>
      )}

      <div className="flex w-full max-w-[960px] flex-col gap-10">
        <fieldset className="flex flex-col gap-4">
          <legend className="mb-4 text-lg font-medium">{t.sizeLabel}</legend>
          <div role="radiogroup" aria-label={t.sizeLabel} className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {sizes.map((s) => {
              const active = s.size === size;
              const shown = s.boxes.find((b) => b.name === color) ?? s.boxes[0];
              return (
                <button
                  key={s.size}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => choose(s.size, color)}
                  className={cn(
                    "group relative flex flex-col overflow-hidden rounded-xl border bg-white text-left transition-colors",
                    active ? "border-[#b10000] shadow-[inset_0_0_0_1px_#b10000]" : "border-bistre/15 hover:border-bistre/40",
                  )}
                >
                  <span className="relative block aspect-square w-full overflow-hidden bg-ivory">
                    <Image
                      src={shown.image ?? HAMPER_PLACEHOLDER_IMAGE}
                      alt={`${shown.name} · ${s.size}`}
                      fill
                      sizes="(min-width: 768px) 300px, 50vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </span>
                  <span className="flex flex-col gap-0.5 p-4">
                    <span className="font-medium">{s.size}</span>
                    <span className="text-sm text-bistre/70">{format(t.slots, { count: s.capacity })}</span>
                    <span className="text-sm">
                      <Price value={s.price} />
                    </span>
                  </span>
                  {active && (
                    <span className="absolute right-3 top-3 grid size-6 place-items-center rounded-full bg-[#b10000] text-white">
                      <Check className="size-3.5" strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-lg font-medium">{t.colorLabel}</legend>
          <div className="flex flex-wrap gap-2">
            {colors.map((c) => {
              const box = boxFor(size, c);
              const unavailable = !box || isSoldOut(box);
              const active = c === color;
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={active}
                  disabled={unavailable}
                  title={unavailable ? (box ? messages.shop.soldOut : t.unavailable) : undefined}
                  onClick={() => choose(size, c)}
                  className={cn(
                    "flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-45",
                    active && !unavailable ? "border-bistre bg-bistre text-cream" : "border-bistre/25 bg-white hover:border-bistre/60",
                  )}
                >
                  <span className="size-4 rounded-full border border-black/15" style={{ backgroundColor: swatch(c) }} aria-hidden />
                  {c}
                  {box && isSoldOut(box) && <span className="text-xs">· {messages.shop.soldOut}</span>}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="flex flex-col items-stretch gap-3 border-t border-bistre/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm">
            {current && !isSoldOut(current) ? (
              <>
                <span className="font-medium">
                  {current.name} · {current.size}
                </span>{" "}
                — <Price value={current.price} />
              </>
            ) : (
              <span className="text-bistre/60">{current ? messages.shop.soldOut : t.unavailable}</span>
            )}
          </p>
          <button
            type="button"
            disabled={!current || isSoldOut(current)}
            onClick={() => {
              if (!current) return;
              selectBox(current);
              router.push(HAMPER_ITEMS_PATH);
            }}
            className="h-14 rounded-full bg-[#690000] px-12 text-base text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t.next} →
          </button>
        </div>
      </div>
    </div>
  );
}
