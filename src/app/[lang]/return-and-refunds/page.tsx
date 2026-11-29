import { Check, Mail, MessageCircle, X } from "lucide-react";
import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import {
  PolicyBullets,
  PolicyCards,
  PolicyContact,
  PolicyFaq,
  PolicyHero,
  PolicyLink,
  PolicyPage,
  PolicySection,
  PolicySteps,
} from "@/components/policy/policy-blocks";
import { policyContact, policyLinks } from "@/components/policy/policy-data";
import { Reveal } from "@/components/shared/reveal";
import { getDictionary } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { returns } = await getDictionary();
  return { title: returns.meta.title, description: returns.meta.description };
}

// Returns, replacements & guarantee policy, from the "return-and-refunds" brief in the Company Page Notion.
export default async function ReturnAndRefundsPage() {
  const { returns: t } = await getDictionary();
  const eligibility = [
    { ...t.eligibility.eligible, icon: Check, tone: "bg-[#e7f0e4] text-[#2f5d2a]" },
    { ...t.eligibility.ineligible, icon: X, tone: "bg-[#f6e3df] text-[#8a2a1c]" },
  ];

  return (
    <SiteShell>
      <PolicyPage>
        <PolicyHero {...t.hero} />

        <PolicySection label={t.policy.label} title={t.policy.title} description={t.policy.description}>
          <PolicyCards items={t.policy.items} numbered columns={2} />
        </PolicySection>

        <PolicySection label={t.eligibility.label} title={t.eligibility.title}>
          <div className="grid gap-4 md:grid-cols-2 md:gap-5">
            {eligibility.map(({ icon: Icon, tone, ...group }, i) => (
              <Reveal key={group.title} delay={i * 0.1} className="flex flex-col gap-5 rounded-xl border border-bistre/10 bg-white p-7">
                <div className="flex items-center gap-3">
                  <span className={`flex size-9 items-center justify-center rounded-full ${tone}`}>
                    <Icon aria-hidden className="size-5" strokeWidth={2} />
                  </span>
                  <div className="flex flex-col">
                    <h3 className="text-lg font-bold">{group.title}</h3>
                    <span className="text-sm text-[#030607]/60">{group.subtitle}</span>
                  </div>
                </div>
                <PolicyBullets items={group.items} />
              </Reveal>
            ))}
          </div>
        </PolicySection>

        <PolicySection label={t.requirements.label} title={t.requirements.title} description={t.requirements.description}>
          <ol className="grid gap-4 md:grid-cols-3 md:gap-5">
            {t.requirements.items.map((item, i) => (
              <Reveal
                as="li"
                key={item.title}
                delay={i * 0.08}
                className="flex flex-col gap-3 rounded-xl border border-bistre/10 bg-white p-7"
              >
                <span className="flex size-9 items-center justify-center rounded-full bg-bistre font-heading text-white">
                  {i + 1}
                </span>
                <h3 className="text-lg font-bold leading-snug">{item.title}</h3>
                <p className="leading-relaxed text-[#030607]/80">{item.description}</p>
                {item.points.length > 0 && <PolicyBullets items={item.points} className="text-[#030607]/80" />}
                {item.note && <p className="rounded-lg bg-ivory px-4 py-3 text-sm leading-relaxed">{item.note}</p>}
              </Reveal>
            ))}
          </ol>
        </PolicySection>

        <PolicySection id="claim" label={t.steps.label} title={t.steps.title}>
          <PolicySteps items={t.steps.items} />
          <div className="grid gap-4 md:grid-cols-2 md:gap-5">
            <Reveal className="flex flex-col gap-5 rounded-xl border border-bistre/10 bg-white p-7">
              <div className="flex flex-col gap-2">
                <h3 className="text-lg font-bold">{t.steps.channels.title}</h3>
                <p className="text-[#030607]/80">{t.steps.channels.description}</p>
              </div>
              <ul className="flex flex-col gap-4">
                <li className="flex gap-3">
                  <Mail aria-hidden className="mt-0.5 size-5 shrink-0 text-aloeswood" strokeWidth={1.5} />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm text-[#030607]/60">{t.steps.channels.emailLabel}</span>
                    <a href={`mailto:${policyContact.email}`} className="underline-offset-4 hover:underline">
                      {policyContact.email}
                    </a>
                    <span className="text-sm">{t.steps.channels.emailHint}</span>
                  </div>
                </li>
                <li className="flex gap-3">
                  <MessageCircle aria-hidden className="mt-0.5 size-5 shrink-0 text-aloeswood" strokeWidth={1.5} />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm text-[#030607]/60">{t.steps.channels.whatsappLabel}</span>
                    <a
                      href={policyContact.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline-offset-4 hover:underline"
                    >
                      {policyContact.whatsapp}
                    </a>
                    <span className="text-sm">{t.steps.channels.whatsappHint}</span>
                  </div>
                </li>
              </ul>
            </Reveal>
            <Reveal delay={0.1} className="flex flex-col gap-5 rounded-xl border border-bistre/10 bg-white p-7">
              <h3 className="text-lg font-bold">{t.steps.details.title}</h3>
              <PolicyBullets items={t.steps.details.items} />
            </Reveal>
          </div>
        </PolicySection>

        <PolicySection label={t.special.label} title={t.special.title}>
          <div className="grid gap-4 md:grid-cols-2 md:gap-5">
            {t.special.groups.map((g, i) => (
              <Reveal key={g.title} delay={i * 0.1} className="flex flex-col gap-4 rounded-xl border border-bistre/10 bg-white p-7">
                <h3 className="text-lg font-bold leading-snug">
                  {String.fromCharCode(65 + i)}. {g.title}
                </h3>
                <PolicyBullets items={g.items} className="text-[#030607]/80" />
              </Reveal>
            ))}
          </div>
          <PolicyLink href={policyLinks.shipping}>{t.shippingCta}</PolicyLink>
        </PolicySection>

        <PolicyFaq {...t.faq} />

        <PolicyContact t={t.contact} />
      </PolicyPage>
    </SiteShell>
  );
}
