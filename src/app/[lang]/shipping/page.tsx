import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import {
  PolicyBullets,
  PolicyCards,
  PolicyContact,
  PolicyFaq,
  PolicyHero,
  PolicyLink,
  PolicyNote,
  PolicyPage,
  PolicySection,
  PolicyTable,
} from "@/components/policy/policy-blocks";
import { policyLinks } from "@/components/policy/policy-data";
import { Reveal } from "@/components/shared/reveal";
import { getDictionary } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { shipping } = await getDictionary();
  return { title: shipping.meta.title, description: shipping.meta.description };
}

// Shipping information & policy, from the "shipping" brief in the Company Page Notion.
export default async function ShippingPage() {
  const { shipping: t } = await getDictionary();

  return (
    <SiteShell>
      <PolicyPage>
        <PolicyHero {...t.hero} />

        <PolicySection id="lead-time" label={t.leadTime.label} title={t.leadTime.title} description={t.leadTime.description}>
          <PolicyTable columns={t.leadTime.columns} rows={t.leadTime.rows} />
          <PolicyNote>{t.leadTime.note}</PolicyNote>
        </PolicySection>

        <PolicySection label={t.processing.label} title={t.processing.title} description={t.processing.description}>
          <PolicyCards items={t.processing.items} numbered />
        </PolicySection>

        <PolicySection label={t.couriers.label} title={t.couriers.title} description={t.couriers.description}>
          <ul className="grid gap-4 md:grid-cols-3 md:gap-5">
            {t.couriers.items.map((c, i) => (
              <Reveal
                as="li"
                key={c.title}
                delay={i * 0.08}
                className="flex flex-col gap-4 rounded-xl border border-bistre/10 bg-white p-7"
              >
                <h3 className="text-lg font-bold leading-snug">{c.title}</h3>
                <dl className="flex flex-col gap-3 text-[#030607]/80">
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-aloeswood">{t.couriers.partnersLabel}</dt>
                    <dd className="leading-relaxed">{c.partners}</dd>
                  </div>
                  {c.bestFor && (
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-aloeswood">{t.couriers.bestForLabel}</dt>
                      <dd className="leading-relaxed">{c.bestFor}</dd>
                    </div>
                  )}
                </dl>
              </Reveal>
            ))}
          </ul>
        </PolicySection>

        <PolicySection label={t.corporate.label} title={t.corporate.title} description={t.corporate.description}>
          <PolicyCards items={t.corporate.items} columns={2} />
        </PolicySection>

        <PolicySection label={t.packaging.label} title={t.packaging.title} description={t.packaging.description}>
          <PolicyCards items={t.packaging.items} />
          <Reveal className="flex flex-col gap-5 rounded-xl bg-bistre p-7 text-[#fafafa] md:p-10">
            <h3 className="font-heading text-xl md:text-2xl">{t.packaging.guarantee.title}</h3>
            <p>{t.packaging.guarantee.description}</p>
            <PolicyBullets items={t.packaging.guarantee.points} className="[&_span[aria-hidden]]:bg-sandwisp" />
            <PolicyLink href={policyLinks.returns} inverted>
              {t.packaging.guarantee.cta}
            </PolicyLink>
          </Reveal>
        </PolicySection>

        <PolicySection label={t.costs.label} title={t.costs.title}>
          <PolicyCards items={t.costs.items} columns={2} />
          <PolicyLink href={policyLinks.tracking}>{t.costs.cta}</PolicyLink>
        </PolicySection>

        <PolicyFaq {...t.faq} />

        <PolicyContact t={t.contact} />
      </PolicyPage>
    </SiteShell>
  );
}
