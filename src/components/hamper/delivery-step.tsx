"use client";

import { Check, MapPin, User, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/i18n/client";
import { format } from "@/i18n/format";
import { getPlace, searchPlaces, type PlaceSuggestion } from "@/lib/checkout-actions";
import { addDays, earliestDeliveryDate, hamperStepHref, jakartaToday } from "@/lib/hamper-data";
import { useHamper, type HamperDelivery } from "@/lib/hamper-store";
import { cn } from "@/lib/utils";
import { HamperHeader } from "./hamper-header";

const PHONE = /^\+?[0-9 -]{8,20}$/;

// Same checks as the step's "Next": everything checkout needs to price and ship the box.
export function deliveryProblems(d: HamperDelivery, earliest: string) {
  return {
    date: !d.date || d.date < earliest,
    name: !d.name.trim(),
    phone: !PHONE.test(d.phone.trim()),
    address: !d.address.trim() || d.lat === null || d.lng === null,
    zip: !/^\d{5}$/.test(d.zip),
  };
}

// Step 3: where and when. Collected here so the summary is complete; the same details fill in the
// checkout form (see CheckoutForm's prefill), which still checks them against the cart.
export function DeliveryStep() {
  const router = useRouter();
  const { t: messages } = useI18n();
  const t = messages.hamper.delivery;
  const { delivery, setDelivery, box } = useHamper();
  const [showErrors, setShowErrors] = useState(false);

  const earliest = earliestDeliveryDate();
  const today = jakartaToday();
  const tomorrow = addDays(today, 1);
  const problems = deliveryProblems(delivery, earliest);
  const invalid = (key: keyof typeof problems) => showErrors && problems[key];
  const toMe = delivery.to === "me";

  // Which date chip is on: today / tomorrow, or "pick a date" for any other day (or when asked for).
  const [picking, setPicking] = useState(false);
  const dateChip = picking ? "pick" : delivery.date === today ? "today" : delivery.date === tomorrow ? "tomorrow" : delivery.date ? "pick" : null;

  // Address search (Google Places through Laravel, as in checkout), debounced while typing.
  const [query, setQuery] = useState<string | null>(null); // text typed since the last pick
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [searching, setSearching] = useState(false);
  const [notFound, setNotFound] = useState(false);
  useEffect(() => {
    if (query === null || query.trim().length < 3) return;
    const timer = setTimeout(async () => {
      setSearching(true);
      setSuggestions(await searchPlaces(query));
      setSearching(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const pickPlace = async (place: PlaceSuggestion) => {
    setQuery(null);
    setSuggestions([]);
    setDelivery({ address: place.description });
    const details = await getPlace(place.place_id);
    if (!details) {
      setNotFound(true);
      setDelivery({ lat: null, lng: null });
      return;
    }
    setNotFound(false);
    setDelivery({
      address: place.description,
      lat: details.lat,
      lng: details.lng,
      province: details.province ?? "",
      city: details.city ?? "",
      zip: details.postal_code ?? "",
    });
  };

  const next = () => {
    if (Object.values(problems).some(Boolean)) {
      setShowErrors(true);
      return;
    }
    router.push(hamperStepHref("review"));
  };

  const chip = (active: boolean) =>
    cn(
      "flex min-h-11 items-center gap-1.5 rounded-full border px-4 py-2 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-45",
      active ? "border-bistre bg-bistre text-cream" : "border-bistre/25 bg-white hover:border-bistre/60",
    );

  return (
    <div className="flex flex-col items-center gap-10">
      <HamperHeader current="delivery" />

      {!box && (
        <p className="rounded-md bg-ivory px-5 py-3 text-sm">
          {messages.hamper.items.chooseBoxFirst}{" "}
          <Link href={hamperStepHref("package")} className="underline underline-offset-4">
            {messages.hamper.items.pickPackaging}
          </Link>
        </p>
      )}

      <div className="flex w-full max-w-[720px] flex-col gap-9">
        {/* Send to */}
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-lg font-medium">{t.toLabel}</legend>
          <div role="radiogroup" aria-label={t.toLabel} className="grid gap-3 sm:grid-cols-2">
            {(
              [
                ["recipient", Users, t.toRecipient, t.toRecipientHint],
                ["me", User, t.toMe, t.toMeHint],
              ] as const
            ).map(([value, Icon, title, hint]) => {
              const active = delivery.to === value;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setDelivery({ to: value })}
                  className={cn(
                    "relative flex items-start gap-3 rounded-xl border p-4 text-left transition-colors",
                    active ? "border-[#b10000] bg-[#fdf1ef] shadow-[inset_0_0_0_1px_#b10000]" : "border-bistre/15 bg-white hover:border-bistre/40",
                  )}
                >
                  <Icon className="mt-0.5 size-5 shrink-0 text-[#ce6a47]" strokeWidth={1.5} />
                  <span className="flex flex-col gap-0.5 pr-6">
                    <span className="font-medium">{title}</span>
                    <span className="text-sm text-bistre/70">{hint}</span>
                  </span>
                  {active && (
                    <span className="absolute right-3 top-3 grid size-5 place-items-center rounded-full bg-[#b10000] text-white">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Date */}
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-lg font-medium">{t.dateLabel}</legend>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={dateChip === "today"}
              disabled={earliest > today}
              onClick={() => {
                setPicking(false);
                setDelivery({ date: today });
              }}
              className={chip(dateChip === "today")}
            >
              {t.today}
            </button>
            <button
              type="button"
              aria-pressed={dateChip === "tomorrow"}
              onClick={() => {
                setPicking(false);
                setDelivery({ date: tomorrow });
              }}
              className={chip(dateChip === "tomorrow")}
            >
              {t.tomorrow}
            </button>
            <button type="button" aria-pressed={dateChip === "pick"} onClick={() => setPicking(true)} className={chip(dateChip === "pick")}>
              {t.pickDate}
            </button>
          </div>
          {earliest > today && <p className="text-sm text-bistre/60">{t.todayClosed}</p>}
          {dateChip === "pick" && (
            <DatePicker
              // Remounted when a chip changes the day, so the picker shows it.
              key={delivery.date}
              name="hamper_delivery_date"
              defaultValue={delivery.date || null}
              min={earliest}
              aria-label={t.dateLabel}
              onChange={(value) => setDelivery({ date: value })}
              className={cn("h-11 max-w-[280px] bg-white", invalid("date") && "border-[#b10000]")}
            />
          )}
          {invalid("date") && <p className="text-sm text-[#b10000]">{delivery.date ? messages.hamper.review.datePassed : t.required}</p>}
        </fieldset>

        {/* Who receives it */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="hd-name" className="text-sm">
              {toMe ? t.nameMe : t.nameRecipient}
            </Label>
            <Input
              id="hd-name"
              autoComplete={toMe ? "name" : "off"}
              maxLength={100}
              value={delivery.name}
              aria-invalid={invalid("name") || undefined}
              onChange={(e) => setDelivery({ name: e.target.value })}
              className="h-11 bg-white text-base"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="hd-phone" className="text-sm">
              {toMe ? t.phoneMe : t.phoneRecipient}
            </Label>
            <Input
              id="hd-phone"
              type="tel"
              autoComplete={toMe ? "tel" : "off"}
              maxLength={20}
              value={delivery.phone}
              aria-invalid={invalid("phone") || undefined}
              onChange={(e) => setDelivery({ phone: e.target.value })}
              className="h-11 bg-white text-base"
            />
          </div>
        </div>

        {/* Address: picked from the search list, like checkout */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="hd-address" className="text-sm">
            {t.addressLabel}
          </Label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-3.5 size-4 text-bistre/50" />
            <Input
              id="hd-address"
              autoComplete="off"
              role="combobox"
              aria-expanded={suggestions.length > 0}
              aria-controls="hd-address-list"
              aria-invalid={invalid("address") || undefined}
              placeholder={t.addressPlaceholder}
              value={query ?? delivery.address}
              onChange={(e) => {
                setQuery(e.target.value);
                // A new address drops the old place.
                if (delivery.lat !== null) setDelivery({ lat: null, lng: null, province: "", city: "", zip: "" });
              }}
              onBlur={() => setTimeout(() => setSuggestions([]), 150)}
              className="h-11 bg-white pl-9 text-base"
            />
            {suggestions.length > 0 && (
              <ul id="hd-address-list" role="listbox" className="absolute inset-x-0 top-full z-20 mt-1 max-h-72 overflow-y-auto rounded-lg border border-black/10 bg-white shadow-lg">
                {suggestions.map((s) => (
                  <li key={s.place_id} role="option" aria-selected={false}>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => pickPlace(s)} className="flex w-full flex-col items-start px-4 py-2.5 text-left hover:bg-ivory">
                      <span className="text-sm font-medium">{s.title}</span>
                      <span className="text-xs text-bistre/60">{s.subtitle}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {searching && <p className="text-xs text-bistre/60">{t.searching}</p>}
          {notFound && <p className="text-xs text-[#b10000]">{t.notFound}</p>}
          {delivery.lat !== null ? (
            <div className="flex flex-wrap items-center gap-3 text-sm text-bistre/80">
              <span>{format(t.picked, { area: [delivery.city, delivery.province].filter(Boolean).join(", ") || delivery.address })}</span>
              <Input
                aria-label={t.zip}
                inputMode="numeric"
                maxLength={5}
                placeholder="12345"
                value={delivery.zip}
                aria-invalid={invalid("zip") || undefined}
                onChange={(e) => setDelivery({ zip: e.target.value.replace(/\D/g, "") })}
                className="h-9 w-24 bg-white"
              />
            </div>
          ) : (
            <p className="text-xs text-bistre/60">{t.addressHint}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="hd-notes" className="text-sm">
            {t.notes}
          </Label>
          <Textarea id="hd-notes" rows={2} maxLength={500} value={delivery.notes} onChange={(e) => setDelivery({ notes: e.target.value })} className="bg-white" />
        </div>

        {showErrors && Object.values(problems).some(Boolean) && (
          <p role="alert" className="text-sm text-[#b10000]">
            {t.required}
          </p>
        )}
        <p className="text-sm text-bistre/60">{t.checkoutNote}</p>

        <div className="flex flex-col-reverse gap-3 border-t border-bistre/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <Link href={hamperStepHref("card")} className="px-2 py-3 text-center underline-offset-4 hover:underline">
            ← {messages.hamper.steps.card}
          </Link>
          <button type="button" onClick={next} className="h-14 rounded-full bg-[#690000] px-12 text-base text-white transition-opacity hover:opacity-90">
            {t.next} →
          </button>
        </div>
      </div>
    </div>
  );
}
