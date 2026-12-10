"use client";

import { useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/i18n/client";
import type { Dictionary } from "@/i18n/messages/en";
import { submitBrief } from "@/lib/brief-actions";
import { BUDGET_UNSURE, CORPORATE_MIN_QUANTITY, briefOptions, budgetRanges, emptyBrief } from "@/lib/brief-data";

// Short "Request a Quote" form on /corporate-gift (the "FAQ" frame x2ca8_sjQ in Framer). It sends the same
// brief as the five-step form at /corporate-gift/brief (POST /api/corporate/brief); the fields it doesn't ask
// for stay empty, and delivery locations and requirements go into the note.
// Framer also has an "Attach a brief or reference" field; the brief API takes no files, so it's left out.

type Copy = Dictionary["corporate"]["quote"];
type Options = Dictionary["brief"]["options"];

const budgetKeys = [...budgetRanges.map((b) => b.key), BUDGET_UNSURE];

const field =
  "h-10 rounded-[10px] border border-[#888]/10 bg-[#bbb]/15 px-3 text-sm placeholder:text-[#999] focus-visible:ring-1 focus-visible:ring-aloeswood";

export function QuoteForm({ t, options }: { t: Copy; options: Options }) {
  const { locale } = useI18n();
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<"idle" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const get = (name: string) => String(form.get(name) ?? "").trim();
    const locations = get("locations");
    const requirements = get("requirements");
    const note = [
      locations && `${t.notesLabels.locations}: ${locations}`,
      requirements && `${t.notesLabels.requirements}: ${requirements}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    const answers = {
      ...emptyBrief(get("occasion")),
      quantity: Number(get("quantity")) || 0,
      budget: get("budget"),
      date: get("date"),
      name: get("name"),
      company: get("company"),
      email: get("email"),
      phone: get("phone"),
      note,
    };

    startTransition(async () => {
      const result = await submitBrief(answers, window.location.pathname, locale);
      if (result.ok) {
        setStatus("sent");
        return;
      }
      setStatus("error");
      setMessage(result.message || t.error);
      setErrors(result.errors ?? {});
    });
  }

  if (status === "sent") {
    return (
      <div role="status" className="mx-auto flex w-full max-w-[400px] flex-col gap-2 rounded-xl bg-ivory p-6 text-center">
        <p className="font-heading text-xl">{t.successTitle}</p>
        <p className="text-sm">{t.successText}</p>
      </div>
    );
  }

  // Validation errors from Laravel, keyed by its field names (the same as the inputs', `note` for the textarea).
  const errorFor = (name: string) => errors[name]?.[0];
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form onSubmit={onSubmit} className="mx-auto flex w-full max-w-[400px] flex-col gap-5">
      <Field label={t.fields.name} error={errorFor("name")}>
        <Input name="name" required maxLength={100} autoComplete="name" placeholder={t.placeholders.name} className={field} />
      </Field>
      <Field label={t.fields.company} error={errorFor("company")}>
        <Input name="company" required maxLength={150} autoComplete="organization" placeholder={t.placeholders.company} className={field} />
      </Field>
      <Field label={t.fields.email} error={errorFor("email")}>
        <Input name="email" type="email" required maxLength={150} autoComplete="email" placeholder={t.placeholders.email} className={field} />
      </Field>
      <Field label={t.fields.phone} error={errorFor("phone")}>
        <Input
          name="phone"
          type="tel"
          required
          maxLength={20}
          pattern="\+?[0-9 \-]{8,20}"
          autoComplete="tel"
          placeholder={t.placeholders.phone}
          className={field}
        />
      </Field>
      <Field label={t.fields.occasion} error={errorFor("occasion")}>
        <select name="occasion" required defaultValue="" className={`${field} w-full`}>
          <option value="" disabled>
            {t.placeholders.select}
          </option>
          {briefOptions.occasion.map((key) => (
            <option key={key} value={key}>
              {options.occasion[key]}
            </option>
          ))}
        </select>
      </Field>
      <Field label={t.fields.quantity} error={errorFor("quantity")}>
        <Input
          name="quantity"
          type="number"
          required
          min={1}
          max={1000000}
          inputMode="numeric"
          placeholder={t.placeholders.quantity.replace("50", String(CORPORATE_MIN_QUANTITY))}
          className={field}
        />
      </Field>
      <Field label={t.fields.budget} error={errorFor("budget")}>
        <select name="budget" required defaultValue="" className={`${field} w-full`}>
          <option value="" disabled>
            {t.placeholders.select}
          </option>
          {budgetKeys.map((key) => (
            <option key={key} value={key}>
              {options.budget[key as keyof Options["budget"]]}
            </option>
          ))}
        </select>
      </Field>
      <Field label={t.fields.date} error={errorFor("date")}>
        <Input name="date" type="date" min={today} className={field} />
      </Field>
      <Field label={t.fields.locations}>
        <Input name="locations" maxLength={500} placeholder={t.placeholders.locations} className={field} />
      </Field>
      <Field label={t.fields.requirements} error={errorFor("note")}>
        <Textarea name="requirements" rows={4} maxLength={4000} placeholder={t.placeholders.requirements} className={`${field} h-auto py-3`} />
      </Field>
      <p className="text-xs text-bistre/70">{t.privacy}</p>
      {status === "error" && (
        <p role="alert" className="text-sm text-red-700">
          {message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="h-10 rounded-[10px] bg-[#333] text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {pending ? t.sending : t.submit}
      </button>
    </form>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-2.5">
      <span className="text-xs font-medium text-bistre/80">{label}</span>
      {children}
      {error && <span className="text-xs text-red-700">{error}</span>}
    </label>
  );
}
