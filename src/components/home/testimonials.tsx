import Link from "next/link";
import { Reveal } from "@/components/shared/reveal";
import { getDictionary } from "@/i18n/server";
import { cn } from "@/lib/utils";
import { SectionHeading } from "./section-heading";
import { TestimonialSlider } from "./testimonial-slider";

export type Testimonial = { quote: string; name: string; role: string; photo: string | null };

type Heading = { eyebrow?: string; label?: string; title: string; description: string };

// Testimonials section (home and corporate pages): heading + the client-side slider.
// Without `heading` it shows the shared copy from `common.testimonials`; `cta` adds a button under the slider.
export async function Testimonials({
  items,
  heading,
  cta,
  className,
}: {
  items: Testimonial[];
  heading?: Heading;
  cta?: { label: string; href: string };
  className?: string;
}) {
  const t = (await getDictionary()).common.testimonials;
  const h = heading ?? { label: t.label, title: t.title, description: t.description };

  return (
    <section className={cn("relative z-10 bg-[#fffef5] px-6 py-10 md:px-[60px]", className)}>
      <div className="mx-auto flex max-w-[1080px] flex-col gap-24">
        <SectionHeading eyebrow={h.eyebrow} label={h.label} title={h.title} description={h.description} />
        <TestimonialSlider items={items} labels={{ rating: t.rating, previous: t.previous, next: t.next }} />
        {cta && (
          <Reveal className="-mt-12 flex justify-center">
            <Link
              href={cta.href}
              className="rounded-lg bg-bistre px-8 py-3 text-white transition-opacity hover:opacity-90"
            >
              {cta.label}
            </Link>
          </Reveal>
        )}
      </div>
    </section>
  );
}
