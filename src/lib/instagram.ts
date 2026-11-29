import { laravelHeaders, laravelUrl } from "@/lib/api";

// Latest Instagram posts, synced daily at 02:00 WIB by Laravel (`php artisan instagram:sync`,
// from the Elfsight widget data) and served from GET /api/instagram with locally stored images.
export type InstagramPost = {
  shortcode: string;
  type: "image" | "video" | "carousel";
  permalink: string;
  caption: string | null;
  like_count: number | null;
  comment_count: number | null;
  posted_at: string;
  image_url: string;
};

// Server-side. Never throws: an empty list hides the section.
export async function getInstagramPosts(): Promise<InstagramPost[]> {
  try {
    const res = await fetch(laravelUrl("/api/instagram"), {
      headers: laravelHeaders(),
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { posts?: InstagramPost[] };
    return Array.isArray(data.posts) ? data.posts : [];
  } catch {
    return [];
  }
}
