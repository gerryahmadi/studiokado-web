"use client";

import { MessageCircle, Pencil } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Price } from "@/components/price";
import { useI18n } from "@/i18n/client";
import { format } from "@/i18n/format";
import { CART_UPDATED_EVENT } from "@/lib/cart";
import { addHamperToCart } from "@/lib/cart-actions";
import { whatsappHref } from "@/lib/corporate-data";
import { HAMPER_PLACEHOLDER_IMAGE, hamperStepHref, type HamperStepKey } from "@/lib/hamper-data";
import { useHamper } from "@/lib/hamper-store";
import { formatRupiah } from "@/lib/home-data";
import { HamperBottomBar } from "./hamper-bottom-bar";
import { HamperHeader } from "./hamper-header";

function Row({ image, name, price, qty }: { image: string | null; name: string; price: number; qty: number }) {
  return (
    <li className="flex items-center gap-4 py-3">
      <div className="relative size-16 shrink-0">
        <Image src={image ?? HAMPER_PLACEHOLDER_IMAGE} alt={name} fill sizes="64px" className="rounded object-cover" />
      </div>
      <p className="flex-1 text-sm">{name}</p>
      <p className="w-10 text-center text-sm">×{qty}</p>
      <p className="w-28 text-right text-sm">
        <Price value={price * qty} />
      </p>
    </li>
  );
}

function Section({ title, edit, editLabel, children }: { title: string; edit: HamperStepKey; editLabel: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-t border-black/5 pt-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-medium">{title}</h2>
        <Link href={hamperStepHref(edit)} className="flex items-center gap-1.5 text-sm text-[#ce6a47] hover:underline">
          <Pencil className="size-3.5" />
          {editLabel}
        </Link>
      </div>
      {children}
    </section>
  );
}

// Step 4, Review ("Final Touches"): everything at a glance, then "Complete Box" puts it in the cart
// (delivery details are asked at checkout), or hand the box to the team on WhatsApp.
export function ReviewStep() {
  const router = useRouter();
  const { box, items, card, note, total, reset } = useHamper();
  const { t: messages } = useI18n();
  const t = messages.hamper.review;
  const h = messages.hamper;
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);


  const pay = () => {
    if (!box) return;
    setError(null);
    startTransition(async () => {
      const result = await addHamperToCart({
        packagingId: box.id,
        items: items.map(({ item, qty }) => ({ productId: item.id, quantity: qty })),
        card: card && { id: card.id, ...note },
      });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      window.dispatchEvent(new CustomEvent(CART_UPDATED_EVENT, { detail: result.cart.item_count }));
      reset();
      router.push("/cart");
    });
  };

  const whatsappText = () =>
    [
      t.whatsappIntro,
      box && `- ${format(h.bar.box, { name: box.name, size: box.size })}: ${formatRupiah(box.price)}`,
      ...items.map(({ item, qty }) => `- ${item.name} ×${qty}: ${formatRupiah(item.price * qty)}`),
      `- ${t.card}: ${card ? `${card.name}${note.message ? ` — "${note.message}"` : ""}` : t.noCard}`,
      `- ${t.subtotal}: ${formatRupiah(total)}`,
    ]
      .filter(Boolean)
      .join("\n");

  return (
    <>
      <div className="flex flex-col items-center gap-10">
        <HamperHeader current="review" />

        {!box ? (
          <div className="flex flex-col items-center gap-4 py-10 text-center">
            <p>{t.notStarted}</p>
            <Link href={hamperStepHref("package")} className="rounded-full bg-[#690000] px-8 py-3 text-white transition-opacity hover:opacity-90">
              {t.chooseBox}
            </Link>
          </div>
        ) : (
          <div className="grid w-full max-w-[1200px] gap-10 lg:grid-cols-[1fr_360px]">
            <div className="flex flex-col gap-5">
              {/* Box and what's in it */}
              <div className="flex gap-5">
                <div className="relative aspect-square w-32 shrink-0 overflow-hidden rounded-lg sm:w-44">
                  <Image src={box.image ?? HAMPER_PLACEHOLDER_IMAGE} alt={box.name} fill sizes="176px" className="object-cover" />
                </div>
                <div className="flex flex-col justify-center gap-1">
                  <p className="font-heading text-2xl">{format(h.bar.box, { name: box.name, size: box.size })}</p>
                  <Link href={hamperStepHref("package")} className="w-fit text-sm text-[#ce6a47] hover:underline">
                    {t.edit}
                  </Link>
                </div>
              </div>

              <Section title={h.steps.items} edit="items" editLabel={t.edit}>
                <ul className="divide-y divide-black/5">
                  <Row image={box.image} name={format(h.bar.box, { name: box.name, size: box.size })} price={box.price} qty={1} />
                  {items.map(({ item, qty }) => (
                    <Row key={item.id} image={item.image} name={item.name} price={item.price} qty={qty} />
                  ))}
                </ul>
                {items.length === 0 && (
                  <p className="text-sm">
                    {t.empty}{" "}
                    <Link href={hamperStepHref("items")} className="underline underline-offset-4">
                      {t.addItems}
                    </Link>
                  </p>
                )}
              </Section>

              <Section title={t.card} edit="card" editLabel={t.edit}>
                {card ? (
                  <div className="flex gap-4">
                    <div className="relative aspect-[1.41] w-36 shrink-0">
                      <Image src={card.image ?? HAMPER_PLACEHOLDER_IMAGE} alt={card.name} fill sizes="144px" className="rounded object-cover" />
                    </div>
                    <div className="flex flex-1 flex-col gap-1 text-sm">
                      <p className="font-medium">{card.name}</p>
                      {note.from && <p>{format(t.from, { name: note.from })}</p>}
                      {note.to && <p>{format(t.to, { name: note.to })}</p>}
                      {note.message && <p className="whitespace-pre-line">{format(t.message, { message: note.message })}</p>}
                    </div>
                    <p className="text-sm">
                      <Price value={card.price} />
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-bistre/70">{t.noCard}</p>
                )}
              </Section>

            </div>

            <aside className="flex h-fit flex-col gap-4 rounded-xl bg-white p-5 shadow-sm lg:sticky lg:top-[calc(var(--top-bar-h)+110px)]">
              <h2>{t.summary}</h2>
              <div className="flex items-center justify-between border-t border-black/5 pt-4">
                <span>{t.subtotal}</span>
                <span className="font-medium">
                  <Price value={total} />
                </span>
              </div>
              <p className="text-xs text-bistre/60">{t.shippingNote}</p>
              {error && (
                <p role="alert" className="text-sm text-[#b10000]">
                  {error}
                </p>
              )}
              <button
                type="button"
                disabled={pending || items.length === 0}
                onClick={pay}
                className="h-12 rounded-full bg-[#690000] text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {pending ? h.bar.adding : t.complete}
              </button>
              <a
                href={whatsappHref(null, whatsappText())}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 items-center justify-center gap-2 rounded-full bg-[#25d366] text-[#07331a] transition-opacity hover:opacity-90"
              >
                <MessageCircle className="size-4" />
                {t.whatsapp}
              </a>
              <p className="text-xs text-bistre/60">{t.whatsappHint}</p>
            </aside>
          </div>
        )}
      </div>
      {box && <HamperBottomBar ctaLabel={t.complete} onCta={pay} pending={pending} showTotalInCta requireItems mobileOnly />}
    </>
  );
}
