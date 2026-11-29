// Helpers for the article page (/journal/[slug]) that work on the admin-authored HTML:
// heading ids + table of contents, reading time and the split points for in-article product cards.

export type TocItem = { id: string; title: string; level: 2 | 3 };

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", apos: "'", nbsp: " " };

export function stripTags(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&(#?\w+);/g, (m, e: string) => ENTITIES[e] ?? (e.startsWith("#") ? String.fromCodePoint(Number(e.slice(1))) || m : m))
    .replace(/\s+/g, " ")
    .trim();
}

function slugify(text: string): string {
  return (
    text
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "section"
  );
}

/**
 * Gives every <h2>/<h3> an id (keeps one the editor already wrote) and returns them as the table of contents.
 * `reserved` are ids used elsewhere on the page (e.g. the FAQ heading) so headings don't collide with them.
 */
export function withHeadingIds(html: string, reserved: string[] = []): { html: string; toc: TocItem[] } {
  const used = new Set(reserved);
  const toc: TocItem[] = [];
  const out = html.replace(/<h([23])(\s[^>]*)?>([\s\S]*?)<\/h\1>/gi, (match, level: string, attrs = "", inner: string) => {
    const title = stripTags(inner);
    if (!title) return match;
    let id = /\sid\s*=\s*["']([^"']+)["']/i.exec(attrs)?.[1];
    if (!id) {
      const base = slugify(title);
      id = base;
      for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
      attrs = `${attrs} id="${id}"`;
    }
    used.add(id);
    toc.push({ id, title, level: Number(level) as 2 | 3 });
    return `<h${level}${attrs}>${inner}</h${level}>`;
  });
  return { html: out, toc };
}

export function readingMinutes(html: string): number {
  const words = stripTags(html).split(" ").filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

const BLOCK_TAGS = ["div", "section", "table", "ul", "ol", "blockquote", "figure"];

// True when every block tag opened in the chunk is also closed in it (so it can render on its own).
function balanced(chunk: string): boolean {
  return BLOCK_TAGS.every((tag) => {
    const open = chunk.match(new RegExp(`<${tag}[\\s>]`, "gi"))?.length ?? 0;
    const close = chunk.match(new RegExp(`</${tag}>`, "gi"))?.length ?? 0;
    return open === close;
  });
}

/**
 * Splits the article at top-level <h2>s into `slots + 1` similar-sized parts, so up to `slots` product cards
 * can sit between sections like the client design. Returns a single part when the HTML can't be split safely
 * (too few sections, or an <h2> nested inside another block).
 */
export function splitForCards(html: string, slots: number): string[] {
  const sections = html.split(/(?=<h2[\s>])/i);
  if (slots < 1 || sections.length < 3 || !sections.every(balanced)) return [html];

  // Card positions after the intro: evenly spread over the h2 sections, never before the first one.
  const count = Math.min(slots, sections.length - 2);
  const cuts = new Set<number>();
  for (let k = 1; k <= count; k++) cuts.add(1 + Math.round((k * (sections.length - 1)) / (count + 1)));

  const parts: string[] = [];
  let current = "";
  sections.forEach((section, i) => {
    if (cuts.has(i) && current) {
      parts.push(current);
      current = "";
    }
    current += section;
  });
  parts.push(current);
  return parts;
}

// Copy for the article page (/journal/[slug]); English like the rest of the journal.
export const journalArticle = {
  backToJournal: "Back to Journal",
  home: "Home",
  author: "Studiokado Curator Team",
  authorRole: "Gift & special-moment curators",
  updated: "Updated {date}",
  readingTime: "{count} min read",
  tocTitle: "Contents",
  tocMobileTitle: "Table of contents",
  tocRead: "{percent}% read",
  takeawaysTitle: "Key takeaways",
  takeawaysCount: "{count} quick points",
  takeawaysCta: "Build your own hampers →",
  faqTitle: "Frequently asked questions",
  share: {
    title: "Share this article",
    button: "Share",
    footerTitle: "Share this inspiration",
    footerText: "Send it to a friend, partner, family member or teammate who is preparing a gift.",
    close: "Close share menu",
    copy: "Copy link",
    copied: "Link copied",
    whatsapp: "Share on WhatsApp",
    linkedin: "Share on LinkedIn",
    x: "Share on X",
    facebook: "Share on Facebook",
    email: "Send by email",
  },
  productCard: {
    badge: "No minimum order",
    leadTime: "Ready to ship · Handwritten card",
    view: "View gift box",
    build: "Build your own",
  },
  sidebar: {
    personalTitle: "Personal gift boxes & Quick Hampers",
    personalText: "Pick a box, choose what goes inside and add a warm message for someone close.",
    personalFacts: [
      ["Order", "From 1 box"],
      ["Personal touch", "Handwritten card"],
      ["Delivery", "Same-day & nationwide"],
    ],
    createHampers: "Build your own hampers",
    quickHampers: "Ready-to-ship Quick Hampers",
    needAdvice: "Need a curator's advice?",
    chat: "Chat on WhatsApp",
    corporateTitle: "Gifting for your company",
    corporateNote: "Custom logo from 50 boxes · invoice & tax invoice · one address or many.",
    corporateLinks: [
      ["Corporate gifts & custom boxes", "/corporate-gift"],
      ["Corporate merchandise", "/corporate-merchandise"],
      ["Client projects", "/corporate-gift/projects"],
    ],
    catalog: "Get the corporate catalog",
  },
  authorBox: {
    title: "Written by the Studiokado Curator Team",
    text: "Drawn from our team's experience putting together thousands of personal gift boxes and corporate hamper projects across Indonesia.",
    cta: "Start building hampers →",
  },
  showcase: {
    title: "Creations & client portfolio",
    text: "From single gift boxes for the people closest to you to custom hamper projects with companies across Indonesia.",
    all: "All",
    filterLabel: "Filter projects by category",
    detail: "View details",
    personalCta: "Build personal hampers",
    corporateCta: "View corporate portfolio →",
  },
  dock: { quickHampers: "Quick Hampers", createHampers: "Build Hampers" },
  catalogModal: {
    title: "Corporate catalog & quotation",
    text: "Tell us a little about your needs and our corporate team will send the catalog and a quotation on WhatsApp.",
    close: "Close catalog dialog",
    name: "Full name & division",
    company: "Company / institution",
    quantity: "Estimated quantity",
    quantities: ["50 – 100 boxes", "100 – 300 boxes", "300 – 500 boxes", "More than 500 boxes"],
    submit: "Continue on WhatsApp",
    browse: "Or browse the merchandise catalog online →",
    note: "Custom branding starts at 50 boxes, with an invoice and tax invoice from PT Studio Kado Indonesia.",
  },
  whatsapp: {
    personal: 'Hi Studiokado, I just read "{title}" on your journal and would like help choosing a gift box.',
    product: `Hi Studiokado, I just read "{title}" and I'm interested in {product}.`,
    corporate: 'Hi Studiokado corporate team, I read "{title}" and would like to discuss corporate gifting for my company.',
    catalog: [
      "Hi Studiokado corporate team, I'd like the corporate catalog and a quotation.",
      "Name: {name}",
      "Company: {company}",
      "Quantity: {quantity}",
      "From the article: {title}",
    ].join("\n"),
  },
} as const;

// Studiokado's WhatsApp line (same as the floating "Chat with us" button), with a prefilled message.
export const waHref = (text: string) => `https://wa.me/6281282098155?text=${encodeURIComponent(text)}`;
