"use client";

import { CalendarIcon } from "lucide-react";
import { useState } from "react";
import { enUS, id as idLocale } from "react-day-picker/locale";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useI18n } from "@/i18n/client";
import { cn } from "@/lib/utils";

// Date field shown as dd/mm/yyyy on every browser (a native <input type="date"> follows the
// browser's locale, e.g. mm/dd/yyyy). The form still submits yyyy-mm-dd under `name`, like the
// native input did, so the Laravel validators are unchanged.

const pad = (n: number) => String(n).padStart(2, "0");
const toIso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toDisplay = (d: Date) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
function fromIso(value?: string | null) {
  const m = value && /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : undefined;
}

export function DatePicker({
  id,
  name,
  defaultValue,
  min,
  required,
  className,
  onChange,
  "aria-label": ariaLabel,
}: {
  id?: string;
  name: string;
  /** yyyy-mm-dd */
  defaultValue?: string | null;
  /** yyyy-mm-dd, earliest selectable day */
  min?: string | null;
  required?: boolean;
  className?: string;
  /** Called with the picked day (yyyy-mm-dd), or "" when cleared. */
  onChange?: (value: string) => void;
  "aria-label"?: string;
}) {
  const { locale } = useI18n();
  const [value, setValue] = useState(() => fromIso(defaultValue));
  const [open, setOpen] = useState(false);
  const minDate = fromIso(min);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className="relative">
        <PopoverTrigger
          id={id}
          type="button"
          aria-label={ariaLabel}
          className={cn(
            "flex h-8 w-full items-center justify-between gap-2 rounded-lg border border-input bg-transparent px-2.5 text-left text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm",
            className,
          )}
        >
          <span className={value ? undefined : "text-muted-foreground"}>{value ? toDisplay(value) : "dd/mm/yyyy"}</span>
          <CalendarIcon className="size-4 shrink-0 opacity-70" strokeWidth={1.5} />
        </PopoverTrigger>
        {/* Carries the value and the browser's "required" check; focusing it (on a failed submit) opens the calendar. */}
        <input
          tabIndex={-1}
          aria-hidden="true"
          name={name}
          value={value ? toIso(value) : ""}
          required={required}
          onChange={() => {}}
          onFocus={() => setOpen(true)}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px w-full opacity-0"
        />
      </div>
      <PopoverContent align="start" className="w-auto bg-white p-0">
        <Calendar
          mode="single"
          locale={locale === "id" ? idLocale : enUS}
          selected={value}
          defaultMonth={value ?? minDate}
          disabled={minDate ? { before: minDate } : undefined}
          onSelect={(d) => {
            setValue(d);
            setOpen(false);
            onChange?.(d ? toIso(d) : "");
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
