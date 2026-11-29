"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { WordReveal } from "@/components/shared/reveal";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Dictionary } from "@/i18n/messages/en";
import type { FormState } from "@/lib/account-actions";
import { submitVendorApplication } from "@/lib/vendor-actions";
import {
  vendorCatalogMaxBytes,
  vendorCategories,
  vendorLicenses,
  vendorPriceRanges,
  vendorRoles,
} from "@/lib/vendor-data";

const fieldClass = "h-11 rounded-lg border-bistre/30 bg-white px-3.5";

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={htmlFor} className="text-sm">
        {label}
      </Label>
      {children}
    </div>
  );
}

function GroupTitle({ children }: { children: string }) {
  return <WordReveal as="h3" text={children} className="font-heading text-xl" />;
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-sm text-[#b10000]">{message}</p> : null;
}

type T = Dictionary["vendor"]["form"];

// Single-choice dropdown. Controlled so the value survives the form reset React does after each submit.
function Choice<K extends string>({
  id,
  name,
  keys,
  labels,
  placeholder,
  value,
  onChange,
}: {
  id: string;
  name: string;
  keys: readonly K[];
  labels: Record<K, string>;
  placeholder: string;
  value: string | null;
  onChange: (v: string | null) => void;
}) {
  return (
    <Select
      name={name}
      required
      items={keys.map((k) => ({ value: k, label: labels[k] }))}
      value={value}
      onValueChange={(v) => onChange(v as string | null)}
    >
      <SelectTrigger id={id} className={`${fieldClass} w-full`}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {keys.map((k) => (
          <SelectItem key={k} value={k}>
            {labels[k]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

// `t` is vendor.form from the dictionary, passed down by the (server) page.
export function VendorForm({ t }: { t: T }) {
  const [state, action, pending] = useActionState(submitVendorApplication, { status: "idle" } as FormState);
  const [role, setRole] = useState<string | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [priceRange, setPriceRange] = useState<string | null>(null);
  const [licenses, setLicenses] = useState<string[]>([]);
  const [fileError, setFileError] = useState<string>();

  const error = (name: string) => (state.status === "error" ? state.errors?.[name]?.[0] : undefined);
  const typed = (name: string) => (state.status === "error" ? state.values?.[name] : undefined);
  const toggleLicense = (l: string) =>
    setLicenses((cur) => (cur.includes(l) ? cur.filter((x) => x !== l) : [...cur, l]));

  if (state.status === "saved") {
    return (
      <div role="status" className="flex flex-col items-center gap-6 py-16 text-center">
        <h3 className="font-heading text-2xl md:text-3xl">{t.success.title}</h3>
        <p className="max-w-md">{t.success.message}</p>
        <Link
          href="/"
          className="rounded-full bg-[#690000] px-[30px] py-[15px] text-white transition-opacity hover:opacity-90"
        >
          {t.success.cta}
        </Link>
      </div>
    );
  }

  const input = (name: string, props: React.ComponentProps<typeof Input> = {}) => (
    <>
      <Input id={name} name={name} defaultValue={typed(name)} className={fieldClass} {...props} />
      <FieldError message={error(name)} />
    </>
  );

  return (
    <form
      action={action}
      // Block oversized files before uploading them; Laravel enforces the same limit.
      onSubmit={(e) => {
        const file = (e.currentTarget.elements.namedItem("catalog") as HTMLInputElement | null)?.files?.[0];
        if (file && file.size > vendorCatalogMaxBytes) {
          e.preventDefault();
          setFileError(t.catalogTooLarge);
        }
      }}
      className="flex w-full flex-col gap-9"
    >
      <fieldset className="flex flex-col gap-4">
        <GroupTitle>{t.groups.contact}</GroupTitle>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label={t.fields.name} htmlFor="name">
            {input("name", { required: true, maxLength: 100, autoComplete: "name", placeholder: t.placeholders.name })}
          </Field>
          <Field label={t.fields.role} htmlFor="role">
            <Choice
              id="role"
              name="role"
              keys={vendorRoles}
              labels={t.options.role}
              placeholder={t.placeholders.select}
              value={role}
              onChange={setRole}
            />
            <FieldError message={error("role")} />
          </Field>
          <Field label={t.fields.phone} htmlFor="phone">
            {input("phone", { type: "tel", required: true, maxLength: 20, autoComplete: "tel", placeholder: t.placeholders.phone })}
          </Field>
          <Field label={t.fields.email} htmlFor="email">
            {input("email", { type: "email", required: true, maxLength: 150, autoComplete: "email", placeholder: t.placeholders.email })}
          </Field>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <GroupTitle>{t.groups.brand}</GroupTitle>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label={t.fields.brand} htmlFor="brand">
            {input("brand", { required: true, maxLength: 150, autoComplete: "organization", placeholder: t.placeholders.brand })}
          </Field>
          <Field label={t.fields.city} htmlFor="city">
            {input("city", { required: true, maxLength: 100, placeholder: t.placeholders.city })}
          </Field>
          <Field label={t.fields.website} htmlFor="website">
            {input("website", { type: "url", maxLength: 255, placeholder: t.placeholders.website })}
          </Field>
          <Field label={t.fields.instagram} htmlFor="instagram">
            {input("instagram", { maxLength: 100, placeholder: t.placeholders.instagram })}
          </Field>
        </div>
        <Field label={t.fields.marketplace} htmlFor="marketplace">
          {input("marketplace", { type: "url", maxLength: 255, placeholder: t.placeholders.marketplace })}
        </Field>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <GroupTitle>{t.groups.product}</GroupTitle>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label={t.fields.category} htmlFor="category">
            <Choice
              id="category"
              name="category"
              keys={vendorCategories}
              labels={t.options.category}
              placeholder={t.placeholders.select}
              value={category}
              onChange={setCategory}
            />
            <FieldError message={error("category")} />
          </Field>
          <Field label={t.fields.priceRange} htmlFor="price_range">
            <Choice
              id="price_range"
              name="price_range"
              keys={vendorPriceRanges}
              labels={t.options.priceRange}
              placeholder={t.placeholders.select}
              value={priceRange}
              onChange={setPriceRange}
            />
            <FieldError message={error("price_range")} />
          </Field>
        </div>

        <div role="group" aria-labelledby="licenses-label" className="flex flex-col gap-2">
          <span id="licenses-label" className="text-sm font-medium">
            {t.fields.licenses}
          </span>
          <div className="flex flex-wrap gap-3">
            {vendorLicenses.map((l) => {
              const selected = licenses.includes(l);
              return (
                <button
                  key={l}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleLicense(l)}
                  className={`h-10 rounded-full border border-bistre px-4 text-sm transition-colors ${
                    selected ? "bg-bistre text-white" : "bg-transparent hover:bg-bistre/10"
                  }`}
                >
                  {t.options.licenses[l]}
                </button>
              );
            })}
          </div>
          {licenses.map((l) => (
            <input key={l} type="hidden" name="licenses" value={l} />
          ))}
          <FieldError message={error("licenses")} />
        </div>

        <Field label={t.fields.catalog} htmlFor="catalog">
          <input
            id="catalog"
            name="catalog"
            type="file"
            accept="application/pdf,.pdf"
            onChange={() => setFileError(undefined)}
            className="rounded-lg border border-bistre/30 bg-white px-3.5 py-2.5 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-bistre/10 file:px-4 file:py-1.5 file:text-sm"
          />
          <p className="text-xs text-[#030607]/60">{t.fields.catalogHint}</p>
          <FieldError message={fileError ?? error("catalog")} />
        </Field>

        <Field label={t.fields.notes} htmlFor="notes">
          <Textarea
            id="notes"
            name="notes"
            rows={5}
            maxLength={5000}
            defaultValue={typed("notes")}
            placeholder={t.placeholders.notes}
            className="rounded-lg border-bistre/30 bg-white px-3.5 py-3"
          />
          <FieldError message={error("notes")} />
        </Field>
      </fieldset>

      {state.status === "error" && (
        <p role="alert" className="text-center text-sm text-[#b10000]">
          {state.errors ? t.checkFields : state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-[#690000] px-[30px] py-[15px] text-white transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {pending ? t.submitting : t.submit}
      </button>
    </form>
  );
}
