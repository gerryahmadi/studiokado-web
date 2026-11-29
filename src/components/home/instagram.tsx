import Image from "next/image";
import Script from "next/script";
import { Heart, MessageCircle, SquarePlay } from "lucide-react";
import { SectionHeading } from "@/components/home/section-heading";
import { getDictionary } from "@/i18n/server";
import { instagram } from "@/lib/home-data";
import { getInstagramPosts, type InstagramPost } from "@/lib/instagram";

// Striped skeleton shown until the Elfsight widget injects the feed into its container.
const placeholder = {
  backgroundImage:
    "repeating-linear-gradient(135deg, rgba(60,43,33,0.06) 0 2px, transparent 2px 22px)",
};

export async function Instagram() {
  const [t, posts] = await Promise.all([
    getDictionary().then((d) => d.home.instagram),
    getInstagramPosts(),
  ]);

  return (
    <section className="relative z-10 flex flex-col gap-8 bg-[#fffef5] px-6 pb-20 pt-10 md:px-[50px]">
      <SectionHeading title={t.title} description={t.description} />
      {posts.length ? (
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-5">
          {posts.map((post) => (
            <PostCard key={post.shortcode} post={post} label={t.viewPost} />
          ))}
        </div>
      ) : (
        <ElfsightFeed label={t.title} />
      )}
    </section>
  );
}

function PostCard({ post, label }: { post: InstagramPost; label: string }) {
  const caption = post.caption?.replace(/\s+/g, " ").trim() ?? "";

  return (
    <a
      href={post.permalink}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={caption ? `${label}: ${caption.slice(0, 100)}` : label}
      className="group relative block aspect-square overflow-hidden bg-[#e7e5dc] outline-none focus-visible:ring-2 focus-visible:ring-aloeswood focus-visible:ring-offset-2"
    >
      <Image
        src={post.image_url}
        alt={caption.slice(0, 120)}
        fill
        sizes="(min-width: 768px) 25vw, 50vw"
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
      {post.type === "reel" && (
        <SquarePlay
          aria-hidden
          className="absolute right-3 top-3 size-5 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]"
        />
      )}
      {/* Hover / keyboard-focus overlay: counts and the start of the caption. */}
      <div className="absolute inset-0 flex flex-col justify-end gap-3 bg-[#3c2b21]/75 p-4 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 md:p-5">
        {(post.like_count !== null || post.comment_count !== null) && (
          <div className="flex items-center gap-4 text-sm font-medium">
            {post.like_count !== null && (
              <span className="flex items-center gap-1.5">
                <Heart aria-hidden className="size-4 fill-current" />
                {post.like_count.toLocaleString("id-ID")}
              </span>
            )}
            {post.comment_count !== null && (
              <span className="flex items-center gap-1.5">
                <MessageCircle aria-hidden className="size-4 fill-current" />
                {post.comment_count.toLocaleString("id-ID")}
              </span>
            )}
          </div>
        )}
        {caption && <p className="line-clamp-4 text-sm leading-snug">{caption}</p>}
        <span className="text-xs uppercase tracking-wider underline underline-offset-4">{label}</span>
      </div>
    </a>
  );
}

// Fallback until the first `instagram:sync` has filled the feed.
function ElfsightFeed({ label }: { label: string }) {
  return (
    <>
      {/* Same Elfsight Instagram feed as the Laravel site (resources/views/inc/instagram-feed.blade.php). */}
      <div className={`peer elfsight-app-${instagram.elfsightAppId}`} data-elfsight-app-lazy />
      <a
        href={instagram.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        className="hidden grid-cols-2 gap-2.5 peer-empty:grid md:grid-cols-5"
      >
        {Array.from({ length: instagram.slots }, (_, i) => (
          <span key={i} className="block h-[232px] bg-[#e7e5dc]" style={placeholder} />
        ))}
      </a>
      <Script src="https://elfsightcdn.com/platform.js" strategy="lazyOnload" />
    </>
  );
}
