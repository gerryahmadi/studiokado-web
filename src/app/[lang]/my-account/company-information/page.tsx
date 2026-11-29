import type { Metadata } from "next";
import { AccountShell } from "@/components/account/account-shell";
import { InfoCard } from "@/components/account/info-card";
import { SiteShell } from "@/components/layout/site-shell";
import { getDictionary } from "@/i18n/server";
import { requireAccount } from "@/lib/account";
import { updateCompany } from "@/lib/account-actions";

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getDictionary()).account.meta.company} | Studiokado` };
}

export default async function CompanyInformationPage() {
  const { company } = await requireAccount("/my-account/company-information");
  const t = (await getDictionary()).account.company;

  return (
    <SiteShell>
      <AccountShell active="company">
        <InfoCard
          title={t.basicTitle}
          action={updateCompany}
          fields={[
            { name: "name", label: t.name, value: company.name },
            { name: "industry", label: t.industry, value: company.industry },
            { name: "website", label: t.website, value: company.website },
            { name: "email", label: t.email, value: company.email, type: "email" },
            { name: "phone", label: t.phone, value: company.phone, type: "tel" },
          ]}
        />
        <InfoCard
          title={t.addressTitle}
          columns={1}
          action={updateCompany}
          fields={[{ name: "address", label: t.address, value: company.address, multiline: true }]}
        />
        <InfoCard
          title={t.taxTitle}
          columns={1}
          action={updateCompany}
          fields={[
            { name: "npwp", label: t.npwp, value: company.npwp },
            { name: "tax_name", label: t.taxName, value: company.tax_name },
          ]}
        />
      </AccountShell>
    </SiteShell>
  );
}
