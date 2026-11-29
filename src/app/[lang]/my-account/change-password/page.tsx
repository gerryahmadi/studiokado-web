import type { Metadata } from "next";
import { AccountShell } from "@/components/account/account-shell";
import { ChangePasswordForm } from "@/components/account/change-password-form";
import { SiteShell } from "@/components/layout/site-shell";
import { getDictionary } from "@/i18n/server";
import { requireAccount } from "@/lib/account";

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getDictionary()).account.meta.password} | Studiokado` };
}

export default async function ChangePasswordPage() {
  const account = await requireAccount("/my-account/change-password");

  return (
    <SiteShell>
      <AccountShell active="password">
        <ChangePasswordForm hasPassword={account.has_password} />
      </AccountShell>
    </SiteShell>
  );
}
