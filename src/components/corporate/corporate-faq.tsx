import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

// FAQ of the corporate project and category pages: a heading over an accordion, first answer open.
export function CorporateFaq({ title, items }: { title: string; items: { q: string; a: string }[] }) {
  if (items.length === 0) return null;
  return (
    <section className="flex flex-col gap-6">
      <h2 className="font-heading text-2xl md:text-3xl">{title}</h2>
      <Accordion defaultValue={[items[0].q]} className="w-full">
        {items.map((f) => (
          <AccordionItem key={f.q} value={f.q} className="border-b border-bistre/15">
            <AccordionTrigger className="py-5 text-left font-heading text-lg font-normal hover:no-underline">
              {f.q}
            </AccordionTrigger>
            <AccordionContent className="whitespace-pre-line pb-5 text-base leading-relaxed">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
