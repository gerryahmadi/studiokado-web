import { Copyright, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { format } from "@/i18n/format";
import { getDictionary } from "@/i18n/server";

// Mirrors the "Footer" component in Framer (DESKTOP variant). Labels come from common.footer in the dictionary.
// Help keeps the vendor, shipping and returns pages, which the Framer footer does not list.
const columns = [
  {
    key: "company",
    links: [
      { key: "aboutUs", href: "/about-us" },
      { key: "createHampers", href: "/create-hampers/package" },
      { key: "quickHampers", href: "/quick-hampers" },
      { key: "corporateHampers", href: "/corporate-gift" },
      { key: "faqs", href: "/faqs" },
    ],
  },
  {
    key: "help",
    links: [
      { key: "becomeVendor", href: "/become-a-vendor" },
      { key: "shipping", href: "/shipping" },
      { key: "privacy", href: "/privacy-policy" },
      { key: "terms", href: "/terms-and-conditions" },
      { key: "returns", href: "/return-and-refunds" },
    ],
  },
  {
    key: "connect",
    links: [
      { key: "journal", href: "/journal" },
      { key: "contact", href: "/inquiry-form" },
      { key: "caseStudies", href: "/corporate-gift/projects" },
      { key: "careers", href: "/careers" },
      { key: "trackOrder", href: "/tracking-order" },
    ],
  },
] as const;

// Same accounts as the Laravel settings socmed_instagram / socmed_facebook (no YouTube channel is set there).
const socials = [
  { name: "Instagram", href: "https://www.instagram.com/studiokado.co.id/", icon: InstagramIcon },
  { name: "Facebook", href: "https://www.facebook.com/studiokado.co.id/", icon: FacebookIcon },
];

// Methods offered at checkout: QRIS and credit card (the card brands the Laravel payment page lists).
const payments = [
  { name: "QRIS", src: "/images/payment/qris.png" },
  { name: "Visa", src: "/images/payment/visa.png" },
  { name: "Mastercard", src: "/images/payment/mastercard.png" },
  { name: "JCB", src: "/images/payment/jcb.png" },
];

export async function Footer() {
  const { common } = await getDictionary();
  const t = common.footer;

  return (
    <footer className="relative z-10 bg-bistre px-8 pb-12 pt-[100px] text-[#fafafa]">
      <div className="flex flex-col justify-between gap-10 lg:flex-row">
        <div className="flex max-w-[340px] flex-col gap-6">
          <Link href="/" aria-label={common.nav.home}>
            <Image
              src="/images/layout/logo-footer.png"
              alt="Studiokado"
              width={201}
              height={54}
              className="h-[54px] w-auto"
            />
          </Link>
          <p className="text-[15px] leading-[1.6]">{t.tagline}</p>
          <address className="flex gap-3 text-[15px] leading-[1.6] not-italic">
            <MapPin className="mt-auto mb-auto size-6 shrink-0" strokeWidth={1.5} aria-hidden />
            <span>
              Menara Rajawali, Ground Floor, Jl.
              <br />
              DR. Ide Anak Agung Gde Agung
              <br />
              RT.5/RW.2, Kuningan, Jakarta 12950
            </span>
          </address>
        </div>

        <div className="grid grid-cols-2 gap-y-10 sm:grid-cols-3 lg:flex">
          {columns.map((c) => (
            <div key={c.key} className="flex flex-col gap-4 border-white/10 sm:px-10 lg:border-l">
              <h3 className="font-heading text-lg leading-[1.3] tracking-[-0.02em] text-white">
                {t.columns[c.key]}
              </h3>
              <ul className="flex flex-col gap-3 text-[15px] leading-[1.2]">
                {c.links.map((l) => (
                  <li key={l.key}>
                    <Link href={l.href} className="transition-opacity hover:opacity-70">
                      {t.links[l.key]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-16 flex flex-col gap-6 border-t border-white/10 pt-10 text-[15px] lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <div className="flex items-center gap-4">
            <span>{t.connectWithUs}</span>
            <ul className="flex items-center gap-3">
              {socials.map(({ name, href, icon: Icon }) => (
                <li key={name}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={name}
                    className="block transition-opacity hover:opacity-70"
                  >
                    <Icon />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <span aria-hidden className="hidden h-6 w-px bg-white/20 sm:block" />
          <div className="flex flex-wrap items-center gap-4">
            <span>{t.weAccept}</span>
            <ul className="flex flex-wrap items-center gap-2">
              {payments.map((p) => (
                <li key={p.name} className="flex h-8 w-12 items-center justify-center rounded bg-white px-1">
                  <Image src={p.src} alt={p.name} width={350} height={250} className="h-full w-auto object-contain" />
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="flex items-center gap-2">
          <Copyright className="size-5" strokeWidth={1.5} aria-hidden />
          {format(t.rights, { year: new Date().getFullYear() })}
        </p>
      </div>
    </footer>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <path d="M15.5 8.5H14a2 2 0 0 0-2 2V21M9 13.5h6" />
    </svg>
  );
}
