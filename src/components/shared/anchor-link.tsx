"use client";

// In-page link (href="#id") that scrolls smoothly to its target instead of jumping.
// The target's scroll-margin (e.g. scroll-mt-32) still applies, so it clears the fixed header.
// Falls back to the normal jump without JS or when the user prefers reduced motion.
export function AnchorLink({ href, className, children }: { href: `#${string}`; className?: string; children: React.ReactNode }) {
  const onClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const target = document.getElementById(decodeURIComponent(href.slice(1)));
    if (!target) return;
    e.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    history.replaceState(history.state, "", href);
  };

  return (
    <a href={href} onClick={onClick} className={className}>
      {children}
    </a>
  );
}
