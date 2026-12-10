import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

// Row of "Card 2" cards from Framer: an icon, a title in the heading font and a short text.
// "outlined": light border, left-aligned (Why Studiokado). "plain": no border, centred (Order details).
export function FeatureCards({
  cards,
  variant = "outlined",
}: {
  cards: { title: string; description: string; icon: LucideIcon }[];
  variant?: "outlined" | "plain";
}) {
  const plain = variant === "plain";
  return (
    <ol className="grid w-full gap-4 md:grid-cols-3 md:gap-5">
      {cards.map(({ title, description, icon: Icon }, i) => (
        <Reveal
          as="li"
          key={title}
          delay={i * 0.1}
          className={cn(
            "flex flex-col gap-6 rounded-xl p-10",
            plain ? "items-center text-center" : "border border-[#ececec] bg-[#fffef5]",
          )}
        >
          <Icon aria-hidden className={plain ? "size-12" : "size-10"} strokeWidth={1.2} />
          <div className={cn("flex flex-col gap-3", plain && "items-center")}>
            <h3 className="font-heading text-xl text-black">{title}</h3>
            <p className="text-[15px] leading-relaxed text-black">{description}</p>
          </div>
        </Reveal>
      ))}
    </ol>
  );
}
