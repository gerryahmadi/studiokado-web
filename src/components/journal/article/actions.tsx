"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { format } from "@/i18n/format";
import { track } from "@/lib/analytics";
import { journalArticle, waHref } from "@/lib/journal-article";

const OPEN_CATALOG = "studiokado:open-catalog";

// WhatsApp link with a prefilled message; logs whatsapp_lead_click.
export function WaLink({
  text,
  context,
  mode,
  itemId,
  productName,
  className,
  children,
}: {
  text: string;
  /** Where on the page the button sits, e.g. "Right Rail Personal Assist". */
  context: string;
  mode: "personal" | "corporate";
  itemId: number;
  productName?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={waHref(text)}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={() =>
        track("whatsapp_lead_click", { topic_mode: mode, button_context: context, product_name: productName, item_id: itemId })
      }
    >
      {children}
    </a>
  );
}

// Any number of these can open the single <CatalogModal> on the page.
export function CatalogButton({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_CATALOG))}>
      {children}
    </button>
  );
}

const field =
  "w-full rounded-lg border border-bistre/25 bg-white px-3 py-2 text-sm text-bistre placeholder:text-bistre/50 focus:border-aloeswood focus:outline-none";

// Laravel has no catalog file to download: the form hands the request to the corporate team on WhatsApp.
export function CatalogModal({ articleTitle }: { articleTitle: string }) {
  const t = journalArticle.catalogModal;
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const open = () => dialog.current?.showModal();
    window.addEventListener(OPEN_CATALOG, open);
    return () => window.removeEventListener(OPEN_CATALOG, open);
  }, []);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const values = {
      name: String(data.get("name") ?? "").trim(),
      company: String(data.get("company") ?? "").trim(),
      quantity: String(data.get("quantity") ?? ""),
      title: articleTitle,
    };
    track("b2b_catalog_download_submit", { page_title: articleTitle, form_location: "journal_article", quantity_tier: values.quantity });
    window.open(waHref(format(journalArticle.whatsapp.catalog, values)), "_blank", "noopener,noreferrer");
    dialog.current?.close();
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="catalog-modal-title"
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      className="m-auto w-[min(92vw,460px)] rounded-xl border border-bistre/15 bg-white p-0 text-bistre backdrop:bg-bistre/40"
    >
      <div className="flex items-start justify-between gap-4 border-b border-bistre/15 p-5">
        <div>
          <h3 id="catalog-modal-title" className="text-lg font-bold tracking-tight">
            {t.title}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-bistre/80">{t.text}</p>
        </div>
        <button type="button" aria-label={t.close} onClick={() => dialog.current?.close()} className="grid size-8 shrink-0 place-items-center rounded-full hover:bg-cream">
          <X className="size-4" />
        </button>
      </div>
      <form onSubmit={onSubmit} className="space-y-4 p-5">
        <label className="block text-xs font-semibold">
          {t.name}
          <input name="name" required autoComplete="name" className={`${field} mt-1`} />
        </label>
        <label className="block text-xs font-semibold">
          {t.company}
          <input name="company" required autoComplete="organization" className={`${field} mt-1`} />
        </label>
        <label className="block text-xs font-semibold">
          {t.quantity}
          <select name="quantity" className={`${field} mt-1`} defaultValue={t.quantities[0]}>
            {t.quantities.map((q) => (
              <option key={q}>{q}</option>
            ))}
          </select>
        </label>
        <button type="submit" className="w-full rounded-full bg-aloeswood px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-bistre">
          {t.submit}
        </button>
        <p className="text-xs leading-relaxed text-bistre/70">{t.note}</p>
        <Link href="/corporate-merchandise" className="block text-xs font-medium text-aloeswood underline underline-offset-4">
          {t.browse}
        </Link>
      </form>
    </dialog>
  );
}

// Bottom bar below xl: hides while scrolling down, comes back when scrolling up. Lifts the floating
// WhatsApp button (--wa-offset) while it is shown.
export function MobileDock() {
  const t = journalArticle.dock;
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      setVisible(y < last || y < 200);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia("(min-width: 1280px)");
    const apply = () => {
      if (visible && !mq.matches) root.style.setProperty("--wa-offset", "64px");
      else root.style.removeProperty("--wa-offset");
    };
    apply();
    mq.addEventListener("change", apply);
    return () => {
      mq.removeEventListener("change", apply);
      root.style.removeProperty("--wa-offset");
    };
  }, [visible]);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 flex h-16 items-center border-t border-bistre/15 bg-cream/95 px-4 backdrop-blur-sm transition-[transform,opacity] duration-200 xl:hidden ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0"
      }`}
    >
      <div className="mx-auto flex w-full max-w-md items-center gap-2.5 text-xs font-medium">
        <Link
          href="/quick-hampers"
          className="flex h-10 flex-1 items-center justify-center rounded-full border border-bistre/25 bg-white px-4 transition-colors hover:border-aloeswood"
        >
          {t.quickHampers}
        </Link>
        <Link
          href="/create-hampers/occasion"
          className="flex h-10 flex-[1.25] items-center justify-center rounded-full bg-aloeswood px-4 text-white transition-colors hover:bg-bistre"
        >
          {t.createHampers}
        </Link>
      </div>
    </div>
  );
}
