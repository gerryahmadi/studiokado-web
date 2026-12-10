import Link from "next/link";
import { getTopBar } from "@/lib/top-bar";

// Highlight bar above the navbar (blue, centered white Montserrat text, as in the Framer layout).
// Active flag, text and link come from the Laravel admin settings (see src/lib/top-bar.ts).
export async function TopBarNotification() {
  const topBar = await getTopBar();
  if (!topBar.active) return null;

  const external = /^https?:\/\//i.test(topBar.href);

  return (
    <div className="fixed inset-x-0 top-0 z-[60] flex h-[37px] items-center justify-center gap-1.5 bg-[#246db5] px-2.5 text-center font-[family-name:var(--font-montserrat)] text-sm text-white">
      {/* Pushes the navbar and page content down by the bar's height (see --top-bar-h in globals.css). */}
      <style>{":root{--top-bar-h:37px}"}</style>
      <span className="truncate">{topBar.text}</span>
      {topBar.href && (
        <Link
          href={topBar.href}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="shrink-0 underline-offset-4 hover:underline"
        >
          {topBar.cta}
        </Link>
      )}
    </div>
  );
}
