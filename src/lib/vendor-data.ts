// Become a Vendor page (/become-a-vendor). Option values must match the lists in Laravel's
// App\Models\VendorApplication; their labels live in the `vendor` dictionary.

export const vendorTextFields = [
  "name",
  "role",
  "phone",
  "email",
  "brand",
  "city",
  "category",
  "website",
  "instagram",
  "marketplace",
  "price_range",
  "notes",
] as const;

export const vendorRoles = ["owner", "marketing", "sales", "other"] as const;
export const vendorCategories = ["fnb", "aromatherapy", "bodycare", "lifestyle", "ceramics", "eco", "other"] as const;
export const vendorPriceRanges = ["20k-50k", "50k-150k", "150k+"] as const;
export const vendorLicenses = ["bpom", "pirt", "halal", "trademark", "none"] as const;

export const vendorCatalogMaxBytes = 10 * 1024 * 1024;

export const vendorBenefitKeys = ["corporate", "retail", "identity", "transparent"] as const;
export const vendorCategoryGroupKeys = ["food", "aroma", "bodycare", "lifestyle", "eco"] as const;
export const vendorCriteriaKeys = ["foodPermit", "carePermit", "packaging", "consistency", "size"] as const;
export const vendorStepKeys = ["apply", "review", "agreement", "live"] as const;
export const vendorFaqKeys = ["scheme", "fee", "outsideJakarta", "minimum"] as const;

export const vendorContact = {
  email: "partnership@studiokado.co.id",
  whatsapp: "6281282098155",
  whatsappLabel: "+62 812-8209-8155",
};

// Section anchors used by the hero buttons.
export const vendorAnchors = { form: "vendor-form", criteria: "vendor-criteria" };
