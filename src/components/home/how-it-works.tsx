import { Reveal } from "@/components/shared/reveal";
import { getDictionary } from "@/i18n/server";
import { howItWorksSteps } from "@/lib/home-data";
import { SectionHeading } from "./section-heading";

// "HOW IT WORKS" in Framer: cream cards with an image area on top and centred text. Framer only has a
// placeholder there, so the area shows the step number until there is an illustration.
export async function HowItWorks() {
  const t = (await getDictionary()).home.howItWorks;

  return (
    <section className="relative z-10 bg-[#fffef5] px-6 pb-[50px] pt-[42px] text-aloeswood md:px-[60px]">
      <div className="mx-auto flex max-w-[1080px] flex-col gap-6">
        <SectionHeading eyebrow={t.eyebrow} title={t.title} description={t.description} />
        <ol className="grid w-full gap-5 md:grid-cols-3">
          {howItWorksSteps.map((key, i) => (
            <Reveal
              as="li"
              key={key}
              delay={i * 0.1}
              className="flex flex-col gap-5 rounded-lg bg-[#f2f0df] px-4 pb-8 pt-4 text-center"
            >
              <span
                aria-hidden
                className="grid h-[168px] place-items-center rounded bg-[#e6e2cc] font-heading text-5xl text-aloeswood/40"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="flex flex-col items-center gap-1">
                <h3 className="font-heading text-2xl text-black">{t.steps[key].title}</h3>
                <p className="max-w-[235px] text-[15px] leading-relaxed text-bistre">{t.steps[key].description}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
