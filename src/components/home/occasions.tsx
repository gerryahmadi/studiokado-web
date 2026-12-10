import Image from "next/image";
import Link from "next/link";
import { WordReveal } from "@/components/shared/reveal";
import { getDictionary } from "@/i18n/server";
import { occasions } from "@/lib/home-data";

export async function Occasions() {
  const t = (await getDictionary()).home.occasions;

  return (
    <section className="relative z-10 flex flex-col gap-6 bg-ivory px-6 pb-[60px] pt-[52px] text-aloeswood md:px-[60px]">
      <div className="mx-auto flex max-w-[480px] flex-col items-center gap-2.5 text-center">
        <WordReveal text={t.eyebrow} className="text-sm" />
        <WordReveal as="h2" text={t.title} delay={0.1} className="font-heading text-3xl" />
        <WordReveal text={t.description} delay={0.3} stagger={0.02} className="text-[15px] leading-relaxed" />
      </div>
      <div className="flex gap-5 overflow-x-auto pb-3 [scrollbar-color:rgba(60,43,33,0.25)_transparent] [scrollbar-width:thin]">
        {occasions.items.map((o) => (
          <Link
            key={o.key}
            href={o.href}
            className="group relative size-[280px] shrink-0 overflow-hidden rounded-xl border border-ivory"
          >
            <Image
              src={o.image}
              alt={t.items[o.key]}
              fill
              sizes="280px"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
            <WordReveal
              as="span"
              text={t.items[o.key]}
              delay={0.2}
              className="absolute inset-x-0 bottom-4 text-center font-heading text-lg text-white"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}
