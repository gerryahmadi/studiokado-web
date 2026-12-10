import Image from "next/image";
import Link from "next/link";
import { WordReveal } from "@/components/shared/reveal";
import { getDictionary } from "@/i18n/server";
import { specialEvent } from "@/lib/home-data";

// Call-to-action at the bottom of the page: "CORPORATE ORDERS" on the home page (brief form),
// the personal version on /personal-gift (inquiry form, no eyebrow).
export async function SpecialEvent({ variant = "corporate" }: { variant?: "corporate" | "personal" }) {
  const { home } = await getDictionary();
  const t: { eyebrow?: string; title: string; description: string; cta: string } =
    variant === "corporate" ? home.corporateOrders : home.specialEvent;

  return (
    <section className="relative z-10 bg-[#fffef5] px-6 py-6 md:px-[50px]">
      <div className="flex flex-col items-center gap-2.5 rounded-xl bg-ivory p-8 md:flex-row">
        <div className="relative h-[223px] w-full shrink-0 overflow-hidden md:w-[350px]">
          <Image
            src={specialEvent.image}
            alt=""
            fill
            sizes="(min-width: 768px) 350px, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-1 flex-col items-start gap-5 p-5">
          <div className="flex flex-col gap-3">
            {t.eyebrow && <p className="text-sm">{t.eyebrow}</p>}
            <WordReveal as="h2" text={t.title} className="font-heading text-4xl md:text-5xl" />
            <p className="text-sm">{t.description}</p>
          </div>
          <Link
            href={specialEvent.href[variant]}
            className="rounded-lg bg-aloeswood px-[30px] py-[15px] text-white transition-opacity hover:opacity-90"
          >
            {t.cta}
          </Link>
        </div>
      </div>
    </section>
  );
}
