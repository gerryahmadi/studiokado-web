// Page copy edited in the Laravel admin (Pages, templates revamp_home, revamp_about, ...).
// GET /api/pages/revamp?locale= returns one object per dictionary namespace ({ home: {...}, about: {...} })
// holding only the fields filled in the CMS. getDictionary() lays it over the bundled JSON in
// src/i18n/messages, so the JSON stays the default copy and the source of the dictionary's shape.
// Laravel keeps a copy of those JSON files (studiokado/database/data/revamp/) to build the CMS form:
// when a page gains or renames keys here, copy the updated en/id files there too.

import type { Locale } from "@/i18n/config";
import { laravelHeaders, laravelUrl } from "./api";

export type CmsContent = Record<string, unknown>;

export async function getCmsContent(locale: Locale): Promise<CmsContent> {
  try {
    const res = await fetch(laravelUrl(`/api/pages/revamp?locale=${locale}`), {
      headers: laravelHeaders(),
      // Matches the "within about a minute" note in the admin form.
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    const body: unknown = await res.json();
    return isRecord(body) ? body : {};
  } catch (error) {
    // The site keeps rendering with the bundled copy when Laravel is unreachable.
    console.error("CMS page content unavailable, using bundled copy:", error);
    return {};
  }
}

/**
 * Lay CMS values over `base`, keeping base's shape and types:
 * - strings: a non-blank CMS string replaces the base string;
 * - arrays: a non-empty CMS list replaces the whole list (admins can add, remove and reorder items);
 *   each item is filled out to the shape of the base items, with blanks for fields the CMS left empty;
 * - objects: merged key by key; keys unknown to base are ignored.
 * Never mutates base (the dictionary modules are shared across requests).
 */
export function mergeContent<T>(base: T, override: unknown): T {
  if (typeof base === "string") {
    return (typeof override === "string" && override.trim() !== "" ? override : base) as T;
  }
  if (Array.isArray(base)) {
    if (!Array.isArray(override) || override.length === 0) return base;
    const template = blank(itemShape(base));
    return override.map((item) => (template === undefined ? item : mergeContent(template, item))) as T;
  }
  if (isRecord(base)) {
    const source = isRecord(override) ? override : {};
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(base)) out[key] = mergeContent(base[key], source[key]);
    return out as T;
  }
  return base;
}

// Union of the items' shapes, so keys found on only some items are kept. undefined for an empty list.
function itemShape(items: unknown[]): unknown {
  return items.reduce<unknown>((shape, item) => unionShape(shape, item), undefined);
}

function unionShape(a: unknown, b: unknown): unknown {
  if (a === undefined) return b;
  if (Array.isArray(a) && Array.isArray(b)) return b.length > a.length ? b : a;
  if (isRecord(a) && isRecord(b)) {
    const out: Record<string, unknown> = { ...a };
    for (const key of Object.keys(b)) out[key] = unionShape(a[key], b[key]);
    return out;
  }
  return a;
}

// Same shape with every string emptied and every list cleared.
function blank(shape: unknown): unknown {
  if (typeof shape === "string") return "";
  if (Array.isArray(shape)) return [];
  if (isRecord(shape)) return Object.fromEntries(Object.entries(shape).map(([k, v]) => [k, blank(v)]));
  return shape;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
