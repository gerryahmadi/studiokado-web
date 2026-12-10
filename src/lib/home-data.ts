// Non-text config for the Home page (mirrors the Framer page at path "/", node yu0jusiUa): images,
// links and the keys that pick each item's copy from the `home` dictionary (src/i18n/messages/*/home.json).
// TODO: replace with data from the Laravel API.

const img = (name: string) => `/images/home/${name}`;

export const hero = {
  // Background photo: the poster of the Framer "Hero" video (the video itself has no file in Framer).
  image: img("hero.jpg"),
  buttons: [
    { key: "shop", href: "/quick-hampers", variant: "solid" },
    { key: "create", href: "/create-hampers/package", variant: "outline" },
  ],
} as const;

// "Pop Up - Personal Gifts" component in Framer.
export const shoppingPath = {
  options: [
    { key: "personal", href: "/personal-gift", image: img("path-personal-2.jpg") },
    { key: "corporate", href: "/corporate-gift", image: img("path-corporate-2.png") },
  ],
} as const;

export type Product = {
  brand: string;
  name: string;
  price: number;
  comparePrice?: number;
  badge?: string;
  image: string;
  href: string;
};

// Each card opens Quick Hampers filtered by the Laravel occasion slug. Framer has a separate
// /occasions-page per occasion; until that exists, /occasions-page itself redirects (next.config).
const occasionHref = (slug: string) => `/quick-hampers?occasion=${slug}`;

export const occasions = {
  items: [
    { key: "birthdayHer", image: img("occ-her.png"), href: occasionHref("birthday-for-her") },
    { key: "birthdayHim", image: img("occ-him.png"), href: occasionHref("birthday-for-him") },
    { key: "farewell", image: img("occ-farewell.png"), href: occasionHref("farewell") },
    { key: "bridalShower", image: img("occ-bridal.png"), href: occasionHref("bridal-shower") },
  ],
} as const;

// Framer shows a grey placeholder box above each step; no illustration yet.
export const howItWorksSteps = ["choose", "message", "order"] as const;

// "Card - A" cards in Framer. The cards show featured projects from the corporate CMS; this one is the
// fallback when the API has none.
export const corporateGifting = {
  client: "Telkomsel",
  image: img("corporate-telkomsel.webp"),
  href: "/corporate-gift/projects",
  cards: 3,
};

export const brideStory = {
  // Framer's "Learn more" has no target; the collection is about weddings, so it opens the Wedding occasion.
  href: "/quick-hampers?occasion=wedding",
  image: img("bride.png"),
};

export const homeTestimonials = [
  { key: "amanda", name: "Amanda Pratama", photo: img("testi-amanda.png") },
  { key: "priya", name: "Priya K", photo: img("testi-priya.png") },
  { key: "mark", name: "Mark D.", photo: img("testi-mark.png") },
  { key: "ben", name: "Ben F.", photo: img("testi-ben.png") },
] as const;

// Customer reviews with their copy from the `home` dictionary (home page and /quick-hampers).
export const customerTestimonials = (copy: Record<(typeof homeTestimonials)[number]["key"], { quote: string; role: string }>) =>
  homeTestimonials.map((t) => ({ ...t, ...copy[t.key] }));

// "Shop Customer Favourites" button under the customer reviews.
export const reviewsCtaHref = "/quick-hampers";

// Home FAQ ("SUPPORT" section in Framer); copy in home.faq.
export const homeFaqKeys = ["placeOrder", "giftMessage", "deliveryArea", "deliveryTime", "customise", "bulkOrder"] as const;

// Call-to-action at the bottom of the page: corporate on the home page, personal on /personal-gift.
export const specialEvent = {
  href: { corporate: "/corporate-gift/brief", personal: "/inquiry-form" },
  image: img("event.png"),
};

export const whatsapp = {
  href: "https://wa.me/6281282098155",
  image: img("whatsapp.png"),
};

export const formatRupiah = (n: number) => "Rp" + new Intl.NumberFormat("id-ID").format(n);
