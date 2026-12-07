"use client";

import {
  Archive,
  Box,
  Check,
  ChevronDown,
  Handshake,
  HeartHandshake,
  MessageCircle,
  Package,
  PartyPopper,
  Pencil,
  Presentation,
  ShoppingBag,
  Snowflake,
  Sparkles,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore, useTransition } from "react";
import { QuantityStepper } from "@/components/shared/quantity-stepper";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/i18n/client";
import { format } from "@/i18n/format";
import type { Dictionary } from "@/i18n/messages/en";
import { submitBrief } from "@/lib/brief-actions";
import { corporateCategoryHref, whatsappHref } from "@/lib/corporate-data";
import {
  BRIEF_STORAGE_KEY,
  BUDGET_UNSURE,
  CORPORATE_MIN_QUANTITY,
  LARGE_PROJECT_QUANTITY,
  briefOptions,
  budgetRanges,
  emptyBrief,
  quantityChips,
  type BriefAnswers,
} from "@/lib/brief-data";
import { cn } from "@/lib/utils";

type T = Dictionary["brief"];

const STEPS = ["occasion", "quantity", "contents", "delivery", "contact"] as const;

const occasionIcons: Record<string, LucideIcon> = {
  "client-appreciation": Handshake,
  "employee-appreciation": HeartHandshake,
  "employee-welcome-kit": UserPlus,
  "company-anniversary": PartyPopper,
  "year-end-gifting": Snowflake,
  "company-events": Presentation,
  other: Sparkles,
};

const packagingIcons: Record<string, LucideIcon> = {
  hardbox: Box,
  softbox: Package,
  totebag: ShoppingBag,
  wooden: Archive,
  recommend: Sparkles,
};

const PHONE = /^\+?[0-9 -]{8,20}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const rupiah = (value: number) => "Rp" + new Intl.NumberFormat("id-ID").format(value);

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());

const daysUntil = (iso: string) => (new Date(iso + "T00:00:00").getTime() - new Date(today() + "T00:00:00").getTime()) / 86_400_000;

// ---------------------------------------------------------------------------------------------------------
// Small pickers
// ---------------------------------------------------------------------------------------------------------

function Chip({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "flex min-h-11 items-center gap-1.5 rounded-full border px-4 py-2 text-sm transition-colors",
        selected ? "border-bistre bg-bistre text-cream" : "border-bistre/25 bg-white hover:border-bistre/60",
      )}
    >
      {selected && <Check className="size-3.5" strokeWidth={2.5} />}
      {children}
    </button>
  );
}

function OptionCard({
  selected,
  onClick,
  icon: Icon,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  icon?: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        "relative flex min-h-[88px] flex-col items-start justify-between gap-3 rounded-xl border p-4 text-left text-base transition-colors",
        selected ? "border-bistre bg-[#f4ebe0] shadow-[inset_0_0_0_1px_var(--color-bistre)]" : "border-bistre/20 bg-white hover:border-bistre/50",
      )}
    >
      {Icon && <Icon className="size-6 text-aloeswood" strokeWidth={1.5} />}
      <span className="pr-6 leading-snug">{children}</span>
      {selected && (
        <span className="absolute right-3 top-3 grid size-5 place-items-center rounded-full bg-bistre text-cream">
          <Check className="size-3" strokeWidth={3} />
        </span>
      )}
    </button>
  );
}

function Group({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 flex flex-wrap items-baseline gap-x-2 text-base font-semibold">
        {label}
        {hint && <span className="text-sm font-normal text-bistre/60">{hint}</span>}
      </legend>
      {children}
    </fieldset>
  );
}

// Each save is tagged with this page load's id. Progress saved by this load (the form remounted, or the
// visitor navigated away and back) is restored silently; progress from an earlier visit is offered first.
const PAGE_LOAD = Math.random().toString(36).slice(2);
const noop = () => () => {};
const readStored = () => {
  try {
    return localStorage.getItem(BRIEF_STORAGE_KEY);
  } catch {
    return null; // no storage (server render, privacy mode)
  }
};
const parseStored = (raw: string | null) => {
  try {
    const parsed = raw ? (JSON.parse(raw) as { answers?: Partial<BriefAnswers>; step?: number; load?: string }) : null;
    if (!parsed?.answers?.occasion) return null;
    return {
      answers: { ...emptyBrief(), ...parsed.answers },
      step: Math.min(Math.max(Number(parsed.step) || 0, 0), STEPS.length - 1),
      mine: parsed.load === PAGE_LOAD,
    };
  } catch {
    return null; // unreadable: start fresh
  }
};
// Only ever true on the client, and never during hydration: a new page load can't have saved anything yet.
const ownProgress = () => {
  const p = parseStored(readStored());
  return p?.mine ? p : null;
};

const toggle = (list: string[], key: string) => (list.includes(key) ? list.filter((k) => k !== key) : [...list, key]);

// ---------------------------------------------------------------------------------------------------------
// Form
// ---------------------------------------------------------------------------------------------------------

export function BriefForm({
  t,
  occasion: preset,
  whatsapp,
  liveCategories,
}: {
  t: T;
  occasion: string | null;
  whatsapp: string | null;
  /** Category slugs whose page is live (the "similar projects" link goes there). */
  liveCategories: string[];
}) {
  const { locale } = useI18n();
  const [answers, setAnswers] = useState<BriefAnswers>(() => ownProgress()?.answers ?? emptyBrief(preset ?? ""));
  const [step, setStep] = useState(() => ownProgress()?.step ?? 0);
  const [resumeDecided, setResumeDecided] = useState(false);
  const [showError, setShowError] = useState(false);
  const [serverError, setServerError] = useState<{ message: string; errors?: Record<string, string[]> } | null>(null);
  const [sent, setSent] = useState<BriefAnswers | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  // Saved progress from an earlier visit: offered, not applied silently.
  const stored = useSyncExternalStore(noop, readStored, () => null);
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const saved = useMemo(() => {
    const p = resumeDecided ? null : parseStored(stored);
    return p && !p.mine ? p : null;
  }, [stored, resumeDecided]);

  // Keep progress on this device once the visitor has started (and not while the resume offer is open).
  useEffect(() => {
    if (!hydrated || saved || sent || !answers.occasion) return;
    try {
      localStorage.setItem(BRIEF_STORAGE_KEY, JSON.stringify({ answers, step, load: PAGE_LOAD }));
    } catch {
      // Storage full or blocked: the form still works.
    }
  }, [answers, step, hydrated, saved, sent]);

  const set = <K extends keyof BriefAnswers>(key: K, value: BriefAnswers[K]) => {
    setAnswers((a) => ({ ...a, [key]: value }));
    setShowError(false);
  };

  const o = t.options;
  const label = (group: keyof typeof o, key: string) => (o[group] as Record<string, string>)[key] ?? key;
  const labels = (group: keyof typeof o, keys: string[]) => keys.map((k) => label(group, k)).join(", ");

  const range = budgetRanges.find((r) => r.key === answers.budget);
  const estimate = useMemo(() => {
    if (!range || answers.quantity < 1) return null;
    const q = answers.quantity;
    if (range.min !== null && range.max !== null) return `${rupiah(q * range.min)} – ${rupiah(q * range.max)}`;
    if (range.max !== null) return format(t.steps.quantity.upTo, { value: rupiah(q * range.max) });
    return format(t.steps.quantity.from, { value: rupiah(q * (range.min ?? 0)) });
  }, [range, answers.quantity, t]);

  const arrival = answers.date
    ? new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(answers.date + "T00:00:00"))
    : answers.timing
      ? label("timing", answers.timing)
      : "";

  // Summary rows, with the step that edits each.
  const s = t.summary;
  const rows = [
    { step: 0, label: s.occasion, value: answers.occasion ? label("occasion", answers.occasion) : "" },
    { step: 0, label: s.recipients, value: labels("recipients", answers.recipients) },
    { step: 1, label: s.quantity, value: answers.budget ? format(s.units, { count: answers.quantity }) : "" },
    { step: 1, label: s.budget, value: answers.budget ? label("budget", answers.budget) : "" },
    { step: 1, label: s.estimate, value: estimate ?? "" },
    { step: 2, label: s.styles, value: labels("styles", answers.styles) },
    { step: 2, label: s.branding, value: labels("branding", answers.branding) },
    { step: 2, label: s.packaging, value: answers.packaging ? label("packaging", answers.packaging) : "" },
    { step: 3, label: s.destination, value: answers.destination ? label("destination", answers.destination) : "" },
    { step: 3, label: s.regions, value: labels("regions", answers.regions) },
    { step: 3, label: s.arrival, value: arrival },
  ].filter((r) => r.value);

  const contactErrors = {
    name: !answers.name.trim(),
    company: !answers.company.trim(),
    phone: !PHONE.test(answers.phone.trim()),
    email: !EMAIL.test(answers.email.trim()),
  };
  const stepValid = [
    Boolean(answers.occasion),
    answers.quantity >= 1 && Boolean(answers.budget),
    true,
    true,
    !Object.values(contactErrors).some(Boolean),
  ];

  const go = (next: number) => {
    setShowError(false);
    setStep(next);
    document.getElementById("brief-top")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const nextStep = () => (stepValid[step] ? go(step + 1) : setShowError(true));

  const fieldError = (key: string) => serverError?.errors?.[key === "contactMethod" ? "contact_method" : key]?.[0];

  const whatsappText = () =>
    [
      t.whatsappIntro,
      ...rows.map((r) => `- ${r.label}: ${r.value}`),
      `- ${t.steps.contact.name}: ${answers.name}`,
      `- ${t.steps.contact.company}: ${answers.company}`,
      ...(answers.note.trim() ? [`- ${t.steps.contact.note}: ${answers.note.trim()}`] : []),
    ].join("\n");

  const submit = (via: "form" | "whatsapp") => {
    if (!stepValid.every(Boolean)) {
      setShowError(true);
      const firstInvalid = stepValid.findIndex((v) => !v);
      if (firstInvalid !== step) go(firstInvalid);
      return;
    }
    setServerError(null);
    startTransition(async () => {
      const result = await submitBrief(answers, window.location.pathname + window.location.search, locale);
      if (!result.ok) {
        setServerError(result);
        return;
      }
      try {
        localStorage.removeItem(BRIEF_STORAGE_KEY);
      } catch {}
      setSent(answers);
      // Saved first so the lead is kept, then on to WhatsApp with the brief typed out.
      if (via === "whatsapp") {
        window.location.href = whatsappHref(whatsapp, whatsappText());
      }
    });
  };

  // ------------------------------------------------------------------------------------------------------
  // Sent
  // ------------------------------------------------------------------------------------------------------
  if (sent) {
    const similar = liveCategories.includes(sent.occasion) ? corporateCategoryHref(sent.occasion) : "/corporate-gift/projects";
    return (
      <div role="status" className="mx-auto flex max-w-[720px] flex-col gap-6 rounded-2xl bg-white p-6 md:p-10">
        <span className="grid size-12 place-items-center rounded-full bg-[#25d366]/15 text-[#128c4a]">
          <Check className="size-6" strokeWidth={2.5} />
        </span>
        <h2 className="font-heading text-3xl">{t.success.title}</h2>
        <p className="text-base leading-relaxed">{t.success.text}</p>
        <SummaryList rows={rows} />
        <div className="flex flex-wrap gap-3">
          <Link href={similar} className="rounded-full bg-bistre px-6 py-3 text-cream hover:opacity-90">
            {t.success.similar}
          </Link>
          <Link href="/corporate-gift" className="rounded-full border border-bistre/30 px-6 py-3 hover:border-bistre">
            {t.success.back}
          </Link>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------------------------------------------
  // Steps
  // ------------------------------------------------------------------------------------------------------
  const st = t.steps;
  const nearDate = answers.date ? daysUntil(answers.date) < 30 : answers.timing === "asap" || answers.timing === "2-weeks";
  const budgetIndex = budgetRanges.findIndex((r) => r.key === answers.budget);

  const body = [
    // 1 — occasion
    <div key="occasion" className="flex flex-col gap-8">
      <div role="radiogroup" aria-label={st.occasion.title} className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {briefOptions.occasion.map((key) => (
          <OptionCard key={key} selected={answers.occasion === key} onClick={() => set("occasion", key)} icon={occasionIcons[key]}>
            {label("occasion", key)}
          </OptionCard>
        ))}
      </div>
      <Group label={st.occasion.recipientsLabel} hint={st.occasion.recipientsHint}>
        <div className="flex flex-wrap gap-2">
          {briefOptions.recipients.map((key) => (
            <Chip key={key} selected={answers.recipients.includes(key)} onClick={() => set("recipients", toggle(answers.recipients, key))}>
              {label("recipients", key)}
            </Chip>
          ))}
        </div>
      </Group>
    </div>,

    // 2 — quantity & budget
    <div key="quantity" className="flex flex-col gap-10">
      <Group label={st.quantity.quantityLabel}>
        <div className="flex flex-wrap items-center gap-3">
          <QuantityStepper value={answers.quantity} onChange={(n) => set("quantity", n)} min={1} max={1_000_000} step={10} label={st.quantity.quantityLabel} />
          <Input
            type="number"
            inputMode="numeric"
            min={1}
            aria-label={st.quantity.quantityLabel}
            value={answers.quantity || ""}
            onChange={(e) => set("quantity", Math.max(0, Math.floor(Number(e.target.value) || 0)))}
            className="h-11 w-28 bg-white text-base"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {quantityChips.map((n) => (
            <Chip key={n} selected={answers.quantity === n} onClick={() => set("quantity", n)}>
              {n === 1000 ? "1000+" : n}
            </Chip>
          ))}
        </div>
        {answers.quantity > 0 && answers.quantity < CORPORATE_MIN_QUANTITY && (
          <p className="text-sm text-bistre/75">
            {st.quantity.smallOrder}{" "}
            <Link href="/quick-hampers" className="text-aloeswood underline underline-offset-4">
              {st.quantity.smallOrderLink}
            </Link>
          </p>
        )}
      </Group>

      <Group label={st.quantity.budgetLabel}>
        <div className={cn("rounded-xl border bg-white p-5", answers.budget === BUDGET_UNSURE ? "border-bistre/15 opacity-60" : "border-bistre/20")}>
          <p className="mb-4 font-heading text-2xl" aria-live="polite">
            {budgetIndex >= 0 ? label("budget", answers.budget) : "—"}
          </p>
          <input
            type="range"
            min={0}
            max={budgetRanges.length - 1}
            step={1}
            value={budgetIndex >= 0 ? budgetIndex : 1}
            aria-label={st.quantity.budgetLabel}
            aria-valuetext={budgetIndex >= 0 ? label("budget", answers.budget) : undefined}
            onChange={(e) => set("budget", budgetRanges[Number(e.target.value)].key)}
            onClick={() => budgetIndex < 0 && set("budget", budgetRanges[1].key)}
            className="w-full accent-[var(--color-bistre)]"
          />
          <div className="mt-2 flex justify-between gap-2 text-xs text-bistre/60">
            <span>{label("budget", budgetRanges[0].key)}</span>
            <span className="text-right">{label("budget", budgetRanges[budgetRanges.length - 1].key)}</span>
          </div>
        </div>
        <div>
          <Chip selected={answers.budget === BUDGET_UNSURE} onClick={() => set("budget", answers.budget === BUDGET_UNSURE ? "" : BUDGET_UNSURE)}>
            {label("budget", BUDGET_UNSURE)}
          </Chip>
        </div>
        {estimate && (
          <div className="rounded-xl bg-[#f4ebe0] p-4">
            <p className="font-semibold">{format(st.quantity.estimate, { range: estimate })}</p>
            <p className="text-sm text-bistre/70">{st.quantity.estimateNote}</p>
          </div>
        )}
      </Group>
    </div>,

    // 3 — contents & branding
    <div key="contents" className="flex flex-col gap-10">
      <Group label={st.contents.stylesLabel} hint={st.contents.multiHint}>
        <div className="flex flex-wrap gap-2">
          {briefOptions.styles.map((key) => (
            <Chip key={key} selected={answers.styles.includes(key)} onClick={() => set("styles", toggle(answers.styles, key))}>
              {label("styles", key)}
            </Chip>
          ))}
        </div>
      </Group>
      <Group label={st.contents.brandingLabel} hint={st.contents.multiHint}>
        <div className="flex flex-wrap gap-2">
          {briefOptions.branding.map((key) => (
            <Chip
              key={key}
              selected={answers.branding.includes(key)}
              onClick={() =>
                // "No branding" excludes the others.
                set("branding", key === "none" ? (answers.branding.includes("none") ? [] : ["none"]) : toggle(answers.branding.filter((k) => k !== "none"), key))
              }
            >
              {label("branding", key)}
            </Chip>
          ))}
        </div>
      </Group>
      <Group label={st.contents.packagingLabel}>
        <div role="radiogroup" aria-label={st.contents.packagingLabel} className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {briefOptions.packaging.map((key) => (
            <OptionCard key={key} selected={answers.packaging === key} onClick={() => set("packaging", answers.packaging === key ? "" : key)} icon={packagingIcons[key]}>
              {label("packaging", key)}
            </OptionCard>
          ))}
        </div>
      </Group>
    </div>,

    // 4 — delivery & timing
    <div key="delivery" className="flex flex-col gap-10">
      <Group label={st.delivery.destinationLabel}>
        <div role="radiogroup" aria-label={st.delivery.destinationLabel} className="grid gap-3 sm:grid-cols-3">
          {briefOptions.destination.map((key) => (
            <OptionCard key={key} selected={answers.destination === key} onClick={() => set("destination", answers.destination === key ? "" : key)}>
              {label("destination", key)}
            </OptionCard>
          ))}
        </div>
      </Group>
      <Group label={st.delivery.regionsLabel} hint={st.contents.multiHint}>
        <div className="flex flex-wrap gap-2">
          {briefOptions.regions.map((key) => (
            <Chip key={key} selected={answers.regions.includes(key)} onClick={() => set("regions", toggle(answers.regions, key))}>
              {label("regions", key)}
            </Chip>
          ))}
        </div>
      </Group>
      <Group label={st.delivery.dateLabel}>
        <div className="flex flex-wrap gap-2">
          {briefOptions.timing.map((key) => (
            <Chip
              key={key}
              selected={!answers.date && answers.timing === key}
              onClick={() => setAnswers((a) => ({ ...a, date: "", timing: a.timing === key && !a.date ? "" : key }))}
            >
              {label("timing", key)}
            </Chip>
          ))}
        </div>
        <div className="flex max-w-[280px] flex-col gap-1.5">
          <span className="text-sm text-bistre/70">{st.delivery.orPickDate}</span>
          {/* Remounted when a quick choice clears the day, so the picker shows it empty again. */}
          <DatePicker
            key={answers.date ? "date" : "no-date"}
            name="brief_date"
            defaultValue={answers.date || null}
            min={today()}
            aria-label={st.delivery.dateLabel}
            onChange={(value) => setAnswers((a) => ({ ...a, date: value, timing: value ? "" : a.timing }))}
            className="h-11 bg-white"
          />
        </div>
        {nearDate && answers.quantity >= LARGE_PROJECT_QUANTITY && (
          <p className="rounded-lg bg-[#fdf6ec] px-4 py-3 text-sm text-bistre/80">{st.delivery.rushNote}</p>
        )}
      </Group>
    </div>,

    // 5 — contact & review
    <div key="contact" className="flex flex-col gap-8">
      <div className="grid gap-5 sm:grid-cols-2">
        {(
          [
            ["name", st.contact.name, "text", "name"],
            ["company", st.contact.company, "text", "organization"],
            ["phone", st.contact.phone, "tel", "tel"],
            ["email", st.contact.email, "email", "email"],
          ] as const
        ).map(([key, text, type, autoComplete]) => {
          const invalid = (showError && contactErrors[key]) || Boolean(fieldError(key));
          return (
            <div key={key} className="flex flex-col gap-1.5">
              <Label htmlFor={`brief-${key}`} className="text-sm">
                {text}
              </Label>
              <Input
                id={`brief-${key}`}
                type={type}
                autoComplete={autoComplete}
                required
                aria-invalid={invalid || undefined}
                value={answers[key]}
                onChange={(e) => set(key, e.target.value)}
                className="h-11 bg-white text-base"
              />
              {fieldError(key) && <p className="text-sm text-[#b10000]">{fieldError(key)}</p>}
            </div>
          );
        })}
      </div>
      <Group label={st.contact.methodLabel}>
        <div className="flex flex-wrap gap-2">
          {briefOptions.contactMethod.map((key) => (
            <Chip key={key} selected={answers.contactMethod === key} onClick={() => set("contactMethod", key)}>
              {label("contactMethod", key)}
            </Chip>
          ))}
        </div>
      </Group>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="brief-note" className="text-sm">
          {st.contact.note}
        </Label>
        <Textarea
          id="brief-note"
          rows={3}
          maxLength={5000}
          placeholder={st.contact.notePlaceholder}
          value={answers.note}
          onChange={(e) => set("note", e.target.value)}
          className="bg-white text-base"
        />
      </div>

      {/* On desktop the summary beside the form already shows this. */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#e3d5bd] bg-[#fdf6ec] p-5 lg:hidden">
        <h3 className="font-heading text-xl">{st.contact.summaryTitle}</h3>
        <SummaryList rows={rows} onEdit={go} editLabel={t.edit} />
      </div>
    </div>,
  ];

  const progress = ((step + 1) / STEPS.length) * 100;
  const isLast = step === STEPS.length - 1;

  return (
    <div id="brief-top" className="scroll-mt-[calc(var(--top-bar-h)+100px)]">
      {saved && (
        <div className="mb-6 flex flex-col gap-3 rounded-xl border border-[#e3d5bd] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold">{t.resume.title}</p>
            <p className="text-sm text-bistre/70">{t.resume.text}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => {
                setAnswers(saved.answers);
                setStep(saved.step);
                setResumeDecided(true);
              }}
              className="rounded-full bg-bistre px-5 py-2.5 text-sm text-cream"
            >
              {t.resume.continue}
            </button>
            <button
              type="button"
              onClick={() => {
                try {
                  localStorage.removeItem(BRIEF_STORAGE_KEY);
                } catch {}
                setResumeDecided(true);
              }}
              className="rounded-full border border-bistre/30 px-5 py-2.5 text-sm"
            >
              {t.resume.restart}
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <section aria-labelledby="brief-step-title" className="flex flex-col gap-8 rounded-2xl bg-white p-5 md:p-8">
          {/* Step indicator */}
          <div className="flex flex-col gap-3">
            <p className="text-sm text-aloeswood">{format(t.stepOf, { current: step + 1, total: STEPS.length })}</p>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#efe6d8]" aria-hidden="true">
              <div className="h-full rounded-full bg-bistre transition-[width] duration-300" style={{ width: `${progress}%` }} />
            </div>
            <h2 id="brief-step-title" className="font-heading text-2xl md:text-3xl">
              {st[STEPS[step]].title}
            </h2>
          </div>

          {body[step]}

          {showError && !stepValid[step] && (
            <p role="alert" className="text-sm text-[#b10000]">
              {step === STEPS.length - 1 ? t.errors.check : t.required}
            </p>
          )}
          {serverError && (
            <p role="alert" className="text-sm text-[#b10000]">
              {serverError.errors ? t.errors.check : serverError.message}
            </p>
          )}

          {/* Navigation */}
          <div className="flex flex-col-reverse gap-3 border-t border-bistre/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
            {step > 0 ? (
              <button type="button" onClick={() => go(step - 1)} className="rounded-full px-4 py-3 text-base underline-offset-4 hover:underline">
                ← {t.back}
              </button>
            ) : (
              <span />
            )}
            {isLast ? (
              <div className="flex flex-col gap-2 sm:items-end">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => submit("form")}
                    className="rounded-full bg-bistre px-7 py-3.5 text-base text-cream transition-opacity hover:opacity-90 disabled:opacity-60"
                  >
                    {pending ? st.contact.sending : st.contact.submit}
                  </button>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => submit("whatsapp")}
                    className="flex items-center justify-center gap-2 rounded-full bg-[#25d366] px-7 py-3.5 text-base text-[#07331a] transition-opacity hover:opacity-90 disabled:opacity-60"
                  >
                    <MessageCircle className="size-4" />
                    {st.contact.submitWhatsapp}
                  </button>
                </div>
                <p className="text-xs text-bistre/60">{st.contact.privacy}</p>
              </div>
            ) : (
              <button
                type="button"
                onClick={nextStep}
                className="rounded-full bg-bistre px-8 py-3.5 text-base text-cream transition-opacity hover:opacity-90 sm:min-w-[180px]"
              >
                {t.next} →
              </button>
            )}
          </div>
        </section>

        {/* Summary: sticky beside the form on desktop, a bar at the bottom on phones */}
        <aside className="hidden lg:block">
          <div className="sticky top-[calc(var(--top-bar-h)+110px)] flex flex-col gap-4 rounded-2xl border border-[#e3d5bd] bg-[#fdf6ec] p-6">
            <h2 className="font-heading text-xl">{s.title}</h2>
            {rows.length > 0 ? <SummaryList rows={rows} onEdit={go} editLabel={t.edit} /> : <p className="text-sm text-bistre/60">{s.empty}</p>}
          </div>
        </aside>
      </div>

      {rows.length > 0 && !isLast && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e3d5bd] bg-[#fdf6ec] shadow-[0_-4px_16px_rgba(0,0,0,0.06)] lg:hidden">
          {summaryOpen && (
            <div className="max-h-[50vh] overflow-y-auto px-5 pt-4">
              <SummaryList rows={rows} onEdit={(n) => (setSummaryOpen(false), go(n))} editLabel={t.edit} />
            </div>
          )}
          <button
            type="button"
            aria-expanded={summaryOpen}
            onClick={() => setSummaryOpen((v) => !v)}
            className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left text-sm"
          >
            <span className="truncate">
              <span className="font-semibold">{format(t.stepOf, { current: step + 1, total: STEPS.length })}</span>
              {estimate ? ` · ${estimate}` : ""}
            </span>
            <span className="flex shrink-0 items-center gap-1 text-aloeswood">
              {summaryOpen ? s.hide : s.show}
              <ChevronDown className={cn("size-4 transition-transform", summaryOpen && "rotate-180")} />
            </span>
          </button>
        </div>
      )}
    </div>
  );
}

function SummaryList({
  rows,
  onEdit,
  editLabel,
}: {
  rows: { step: number; label: string; value: string }[];
  onEdit?: (step: number) => void;
  editLabel?: string;
}) {
  return (
    <dl className="flex flex-col divide-y divide-[#e3d5bd] text-sm">
      {rows.map((r) => (
        <div key={r.label} className="flex items-start gap-3 py-2.5">
          <div className="min-w-0 flex-1">
            <dt className="text-bistre/60">{r.label}</dt>
            <dd className="font-medium">{r.value}</dd>
          </div>
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(r.step)}
              aria-label={`${editLabel} ${r.label}`}
              className="mt-0.5 rounded-full p-1.5 text-aloeswood hover:bg-[#efe6d8]"
            >
              <Pencil className="size-3.5" />
            </button>
          )}
        </div>
      ))}
    </dl>
  );
}
