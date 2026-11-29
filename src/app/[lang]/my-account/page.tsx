import type { Metadata } from "next";
import { AccountShell } from "@/components/account/account-shell";
import { InfoCard } from "@/components/account/info-card";
import { SiteShell } from "@/components/layout/site-shell";
import { getDictionary } from "@/i18n/server";
import { requireAccount } from "@/lib/account";
import { updateAddress, updateProfile } from "@/lib/account-actions";
import { accountAvatar } from "@/lib/account-data";

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getDictionary()).account.meta.profile} | Studiokado` };
}

export default async function MyAccountPage() {
  const account = await requireAccount("/my-account");
  const t = (await getDictionary()).account.profile;

  return (
    <SiteShell>
      <AccountShell active="profile">
        <InfoCard
          title={t.contactTitle}
          avatar={accountAvatar}
          action={updateProfile}
          fields={[
            { name: "first_name", label: t.firstName, value: account.first_name },
            { name: "last_name", label: t.lastName, value: account.last_name },
            { name: "email", label: t.email, value: account.email, type: "email" },
            { name: "phone", label: t.phone, value: account.phone, type: "tel" },
          ]}
        />
        <InfoCard
          title={t.addressTitle}
          columns={1}
          action={updateAddress}
          fields={[
            { name: "recipient", label: t.recipient, value: account.address.recipient },
            { name: "address", label: t.address, value: account.address.address, multiline: true },
          ]}
        />
      </AccountShell>
    </SiteShell>
  );
}
