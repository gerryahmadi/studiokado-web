// Corporate brief form (/corporate-gift/brief). The option keys are what Laravel validates and stores
// (studiokado/config/corporate_brief.php): keep both lists in sync. Their labels live in the `brief`
// dictionary (editable in the CMS, Pages > "Revamp - Corporate Brief Form").

export const BRIEF_STORAGE_KEY = "studiokado.corporate-brief.v1";

export const briefOptions = {
  // Category slugs, so project and category pages can preselect the occasion (?occasion=<slug>).
  occasion: ["client-appreciation", "employee-appreciation", "employee-welcome-kit", "company-anniversary", "year-end-gifting", "company-events", "other"],
  recipients: ["clients", "employees", "executives", "attendees"],
  styles: ["snacks", "drinkware", "desk", "tech", "wellness", "local", "recommend"],
  branding: ["logo-box", "logo-item", "brand-colors", "card", "names", "none"],
  packaging: ["hardbox", "softbox", "totebag", "wooden", "recommend"],
  destination: ["office", "each", "mixed"],
  regions: ["jabodetabek", "java", "outside-java", "nationwide", "international"],
  timing: ["asap", "2-weeks", "1-month", "tentative"],
  contactMethod: ["whatsapp", "email", "phone"],
} as const;

// Per-box budget ranges in IDR, in slider order; "unsure" sits outside the slider.
export const budgetRanges = [
  { key: "under-150k", min: null, max: 150_000 },
  { key: "150k-300k", min: 150_000, max: 300_000 },
  { key: "300k-500k", min: 300_000, max: 500_000 },
  { key: "500k-1m", min: 500_000, max: 1_000_000 },
  { key: "over-1m", min: 1_000_000, max: null },
] as const;

export const BUDGET_UNSURE = "unsure";

export const quantityChips = [50, 100, 250, 500, 1000] as const;

// Below this the corporate team usually points to ready-made hampers.
export const CORPORATE_MIN_QUANTITY = 50;

// Show the "large projects take 1–2 months" note from this many units when the date is near.
export const LARGE_PROJECT_QUANTITY = 250;

export type BriefAnswers = {
  occasion: string;
  recipients: string[];
  quantity: number;
  budget: string;
  styles: string[];
  branding: string[];
  packaging: string;
  destination: string;
  regions: string[];
  timing: string;
  /** yyyy-mm-dd; set instead of `timing` when a day is picked. */
  date: string;
  name: string;
  company: string;
  phone: string;
  email: string;
  contactMethod: string;
  note: string;
};

export const emptyBrief = (occasion = ""): BriefAnswers => ({
  occasion,
  recipients: [],
  quantity: 100,
  budget: "",
  styles: [],
  branding: [],
  packaging: "",
  destination: "",
  regions: [],
  timing: "",
  date: "",
  name: "",
  company: "",
  phone: "",
  email: "",
  contactMethod: "whatsapp",
  note: "",
});

export const isOccasion = (value: unknown): value is string =>
  typeof value === "string" && (briefOptions.occasion as readonly string[]).includes(value);
