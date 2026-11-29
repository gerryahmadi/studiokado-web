// FAQs page (/faqs, same path as Laravel's HomeController@faqs). Groups and questions are managed in the
// Laravel admin (FAQ / FAQ Group) and come from GET /api/faqs.

import type { Locale } from "@/i18n/config";
import { laravelHeaders, laravelUrl } from "./api";

export type FaqEntry = {
  id: number;
  question: string;
  // HTML from the admin editor.
  answer: string | null;
};

export type FaqGroup = { name: string; slug: string; faqs: FaqEntry[] };

export type FaqsResponse = {
  meta: { title: string; description: string };
  groups: FaqGroup[];
};

// Questions and group names are translated in the admin (en/id); the URL differs per locale, so each
// language is cached separately.
export async function getFaqs(locale: Locale): Promise<FaqsResponse> {
  const res = await fetch(laravelUrl(`/api/faqs?locale=${locale}`), {
    headers: laravelHeaders(),
    next: { revalidate: 3600 },
  });
  if (!res.ok) throw new Error(`FAQs API failed: ${res.status} ${res.statusText}`);
  return (await res.json()) as FaqsResponse;
}

// schema.org FAQPage, like the Laravel page, so search engines can show the Q&A as rich results.
export function faqJsonLd(groups: FaqGroup[]) {
  const text = (html: string | null) => (html ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: groups.flatMap((g) =>
      g.faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: text(f.answer) },
      })),
    ),
  };
}

// FAQ group slugs before the November 2026 content -> the group that now covers the same topic.
// Old /faqs/{group} links (Laravel) land on the right section of the single FAQs page.
export const legacyFaqGroups: Record<string, string> = {
  general: "ordering",
  service: "products-packaging",
  shop: "shipping",
  refund: "replacements",
  return: "replacements",
  contact: "support",
};
