"use client";

import { Heart, Minus, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { useI18n } from "@/i18n/client";
import { format as fill } from "@/i18n/format";
import { useCurrency } from "@/lib/currency-store";
import { setWishlisted, wishlistStatus, type WishlistState } from "@/lib/wishlist-actions";
import { PRODUCT_FORM_ID } from "./card-options";

// Saved to the customer's wishlist (lib/wishlist-actions). Guests are sent to /login and back here.
export function FavoriteButton({ productId }: { productId: number }) {
  const [on, setOn] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const { t } = useI18n();

  useEffect(() => {
    let active = true;
    wishlistStatus(productId)
      .then((state) => {
        if (active && state.status === "ok") setOn(state.wishlisted);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [productId]);

  const toggle = () => {
    const next = !on;
    setOn(next); // Optimistic; reverted below if Laravel rejects it.
    startTransition(async () => {
      const state = await setWishlisted(productId, next).catch((): WishlistState => ({ status: "error" }));
      if (state.status === "ok") return setOn(state.wishlisted);
      setOn(!next);
      if (state.status === "signed-out") {
        router.push(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
      }
    });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-pressed={on}
      aria-label={t.product.favorite}
      className="grid size-8 cursor-pointer place-items-center disabled:cursor-wait"
    >
      <Heart className={`size-6 ${on ? "fill-[#b10000] text-[#b10000]" : ""}`} strokeWidth={1.5} />
    </button>
  );
}

// Price + quantity selector. The quantity is submitted with the add-to-cart form (CardOptions).
export function ProductPurchase({ price }: { price: number }) {
  const [qty, setQty] = useState(1);
  const { format } = useCurrency();
  const quantity = useI18n().t.shop.quantity;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-5">
        <p className="flex-1 font-heading text-xl">{format(price).replace(/^Rp/, "Rp ")}</p>
        <div className="flex items-center gap-1 rounded-full border border-bistre/30">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            aria-label={fill(quantity.decrease, { label: quantity.default })}
            className="grid size-10 place-items-center"
          >
            <Minus className="size-4" />
          </button>
          <span className="w-6 text-center" aria-live="polite">
            {qty}
          </span>
          <input type="hidden" name="quantity" value={qty} form={PRODUCT_FORM_ID} />
          <button
            type="button"
            onClick={() => setQty((q) => q + 1)}
            aria-label={fill(quantity.increase, { label: quantity.default })}
            className="grid size-10 place-items-center"
          >
            <Plus className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
