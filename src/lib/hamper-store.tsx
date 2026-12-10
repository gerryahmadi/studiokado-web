"use client";

import { useMemo, useSyncExternalStore } from "react";
import { isHamperStep, type HamperBox, type HamperCard, type HamperItem, type HamperStepKey } from "./hamper-data";

// The hamper being built while the customer moves through the wizard. Kept in localStorage, so it
// survives a reload, a filter/page change on the items step and leaving the site: on the next visit
// the first step offers to continue it. The products are stored with it because the items step only
// loads one page at a time. Cleared once the box is in the cart.

export type CardNote = { from: string; to: string; message: string };

type HamperState = {
  box: HamperBox | null;
  items: { item: HamperItem; qty: number }[];
  card: HamperCard | null;
  note: CardNote;
  /** Last wizard page visited, where "Continue" goes back to. */
  step: HamperStepKey;
  /** Page load that last saved this state; another one means an earlier visit (see `resumable`). */
  load: string;
};

const KEY = "sk_hamper_v2";
const EVENT = "hamper:updated";
// Each page load gets its own id, so a box saved by this visit is never offered back as "your last box".
const PAGE_LOAD = Math.random().toString(36).slice(2);

const EMPTY: HamperState = {
  box: null,
  items: [],
  card: null,
  note: { from: "", to: "", message: "" },
  step: "package",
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
        state = { ...EMPTY, ...parsed };
        // Boxes saved before the flow lost its occasion and delivery steps point at pages that are gone.
        if (!isHamperStep(state.step)) state = { ...state, step: "package" };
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
  visit: (step: HamperStepKey) => write((s) => (s.step === step && s.load === PAGE_LOAD ? s : { ...s, step })),
  /** "Continue my last box": from now on it counts as this visit's. */
  resume: () => write((s) => s),
  reset: () => write(() => EMPTY),
};

const hasProgress = (s: HamperState) => Boolean(s.box || s.items.length || s.card);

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
