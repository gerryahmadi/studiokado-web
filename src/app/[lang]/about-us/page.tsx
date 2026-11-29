import type { Metadata } from "next";
import { AboutLanding } from "@/components/about/about-landing";
import { SiteShell } from "@/components/layout/site-shell";
import { getDictionary } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { about } = await getDictionary();
  return { title: about.meta.title, description: about.meta.description };
}

export default function AboutUsPage() {
  return (
    <SiteShell>
      <AboutLanding />
    </SiteShell>
  );
}
