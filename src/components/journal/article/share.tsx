"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, Link2, Mail, MessageCircle, Share2 } from "lucide-react";
import { track } from "@/lib/analytics";
import { journalArticle } from "@/lib/journal-article";

const t = journalArticle.share;

type ShareLocation = "left_rail" | "header_meta" | "article_footer";
type Method = "whatsapp" | "linkedin" | "x_twitter" | "facebook" | "email" | "copy_link";
type ShareProps = { title: string; itemId: number };

// Built at click time from window.location so the server markup has no URL in it.
function shareUrl(method: Exclude<Method, "copy_link">, title: string, url: string) {
  const u = encodeURIComponent(url);
  const tt = encodeURIComponent(title);
  switch (method) {
    case "whatsapp":
      return `https://wa.me/?text=${encodeURIComponent(`${title} — ${url}`)}`;
    case "linkedin":
      return `https://www.linkedin.com/sharing/share-offsite/?url=${u}`;
    case "x_twitter":
      return `https://twitter.com/intent/tweet?text=${tt}&url=${u}`;
    case "facebook":
      return `https://www.facebook.com/sharer/sharer.php?u=${u}`;
    case "email":
      return `mailto:?subject=${tt}&body=${encodeURIComponent(`${title}\n\n${url}`)}`;
  }
}

function useShare({ title, itemId }: ShareProps, location: ShareLocation) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const log = (method: Method, at: ShareLocation = location) =>
    track("article_share", { method, share_location: at, item_id: itemId, page_url: window.location.href });

  const open = (method: Exclude<Method, "copy_link">, at?: ShareLocation) => {
    log(method, at);
    const href = shareUrl(method, title, window.location.href);
    if (method === "email") window.location.href = href;
    else window.open(href, "_blank", "noopener,noreferrer");
  };

  const copy = async (at?: ShareLocation) => {
    log("copy_link", at);
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2200);
  };

  return { open, copy, copied, log };
}

// lucide dropped brand icons; these are the Simple Icons glyphs.
function brand(path: string) {
  return function BrandIcon({ className }: { className?: string; strokeWidth?: number }) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
        <path d={path} />
      </svg>
    );
  };
}
const Linkedin = brand(
  "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
);
const Facebook = brand(
  "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z",
);
const XLogo = brand(
  "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z",
);

const METHODS = [
  { method: "whatsapp", label: t.whatsapp, Icon: MessageCircle },
  { method: "linkedin", label: t.linkedin, Icon: Linkedin },
  { method: "x_twitter", label: t.x, Icon: XLogo },
  { method: "facebook", label: t.facebook, Icon: Facebook },
  { method: "email", label: t.email, Icon: Mail },
] as const;

const iconButton =
  "grid size-9 place-items-center rounded-full border border-bistre/20 bg-white text-bistre transition-colors hover:border-aloeswood hover:text-aloeswood";

function Toast({ show }: { show: boolean }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-24 left-1/2 z-[70] -translate-x-1/2 rounded-full bg-bistre px-4 py-2 text-xs text-white shadow-lg transition-opacity ${
        show ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      {show && (
        <span className="flex items-center gap-1.5">
          <Check className="size-3.5" /> {t.copied}
        </span>
      )}
    </div>
  );
}

function IconRow({ share, at }: { share: ReturnType<typeof useShare>; at?: ShareLocation }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {METHODS.map(({ method, label, Icon }) => (
        <button key={method} type="button" aria-label={label} title={label} onClick={() => share.open(method, at)} className={iconButton}>
          <Icon className="size-4" strokeWidth={1.6} />
        </button>
      ))}
      <button type="button" aria-label={t.copy} title={t.copy} onClick={() => share.copy(at)} className={iconButton}>
        {share.copied ? <Check className="size-4" /> : <Link2 className="size-4" strokeWidth={1.6} />}
      </button>
    </div>
  );
}

// Under the table of contents (left rail).
export function ShareRail(props: ShareProps) {
  const share = useShare(props, "left_rail");
  return (
    <div className="mt-5 border-t border-bistre/15 pt-4">
      <p className="mb-2.5 text-xs font-medium">{t.title}</p>
      <IconRow share={share} />
      <Toast show={share.copied} />
    </div>
  );
}

// End of the article.
export function ShareFooter(props: ShareProps) {
  const share = useShare(props, "article_footer");
  return (
    <div className="mt-10 flex flex-col justify-between gap-4 rounded-xl border border-bistre/15 bg-cream p-5 sm:flex-row sm:items-center">
      <div>
        <p className="text-sm font-bold">{t.footerTitle}</p>
        <p className="mt-0.5 text-xs text-bistre/80">{t.footerText}</p>
      </div>
      <IconRow share={share} />
      <Toast show={share.copied} />
    </div>
  );
}

// Meta bar: "Share" opens a small popover right under the button with the share icons.
// Closes on Escape (focus back to the button), on a click outside, or after picking a method.
export function ShareHeader(props: ShareProps) {
  const share = useShare(props, "header_meta");
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors hover:border-aloeswood hover:text-aloeswood ${
          open ? "border-aloeswood text-aloeswood" : "border-bistre/20"
        }`}
      >
        <Share2 className="size-3.5" strokeWidth={1.75} />
        {t.button}
      </button>
      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label={t.title}
          // Any click on an icon (share or copy) has done its job: fold the popover away.
          onClick={(e) => (e.target as HTMLElement).closest("button") && setOpen(false)}
          className="absolute top-full right-0 z-30 mt-2 w-max rounded-xl border border-bistre/15 bg-white p-3 shadow-[0_8px_30px_-8px_rgba(60,43,33,0.25)] animate-in fade-in-0 slide-in-from-top-1 duration-150"
        >
          <IconRow share={share} />
        </div>
      )}
      <Toast show={share.copied} />
    </div>
  );
}
