import Image from "next/image";
import Link from "next/link";

// Logo-only header used on the cart / checkout flow ("Navbar white" in Framer).
// Sits below the highlight bar when the page shows one (--top-bar-h, 0px otherwise).
export function MinimalHeader() {
  return (
    <header className="fixed inset-x-0 top-[var(--top-bar-h)] z-50 bg-white px-6 py-4 md:px-12">
      <Link href="/" aria-label="Studiokado" className="inline-block">
        <Image
          src="/images/layout/logo-navbar.png"
          alt="Studiokado"
          width={165}
          height={44}
          priority
          className="h-11 w-auto"
        />
      </Link>
    </header>
  );
}
