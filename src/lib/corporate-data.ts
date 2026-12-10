// Corporate pages (/corporate-gift, /corporate-gift/projects, /corporate-gift/projects/[slug]).
// Projects, client logos, merchandise banners, testimonials and FAQ come from the Laravel CMS
// (GET /api/corporate, /api/corporate/projects, /api/corporate/projects/{slug}).
// The page copy has no CMS field in Laravel; it lives in the `corporate` dictionary
// (src/i18n/messages/*/corporate.json). This file keeps the non-text config.

import { Boxes, Clock, Headset, Palette, Tags, Truck } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/messages/en";
import { laravelHeaders, laravelUrl } from "./api";

const img = (name: string) => `/images/corporate/${name}`;

export const corporateProjectHref = (slug: string) => `/corporate-gift/projects/${encodeURIComponent(slug)}`;

// Category pages keep the old site's URLs (/corporate-hampers/all-projects/<category slug>).
export const corporateCategoryHref = (slug: string) => `/corporate-hampers/all-projects/${encodeURIComponent(slug)}`;

// Step-by-step corporate brief form; `occasion` (a category slug) preselects the first step.
export const corporateBriefHref = (occasion?: string | null) =>
  occasion ? `/corporate-gift/brief?occasion=${encodeURIComponent(occasion)}` : "/corporate-gift/brief";

// Studiokado's main WhatsApp line; used when the Laravel setting cta_whatsapp is empty.
const FALLBACK_WHATSAPP = "6281282098155";
export const whatsappHref = (number: string | null, text?: string) =>
  `https://wa.me/${(number || FALLBACK_WHATSAPP).replace(/\D/g, "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

// Shown as text on the category pages and the project page call-to-action.
export const corporateContact = { email: "corporate@studiokado.co.id", whatsapp: "+62 812-8209-8155" };

export const corporateHero = {
  image: img("hero.png"), // used when no corporate banner is uploaded in the admin
  // Landing hero when the admin has no "Corporate Gift - hero (new site)" banner: the Framer photo and text color.
  landingImage: img("hero-framer.jpg"),
  landingColor: "#0f3e98",
  primaryHref: "/corporate-gift/brief",
  // Laravel has no single catalog file; the merchandise catalog page stands in for it.
  secondaryHref: "/corporate-merchandise",
};

export const whyUsCards = ["brand", "logistics", "manager"] as const;
// Icons of the Why Studiokado and Order details cards (Framer uses Palette, Truck, Headset; its order-details
// cards only have placeholder icons, so these pick ones that fit each card).
export const whyUsIcons = { brand: Palette, logistics: Truck, manager: Headset } as const;
export const orderDetailIcons = { moq: Boxes, pricing: Tags, leadTime: Clock } as const;

export const orderDetailCards = ["moq", "pricing", "leadTime"] as const;

// "OUR EXPERTISE" cards (Framer frame IXUCG0wzS). Keys other than "all" are CorporateCategory slugs;
// copy in corporate.customGifts.cards.
export const expertiseCards = [
  { key: "all", image: img("expertise-all.png") },
  { key: "employee-welcome-kit", image: img("expertise-welcome-kit.png") },
  { key: "company-anniversary", image: img("expertise-anniversary.png") },
  { key: "company-events", image: img("expertise-event.png") },
  { key: "employee-appreciation", image: img("expertise-employee.png") },
  { key: "client-appreciation", image: img("expertise-client.png") },
] as const;

// A card opens its category page once that page is live, the portfolio otherwise.
export const expertiseHref = (key: (typeof expertiseCards)[number]["key"], liveSlugs: string[]) =>
  key !== "all" && liveSlugs.includes(key) ? corporateCategoryHref(key) : "/corporate-gift/projects";

// "SEAMLESS PROCESS" steps; copy in corporate.process.steps.
export const processSteps = ["brief", "quote", "approval", "delivery"] as const;
export const processImage = img("process.png");

export const merchandiseHref = "/corporate-merchandise";

export const corporateSpecialists = [
  { key: "adyn", name: "Adyn", image: img("contact-adyn.png") },
  { key: "dea", name: "Dea", image: img("contact-dea.png") },
] as const;

export const portfolio = {
  ctaHref: "/corporate-gift/brief",
  cardsPerRow: 4,
};

// Copy of a category page (corporate-categories.json, editable in the CMS), keyed by CorporateCategory slug.
export type CategoryCopy = Dictionary["corporateCategories"]["company-anniversary"];

export function categoryCopy(dictionary: Dictionary, slug: string | null | undefined): CategoryCopy | null {
  if (!slug) return null;
  return (dictionary.corporateCategories as Record<string, CategoryCopy>)[slug] ?? null;
}

// A category page goes live once its copy has body text (an intro or the "tailored" paragraphs); until
// then it returns 404 and nothing links to it. Employee Welcome Kit has no copy from the client yet.
export const categoryPageLive = (copy: CategoryCopy | null): copy is CategoryCopy =>
  Boolean(copy && (copy.hero.intro.trim() || copy.tailored.paragraphs.some((p) => p.trim())));

// Category slugs whose page is live, for client components that only get a slug.
export const liveCategorySlugs = (dictionary: Dictionary) =>
  Object.keys(dictionary.corporateCategories).filter((slug) => categoryPageLive(categoryCopy(dictionary, slug)));

export const projectDetailBackHref = "/corporate-gift/projects";

export type CorporateProject = { slug: string; client: string; category: string; image: string | null };

export type CorporateLandingResponse = {
  hero_image: string | null;
  /** Admin: Banner Images > "Corporate Gift - hero (new site)"; color is the heading/text color. */
  hero: { image: string | null; image_mobile: string | null; color: string | null } | null;
  whatsapp: string | null;
  logos: { image: string; link: string | null }[];
  featured_projects: CorporateProject[];
  merchandise: { image: string; title: string; subtitle: string }[];
  testimonials: { quote: string; name: string; role: string; photo: string | null }[];
  faq: { q: string; a: string }[];
};

export type CorporateProjectsResponse = {
  hero_image: string | null;
  whatsapp: string | null;
  categories: { slug: string; title: string; projects: CorporateProject[] }[];
};

export type CorporateProjectDetail = {
  slug: string;
  title: string;
  /** Page heading (Titles tab in the admin), the client name when not set. */
  heading: string;
  category: string | null;
  category_slug: string | null;
  subtitle: string | null;
  images: string[];
  date: string | null;
  location: string | null;
  details: { client: string | null; occasion: string | null; gift_set: string | null; services: string | null };
  // `about`, `content` and `sections[].html` are admin-authored HTML from the corporate CMS.
  about: string | null;
  /** "What's Inside" and "How the Project Ran", one rich-text field. */
  content: string | null;
  /** Project FAQ; empty means use the category page's FAQ. */
  faq: { q: string; a: string }[];
  /** Closing call-to-action of this project; empty fields fall back to the category's `detailCta`. */
  cta: { title: string | null; text: string | null };
  /** Legacy Content 1 / Content 2 blocks, shown while `about` and `content` are both empty. */
  sections: { title: string | null; html: string | null; image: string | null }[];
  whatsapp: string | null;
  meta: { title: string; description: string | null };
  related: CorporateProject[];
};

// `locale` picks the en/id copy Laravel stores for the corporate pages (see Laravel's SetApiLocale).
async function corporateFetch<T>(path: string, locale: Locale): Promise<T | null> {
  const res = await fetch(laravelUrl(`${path}?locale=${locale}`), {
    headers: laravelHeaders(),
    next: { revalidate: 300 },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Corporate API ${path} failed: ${res.status} ${res.statusText}`);
  return (await res.json()) as T;
}

export const getCorporateLanding = async (locale: Locale) =>
  (await corporateFetch<CorporateLandingResponse>("/api/corporate", locale))!;

export const getCorporateProjects = async (locale: Locale) =>
  (await corporateFetch<CorporateProjectsResponse>("/api/corporate/projects", locale))!;

// null when the project doesn't exist.
// Fields added to the API later are defaulted, so a response cached (or served) from before they existed
// still renders: the web and Laravel are deployed separately.
export const getCorporateProject = async (slug: string, locale: Locale): Promise<CorporateProjectDetail | null> => {
  const p = await corporateFetch<Partial<CorporateProjectDetail>>(`/api/corporate/projects/${encodeURIComponent(slug)}`, locale);
  if (!p) return null;
  return {
    ...p,
    heading: p.heading ?? p.title,
    category_slug: p.category_slug ?? null,
    date: p.date ?? null,
    location: p.location ?? null,
    details: { client: null, occasion: null, gift_set: null, services: null, ...p.details },
    about: p.about ?? null,
    content: p.content ?? null,
    faq: p.faq ?? [],
    cta: { title: null, text: null, ...p.cta },
    sections: p.sections ?? [],
    images: p.images ?? [],
    related: p.related ?? [],
    whatsapp: p.whatsapp ?? null,
  } as CorporateProjectDetail;
};
