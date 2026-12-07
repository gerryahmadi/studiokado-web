import type { Metadata } from "next";
import { OccasionStep } from "@/components/hamper/occasion-step";
import { SiteShell } from "@/components/layout/site-shell";
import { getDictionary } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { hamper, common } = await getDictionary();
  return { title: `${hamper.meta.occasion} | ${common.meta.titleSuffix}` };
}

// First step of Create Hampers (/create-hampers redirects here).
export default function OccasionPage() {
  return (
    <SiteShell>
      <div className="min-h-screen bg-[#fdfdfd] px-6 pb-[100px] pt-[calc(var(--top-bar-h)+123px)] md:px-[60px]">
        <OccasionStep />
      </div>
    </SiteShell>
  );
}
