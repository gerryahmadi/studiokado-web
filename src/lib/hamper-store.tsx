"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { HamperBox, HamperCard, HamperItem, HamperStepKey } from "./hamper-data";

// The hamper being built while the customer moves through the wizard. Kept in localStorage, so it
// survives a reload, a filter/page change on the items step and leaving the site: on the next visit
// the first step offers to continue it. The products are stored with it because the items step only
// loads one page at a time. Cleared once the box is in the cart; the delivery details are then
// handed to checkout (see takeCheckoutPrefill).

export type CardNote = { from: string; to: string; message: string };

export type HamperDelivery = {
  /** "me": the box comes to the buyer; "recipient": straight to the person receiving it. */
  to: "me" | "recipient";
  /** yyyy-mm-dd, "" while not chosen. */
  date: string;
  name: string;
  phone: string;
  /** Address picked from the place search, with the details checkout needs for courier rates. */
  address: string;
  lat: number | null;
  lng: number | null;
  province: string;
  city: string;
  zip: string;
  notes: string;
};

type HamperState = {
  occasion: string;
  recipients: string[];
  box: HamperBox | null;
  items: { item: HamperItem; qty: number }[];
  card: HamperCard | null;
  note: CardNote;
  delivery: HamperDelivery;
  /** Last wizard page visited, where "Continue" goes back to. */
  step: HamperStepKey;
  /** Page load that last saved this state; another one means an earlier visit (see `resumable`). */
  load: string;
};

const KEY = "sk_hamper_v2";
const PREFILL_KEY = "sk_hamper_checkout";
const EVENT = "hamper:updated";
// Each page load gets its own id, so a box saved by this visit is never offered back as "your last box".
const PAGE_LOAD = Math.random().toString(36).slice(2);

export const EMPTY_DELIVERY: HamperDelivery = {
  to: "recipient",
  date: "",
  name: "",
  phone: "",
  address: "",
  lat: null,
  lng: null,
  province: "",
  city: "",
  zip: "",
  notes: "",
};

const EMPTY: HamperState = {
  occasion: "",
  recipients: [],
  box: null,
  items: [],
  card: null,
  note: { from: "", to: "", message: "" },
  delivery: EMPTY_DELIVERY,
  step: "occasion",
  load: "",
};

let cache: { raw: string | null; state: HamperState } = { raw: null, state: EMPTY };

function read(): HamperState {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  // Same object for the same stored string, as useSyncExternalStore requires.
  if (raw !== cache.raw) {
    let state = EMPTY;
    try {
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<HamperState>;
        state = { ...EMPTY, ...parsed, delivery: { ...EMPTY_DELIVERY, ...parsed.delivery } };
      }
    } catch {}
    cache = { raw, state };
  }
  return cache.state;
}

function write(update: (s: HamperState) => HamperState) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...update(read()), load: PAGE_LOAD }));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  // Another tab changed the box.
  const onStorage = (e: StorageEvent) => e.key === KEY && onChange();
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

const actions = {
  setOccasion: (occasion: string) => write((s) => ({ ...s, occasion })),
  setRecipients: (recipients: string[]) => write((s) => ({ ...s, recipients })),
  selectBox: (box: HamperBox) => write((s) => ({ ...s, box })),
  setItemQty: (item: HamperItem, qty: number) =>
    write((s) => {
      const rest = s.items.filter((i) => i.item.id !== item.id);
      if (qty <= 0) return { ...s, items: rest };
      const index = s.items.findIndex((i) => i.item.id === item.id);
      const items = [...rest];
      items.splice(index < 0 ? items.length : index, 0, { item, qty });
      return { ...s, items };
    }),
  selectCard: (card: HamperCard, note: CardNote) => write((s) => ({ ...s, card, note })),
  removeCard: () => write((s) => ({ ...s, card: null, note: EMPTY.note })),
  setDelivery: (changes: Partial<HamperDelivery>) => write((s) => ({ ...s, delivery: { ...s.delivery, ...changes } })),
  visit: (step: HamperStepKey) => write((s) => (s.step === step && s.load === PAGE_LOAD ? s : { ...s, step })),
  /** "Continue my last box": from now on it counts as this visit's. */
  resume: () => write((s) => s),
  reset: () => write(() => EMPTY),
};

const hasProgress = (s: HamperState) => Boolean(s.box || s.items.length || s.card || s.occasion);

export function useHamper() {
  const state = useSyncExternalStore(subscribe, read, () => EMPTY);

  return useMemo(() => {
    const itemsTotal = state.items.reduce((s, { item, qty }) => s + item.price * qty, 0);
    const usedSlots = state.items.reduce((s, { item, qty }) => s + item.slot * qty, 0);
    return {
      ...state,
      total: (state.box?.price ?? 0) + itemsTotal + (state.card?.price ?? 0),
      itemCount: state.items.reduce((s, { qty }) => s + qty, 0),
      usedSlots,
      capacity: state.box?.slot_capacity ?? 0,
      // Whether `qty` more of `item` still fit in the chosen box (Laravel checks the same).
      fits: (item: HamperItem, qty = 1) => !!state.box && usedSlots + item.slot * qty <= state.box.slot_capacity,
      /** A box started on an earlier visit, not yet continued in this one. */
      resumable: hasProgress(state) && state.load !== PAGE_LOAD,
      ...actions,
    };
  }, [state]);
}

// ---------------------------------------------------------------------------------------------------
// Hand-over to checkout: the delivery details typed in the wizard fill in the checkout form, where the
// customer can still change them. Kept until an order is placed or another box is completed.
// ---------------------------------------------------------------------------------------------------

export function saveCheckoutPrefill(delivery: HamperDelivery) {
  try {
    localStorage.setItem(PREFILL_KEY, JSON.stringify(delivery));
  } catch {}
}

export function readCheckoutPrefill(): HamperDelivery | null {
  try {
    const raw = localStorage.getItem(PREFILL_KEY);
    return raw ? { ...EMPTY_DELIVERY, ...(JSON.parse(raw) as Partial<HamperDelivery>) } : null;
  } catch {
    return null;
  }
}

export function clearCheckoutPrefill() {
  try {
    localStorage.removeItem(PREFILL_KEY);
  } catch {}
}
