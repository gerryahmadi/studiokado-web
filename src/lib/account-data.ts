// Static parts of the /my-account pages. The data itself comes from the Laravel API (lib/account.ts);
// labels come from the `account` dictionary namespace (keys below).

import { localeTags, type Locale } from "@/i18n/config";
import type { OrderGroup } from "./account";

export const accountMenu = [
  { key: "profile", href: "/my-account" },
  { key: "company", href: "/my-account/company-information" },
  { key: "quotation", href: "/my-account/quotation-request" },
  { key: "orders", href: "/my-account/orders" },
  { key: "password", href: "/my-account/change-password" },
] as const;

export type AccountMenuKey = (typeof accountMenu)[number]["key"];

// `name` is the field Laravel expects; `value` the current one.
export type InfoField = { name: string; label: string; value: string | null; type?: string; multiline?: boolean };

export const accountAvatar = "/images/account/avatar.png";

export const orderTabs: { key: "all" | "onGoing" | "completed" | "failed"; group?: OrderGroup }[] = [
  { key: "all" },
  { key: "onGoing", group: "on-going" },
  { key: "completed", group: "completed" },
  { key: "failed", group: "failed" },
];

export const formatAccountDate = (iso: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale === "en" ? "en-GB" : localeTags[locale], { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" }).format(
    new Date(iso),
  );
