import type { Metadata } from "next";
import { CareersLanding } from "@/components/careers/careers-landing";
import { SiteShell } from "@/components/layout/site-shell";
import { getDictionary } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { careers } = await getDictionary();
  // The SEO title from the brief already names the brand, so no " | Studiokado" suffix.
  return { title: careers.meta.title, description: careers.meta.description };
}

export default function CareersPage() {
  return (
    <SiteShell>
      <CareersLanding />
    </SiteShell>
  );
}
