// About Us page (/about-us). Copy lives in the `about` dictionary (src/i18n/messages/*/about.json);
// this file keeps the non-text config: links, images and section order.

import { whatsappHref } from "./corporate-data";

export const aboutLinks = {
  collection: "/quick-hampers",
  corporate: "/corporate-gift",
  projects: "/corporate-gift/projects",
  whatsapp: whatsappHref(null),
};

// Placeholder photography from the existing site; replace with Studiokado's own studio
// documentation when available (the brief asks for real process photos, not stock).
export const aboutImages = {
  hero: "/images/home/path-personal.png",
  story: "/images/home/path-corporate.png",
};

// Anchor navigation (max six items per the brief); each key is also the section id.
export const aboutAnchors = ["story", "services", "process", "team", "corporate", "faq"] as const;

export const aboutServices = [
  { key: "custom", href: "/create-hampers/occasion" },
  { key: "quick", href: "/quick-hampers" },
  { key: "corporate", href: "/corporate-gift" },
  { key: "onboarding", href: null },
  { key: "personalized", href: null },
] as const;

export const factRows = [
  "brand",
  "services",
  "corporate",
  "moq",
  "personal",
  "shipping",
  "leadTime",
  "largeLeadTime",
  "location",
  "email",
  "whatsapp",
] as const;

export const corporateEmail = "corporate@studiokado.co.id";
export const whatsappDisplay = "+62 812-8209-8155";

// schema.org FAQPage for the questions shown on the page.
export function faqJsonLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}
