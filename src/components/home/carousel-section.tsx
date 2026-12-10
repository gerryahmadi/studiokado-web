import { WordReveal } from "@/components/shared/reveal";

// Faint grid lines ("PaperBackground" code component in Framer: grid, 52px, 0.5px, 20% opacity).
export const gridPaper = {
  backgroundImage:
    "linear-gradient(rgba(60,43,33,0.1) 0.5px, transparent 0.5px), linear-gradient(90deg, rgba(60,43,33,0.1) 0.5px, transparent 0.5px)",
  backgroundSize: "52px 52px",
};

// Section with a centred eyebrow, title and description over a row of cards (as in Framer: no arrow
// buttons). The row scrolls sideways when the cards don't fit; a thin scrollbar shows for mouse users.
export function CarouselSection({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className="relative z-10 flex flex-col gap-6 bg-[#fffef5] px-6 pb-[60px] pt-10 text-aloeswood md:px-[60px]"
      style={gridPaper}
    >
      <div className="mx-auto flex max-w-[480px] flex-col items-center gap-2.5 text-center">
        {eyebrow && <WordReveal text={eyebrow} className="text-sm" />}
        <WordReveal as="h2" text={title} delay={0.1} className="font-heading text-3xl" />
        {description && <WordReveal text={description} delay={0.3} stagger={0.02} className="text-[15px] leading-relaxed" />}
      </div>
      <div className="flex gap-6 overflow-x-auto pb-3 text-bistre [scrollbar-color:rgba(60,43,33,0.25)_transparent] [scrollbar-width:thin]">
        {children}
      </div>
    </section>
  );
}
