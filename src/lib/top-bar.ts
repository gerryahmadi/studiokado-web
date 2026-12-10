// Highlight bar above the navbar, managed in the Laravel admin (Settings > "Revamp Top Bar - ...").
// GET /api/settings/top-bar returns { active, link, text: {en, id}, cta: {en, id} }. Empty text/label
// falls back to the bundled `common.topBar` copy; an empty link hides the link.

import { cache } from "react";
import { getDictionary, getLocale } from "@/i18n/server";
import { laravelHeaders, laravelUrl } from "./api";

export type TopBar = { active: boolean; text: string; cta: string; href: string };

type TopBarSettings = {
  active: boolean;
  link: string;
  text: Partial<Record<string, string>>;
  cta: Partial<Record<string, string>>;
};

// Used when Laravel is unreachable.
const fallback: TopBarSettings = { active: true, link: "/corporate-gift", text: {}, cta: {} };

const fetchSettings = cache(async (): Promise<TopBarSettings> => {
  try {
    const res = await fetch(laravelUrl("/api/settings/top-bar"), {
      headers: laravelHeaders(),
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    const body = (await res.json()) as Partial<TopBarSettings>;
    return {
      active: body.active === true,
      link: typeof body.link === "string" ? body.link.trim() : "",
      text: body.text ?? {},
      cta: body.cta ?? {},
    };
  } catch (error) {
    console.error("Top bar settings unavailable, using defaults:", error);
    return fallback;
  }
});

export const getTopBar = cache(async (): Promise<TopBar> => {
  const [settings, locale, { common }] = await Promise.all([fetchSettings(), getLocale(), getDictionary()]);
  const pick = (value: string | undefined, bundled: string) => (value?.trim() ? value.trim() : bundled);

  return {
    active: settings.active,
    text: pick(settings.text[locale], common.topBar.text),
    cta: pick(settings.cta[locale], common.topBar.cta),
    href: settings.link,
  };
});
