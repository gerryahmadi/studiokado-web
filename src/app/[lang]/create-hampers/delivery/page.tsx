import type { Metadata } from "next";
import { DeliveryStep } from "@/components/hamper/delivery-step";
import { SiteShell } from "@/components/layout/site-shell";
import { getDictionary } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { hamper, common } = await getDictionary();
  return { title: `${hamper.meta.delivery} | ${common.meta.titleSuffix}` };
}

export default function DeliveryPage() {
  return (
    <SiteShell footer={false}>
      <div className="min-h-screen bg-white px-6 pb-[180px] pt-[calc(var(--top-bar-h)+123px)] md:px-[60px]">
        <DeliveryStep />
      </div>
    </SiteShell>
  );
}
