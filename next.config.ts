import type { NextConfig } from "next";

// Laravel backend (see src/lib/api.ts). Product images are served from its /uploads.
const laravelUrl = new URL(process.env.LARAVEL_URL ?? "http://127.0.0.1:8005");

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: laravelUrl.protocol.replace(":", "") as "http" | "https",
        hostname: laravelUrl.hostname,
        port: laravelUrl.port,
        pathname: "/**",
      },
      // Merchandise photos (Spatie media library on the S3-compatible bucket, Laravel MEDIA_DISK=s3).
      { protocol: "https", hostname: "is3.cloudhost.id", pathname: "/studiokado/**" },
    ],
    // Local dev serves Laravel from 127.0.0.1, which the image optimizer blocks by default.
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== "production",
  },
  experimental: {
    // The vendor application form (/become-a-vendor) uploads a catalog PDF of up to 10MB through a
    // Server Action. Both limits default lower (1MB for actions, 10MB for bodies buffered by
    // src/proxy.ts), so leave room for the PDF plus the text fields.
    serverActions: { bodySizeLimit: "11mb" },
    proxyClientMaxBodySize: "11mb",
  },
  async redirects() {
    // Product detail and Quick Hampers moved to Laravel's paths (/p/:slug, /quick-hampers).
    return [
      { source: "/products/shop/:slug", destination: "/quick-hampers", permanent: true },
      { source: "/products/:slug", destination: "/p/:slug", permanent: true },
      // Personal inquiry form renamed (Framer path /form-inquiry-personal).
      { source: "/form-inquiry-personal/:path*", destination: "/inquiry-form", permanent: true },
      // Framer's per-occasion page is not built yet; temporary so it can take the path back later.
      { source: "/occasions-page", destination: "/quick-hampers", permanent: false },
      // The single sample project page became one page per project.
      { source: "/corporate-gift/detail", destination: "/corporate-gift/projects", permanent: false },
      // Old site's corporate URLs. Category pages kept their URL (/corporate-hampers/all-projects/<category>);
      // the rest moved under /corporate-gift.
      { source: "/corporate-hampers", destination: "/corporate-gift", permanent: true },
      { source: "/corporate-hampers/all-projects", destination: "/corporate-gift/projects", permanent: true },
      { source: "/corporate-hampers/all-projects/:category/:slug", destination: "/corporate-gift/projects/:slug", permanent: true },
      // Create Hampers has no index page; the flow starts at the box step.
      { source: "/create-hampers", destination: "/create-hampers/package", permanent: false },
      // The occasion and delivery steps were dropped to follow the Framer flow (delivery is asked at checkout).
      { source: "/create-hampers/occasion", destination: "/create-hampers/package", permanent: false },
      { source: "/create-hampers/delivery", destination: "/create-hampers/review", permanent: false },
    ];
  },
};

export default nextConfig;
