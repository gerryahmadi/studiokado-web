import type { Metadata } from "next";
import { QuotationForm } from "@/components/corporate/quotation-form";
import { SiteShell } from "@/components/layout/site-shell";
import { getDictionary } from "@/i18n/server";
import { getAccount } from "@/lib/account";

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getDictionary()).merch.meta.quotationTitle} | Studiokado` };
}

export default async function QuotationPage() {
  // Signed-in customers get their details prefilled, and the request shows up in My Account.
  const account = await getAccount();

  return (
    <SiteShell>
      <div className="bg-white px-5">
        <QuotationForm
          defaults={{
            name: account?.name ?? "",
            company_name: account?.company.name ?? "",
            email: account?.email ?? "",
            phone: account?.phone ?? "",
          }}
        />
      </div>
    </SiteShell>
  );
}
