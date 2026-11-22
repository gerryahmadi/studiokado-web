"use client";

import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { QuantityStepper } from "@/components/shared/quantity-stepper";
import { format } from "@/i18n/format";
import { MERCH_MIN_QUANTITY, MERCH_PATH, MERCH_PLACEHOLDER_IMAGE, merchHref, tieredUnitPrice } from "@/lib/merch-data";
import { removeFromQuote, setQuoteQuantity, type QuoteItem } from "@/lib/quote-store";

export type QuoteLabels = {
  title: string;
  empty: string;
  browse: string;
  total: string;
  request: string;
  remove: string;
  close: string;
};

const fmt = (n: number) => "Rp " + new Intl.NumberFormat("id-ID").format(n);

// Right-side drawer listing the corporate quote list (lib/quote-store.ts), opened from the navbar
// cart button on the corporate pages. Same drawer shell as the currency selector.
export function QuoteAside({
  open,
  onOpenChange,
  items,
  labels,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: QuoteItem[];
  labels: QuoteLabels;
}) {
  const rows = items.map((item) => {
    const unit = tieredUnitPrice(item.price_tiers, item.quantity, item.price);
    return { item, unit, total: unit * item.quantity };
  });
  const total = rows.reduce((s, r) => s + r.total, 0);
  const close = () => onOpenChange(false);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[80] bg-black/50 transition-opacity duration-300 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <Dialog.Popup className="fixed inset-y-0 right-0 z-[90] flex w-full max-w-[440px] flex-col bg-white text-bistre shadow-xl outline-none transition-transform duration-300 ease-out data-[ending-style]:translate-x-full data-[starting-style]:translate-x-full">
          <div className="flex items-center justify-between px-6 pt-8">
            <Dialog.Title className="font-heading text-lg">{labels.title}</Dialog.Title>
            <Dialog.Close aria-label={labels.close} className="-mr-1 grid size-9 place-items-center text-neutral-500">
              <X className="size-7" strokeWidth={1} />
            </Dialog.Close>
          </div>

          {rows.length === 0 ? (
            <div className="flex flex-col items-start gap-4 px-6 pt-10">
              <p>{labels.empty}</p>
              <Link href={MERCH_PATH} onClick={close} className="rounded-full bg-black px-6 py-2.5 text-sm text-white hover:opacity-90">
                {labels.browse}
              </Link>
            </div>
          ) : (
            <>
              <ul className="mt-6 flex flex-1 flex-col overflow-y-auto px-6">
                {rows.map(({ item, total: rowTotal }, i) => (
                  <li key={`${item.id}-${item.color?.id}-${item.size?.id}`} className="flex gap-4 border-b border-black/10 py-5">
                    <Image
                      src={item.image ?? MERCH_PLACEHOLDER_IMAGE}
                      alt=""
                      width={72}
                      height={72}
                      className="size-[72px] shrink-0 rounded-md bg-neutral-100 object-cover"
                    />
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link href={merchHref(item.slug)} onClick={close} className="font-medium hover:underline">
                            {item.name}
                          </Link>
                          {(item.color || item.size) && (
                            <p className="text-sm text-neutral-500">
                              {[item.color?.name, item.size && `Size ${item.size.name}`].filter(Boolean).join(" · ")}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromQuote(i)}
                          aria-label={format(labels.remove, { name: item.name })}
                          className="shrink-0 text-neutral-500"
                        >
                          <X className="size-4" strokeWidth={1.5} />
                        </button>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <QuantityStepper value={item.quantity} min={MERCH_MIN_QUANTITY} step={10} onChange={(n) => setQuoteQuantity(i, n)} />
                        <span className="text-sm">{fmt(rowTotal)}</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="flex flex-col gap-4 border-t border-black/10 px-6 py-6">
                <div className="flex items-center justify-between font-medium">
                  <span>{labels.total}</span>
                  <span>{fmt(total)}</span>
                </div>
                <Link
                  href={`${MERCH_PATH}/quotation`}
                  onClick={close}
                  className="w-full rounded-full bg-black px-[30px] py-[15px] text-center text-white transition-opacity hover:opacity-90"
                >
                  {labels.request}
                </Link>
              </div>
            </>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
