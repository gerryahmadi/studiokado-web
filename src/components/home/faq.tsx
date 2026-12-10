import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { getDictionary } from "@/i18n/server";
import { cn } from "@/lib/utils";
import { SectionHeading } from "./section-heading";

type Heading = { eyebrow?: string; label?: string; title: string; description: string };

// FAQ accordion (home and corporate pages). Without `heading` it shows the shared copy from `common.faq`.
export async function Faq({
  items,
  heading,
  narrow = false,
  className,
}: {
  items: { q: string; a: string }[];
  heading?: Heading;
  /** Questions in an 800px column (corporate page); full width otherwise (home page), as in Framer. */
  narrow?: boolean;
  className?: string;
}) {
  const t = (await getDictionary()).common.faq;
  const h = heading ?? { label: t.label, title: t.title, description: t.description };

  return (
    <section className={cn("relative z-10 bg-[#fffef5] px-6 pb-[100px] md:px-[60px]", className)}>
      <div className="mx-auto flex max-w-[1080px] flex-col items-center gap-[60px]">
        <SectionHeading eyebrow={h.eyebrow} label={h.label} title={h.title} description={h.description} />
        <Accordion className={cn("w-full", narrow && "max-w-[800px]")}>
          {items.map((f) => (
            <AccordionItem key={f.q} value={f.q} className="border-b border-bistre/15">
              <AccordionTrigger className="py-5 font-heading text-lg font-normal hover:no-underline">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="pb-5 text-base">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
