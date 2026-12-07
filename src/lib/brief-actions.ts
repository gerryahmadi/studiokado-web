"use server";

import { toLocale } from "@/i18n/config";
import type { BriefAnswers } from "./brief-data";
import { laravelRequest } from "./cart-server";

export type BriefResult = { ok: true } | { ok: false; message: string; errors?: Record<string, string[]> };

// Corporate brief form (/corporate-gift/brief) -> Laravel Api\CorporateBriefController@store.
export async function submitBrief(answers: BriefAnswers, page: string, locale: string): Promise<BriefResult> {
  const result = await laravelRequest<{ message: string }>("/api/corporate/brief", {
    method: "POST",
    locale: toLocale(locale),
    json: {
      occasion: answers.occasion,
      recipients: answers.recipients,
      quantity: answers.quantity,
      budget: answers.budget,
      styles: answers.styles,
      branding: answers.branding,
      packaging: answers.packaging || null,
      destination: answers.destination || null,
      regions: answers.regions,
      // A picked day wins over the quick choice.
      timing: answers.date ? null : answers.timing || null,
      date: answers.date || null,
      name: answers.name.trim(),
      company: answers.company.trim(),
      phone: answers.phone.trim(),
      email: answers.email.trim(),
      contact_method: answers.contactMethod || null,
      note: answers.note.trim() || null,
      page: page.slice(0, 255),
    },
  });
  if (!result.ok) return { ok: false, message: result.message, errors: result.errors };
  return { ok: true };
}
