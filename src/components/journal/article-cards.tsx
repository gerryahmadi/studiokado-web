import Image from "next/image";
import Link from "next/link";
import { journalHref, POST_PLACEHOLDER_IMAGE, type PostSummary } from "@/lib/journal-data";

// "article-large" in Framer: wide image on the left, title and "Read Now" on the right.
export function ArticleLarge({ article }: { article: PostSummary }) {
  return (
    <Link
      href={journalHref(article.slug)}
      className="group flex w-full flex-col items-center gap-8 md:flex-row md:gap-20"
    >
      <span className="relative block aspect-[1.651] w-full overflow-hidden rounded-md md:w-[64%]">
        <Image
          src={article.image ?? POST_PLACEHOLDER_IMAGE}
          alt={article.title}
          fill
          priority
          sizes="(min-width: 768px) 64vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </span>
      <span className="flex flex-1 flex-col gap-8">
        <span className="text-2xl font-medium leading-snug">{article.title}</span>
        {article.excerpt && <span className="font-light">{article.excerpt}</span>}
        <span className="text-base underline-offset-4 group-hover:underline">Read Now ↗</span>
      </span>
    </Link>
  );
}

// "article-small" in Framer: small thumbnail beside the title.
export function ArticleSmall({ article }: { article: PostSummary }) {
  return (
    <Link href={journalHref(article.slug)} className="group flex items-center gap-7 pr-6">
      <span className="relative block h-24 w-[140px] shrink-0 overflow-hidden rounded-md">
        <Image
          src={article.image ?? POST_PLACEHOLDER_IMAGE}
          alt=""
          fill
          sizes="140px"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </span>
      <span className="font-medium leading-snug">{article.title}</span>
    </Link>
  );
}

// "You may also like" card on the article page: adds excerpt, category pill and reading time.
export function ArticleCardDetailed({ article }: { article: PostSummary }) {
  const href = journalHref(article.slug);
  return (
    <article className="group flex h-full flex-col justify-between">
      <div>
        <Link href={href} className="relative mb-4 block aspect-[1.18] w-full overflow-hidden rounded-lg bg-[#fffef5]">
          <Image
            src={article.image ?? POST_PLACEHOLDER_IMAGE}
            alt={article.title}
            fill
            sizes="(min-width: 768px) 33vw, 100vw"
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        </Link>
        <h3 className="text-lg leading-snug font-bold tracking-tight">
          <Link href={href} className="hover:text-aloeswood">
            {article.title}
          </Link>
        </h3>
        {article.excerpt && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-bistre/80">{article.excerpt}</p>}
      </div>
      {(article.category || article.reading_minutes) && (
        <div className="mt-3.5 flex items-center gap-2 text-xs text-bistre/70">
          {article.category && <span className="rounded-full bg-ivory px-2.5 py-0.5 font-medium text-bistre/80">{article.category}</span>}
          {article.category && article.reading_minutes && <span aria-hidden="true">·</span>}
          {article.reading_minutes && <span className="tabular-nums">{article.reading_minutes} min read</span>}
        </div>
      )}
    </article>
  );
}

// "article-card" in Framer (same card used on the homepage journal).
export function ArticleCardBlock({ article }: { article: PostSummary }) {
  return (
    <Link href={journalHref(article.slug)} className="group flex flex-col gap-3">
      <span className="relative block aspect-[1.176] w-full overflow-hidden rounded-md">
        <Image
          src={article.image ?? POST_PLACEHOLDER_IMAGE}
          alt={article.title}
          fill
          sizes="(min-width: 768px) 33vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </span>
      <span className="pr-4">{article.title}</span>
    </Link>
  );
}
