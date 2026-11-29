"use server";

import type { FormState } from "./account-actions";
import { laravelRequest } from "./cart-server";
import { vendorCatalogMaxBytes, vendorTextFields } from "./vendor-data";

// Vendor application (/become-a-vendor) -> Laravel Api\VendorApplicationController@store.
// Sent as multipart so the optional catalog PDF goes along; Laravel does the real validation.
export async function submitVendorApplication(_prev: FormState, formData: FormData): Promise<FormState> {
  const values: Record<string, string> = {};
  const body = new FormData();
  for (const key of vendorTextFields) {
    const value = String(formData.get(key) ?? "").trim();
    values[key] = value;
    if (value) body.set(key, value);
  }
  for (const license of formData.getAll("licenses")) body.append("licenses[]", String(license));

  const catalog = formData.get("catalog");
  // An empty file input still submits a nameless, zero-byte File: skip it.
  if (catalog instanceof File && catalog.size > 0) {
    if (catalog.size > vendorCatalogMaxBytes) {
      return { status: "error", message: "The catalog must not be larger than 10MB.", errors: { catalog: ["The catalog must not be larger than 10MB."] }, values };
    }
    body.set("catalog", catalog, catalog.name);
  }

  const result = await laravelRequest<{ message: string }>("/api/vendor-applications", { method: "POST", body });
  if (!result.ok) return { status: "error", message: result.message, errors: result.errors, values };
  return { status: "saved", message: result.data.message, at: Date.now() };
}
