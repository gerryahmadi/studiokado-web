import { MessageCircle } from "lucide-react";
import Link from "next/link";

// Dark closing call-to-action of the corporate project and category pages
// ("Planning a Company Anniversary Gift?"): primary button to the brief form, WhatsApp beside it.
export function CorporateCtaBanner({
  title,
  text,
  primary,
  whatsapp,
  footer,
}: {
  title: string;
  text?: string;
  primary: { label: string; href: string };
  whatsapp: { label: string; href: string };
  footer?: React.ReactNode;
}) {
  return (
    <section className="flex flex-col items-center gap-5 rounded-xl bg-bistre px-6 py-12 text-center text-cream md:px-12">
      <h2 className="max-w-[720px] font-heading text-2xl md:text-3xl">{title}</h2>
      {text && <p className="max-w-[640px] text-base leading-relaxed text-cream/85">{text}</p>}
      <div className="flex flex-wrap justify-center gap-3">
        <Link href={primary.href} className="rounded-full bg-cream px-6 py-3 text-bistre transition-opacity hover:opacity-90">
          {primary.label}
        </Link>
        <a
          href={whatsapp.href}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-full bg-[#25d366] px-6 py-3 text-[#07331a] transition-opacity hover:opacity-90"
        >
          <MessageCircle className="size-4" strokeWidth={2} />
          {whatsapp.label}
        </a>
      </div>
      {footer && <div className="text-sm text-cream/75">{footer}</div>}
    </section>
  );
}
