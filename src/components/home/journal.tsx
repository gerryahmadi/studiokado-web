import Image from "next/image";
import Link from "next/link";
import { WordReveal } from "@/components/shared/reveal";
import { getDictionary } from "@/i18n/server";
import { getJournal, journalHref, POST_PLACEHOLDER_IMAGE, type PostSummary } from "@/lib/journal-data";

const HOME_JOURNAL_COUNT = 4;

// Latest posts from GET /api/journal (sorted by published_at desc). The section is hidden when the
// API fails or has no posts, so the homepage still renders.
async function latestPosts(): Promise<PostSummary[]> {
  try {
    return (await getJournal()).posts.slice(0, HOME_JOURNAL_COUNT);
  } catch (err) {
    console.error("Home journal: failed to load latest posts", err);
    return [];
  }
}

export async function Journal() {
  const [dict, posts] = await Promise.all([getDictionary(), latestPosts()]);
  const t = dict.home.journal;

  if (posts.length === 0) return null;

  return (
    <section className="relative z-10 flex flex-col gap-6 bg-[#fffef5] px-6 pb-20 pt-10 md:px-[50px]">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <WordReveal as="h2" text={t.title} className="font-heading text-3xl text-aloeswood" />
        <WordReveal
          text={t.description}
          delay={0.3}
          stagger={0.02}
          className="text-aloeswood md:w-[478px] md:text-right"
        />
      </div>
      <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
        {posts.map((post) => (
          <Link key={post.id} href={journalHref(post.slug)} className="group flex flex-col gap-3">
            <div className="relative aspect-[1.176] w-full overflow-hidden rounded-md">
              <Image
                src={post.image ?? POST_PLACEHOLDER_IMAGE}
                alt={post.title}
                fill
                sizes="(min-width: 768px) 25vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <h3 className="pr-4">{post.title}</h3>
          </Link>
        ))}
      </div>
    </section>
  );
}
