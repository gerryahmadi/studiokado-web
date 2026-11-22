"use server";

import { cookies } from "next/headers";
import { laravelRequest } from "./cart-server";
import { SESSION_COOKIE } from "./session";

// Wishlist for the signed-in customer (Laravel Api\WishlistController, guard "storefront").
// Product pages stay static, so the favorite button asks for its state from the client.

export type WishlistState = { status: "signed-out" } | { status: "ok"; wishlisted: boolean } | { status: "error" };

export async function wishlistStatus(productId: number): Promise<WishlistState> {
  if (!(await cookies()).get(SESSION_COOKIE)?.value) return { status: "signed-out" };
  const result = await laravelRequest<{ products: { id: number }[] }>("/api/account/wishlist");
  if (!result.ok) return result.status === 401 ? { status: "signed-out" } : { status: "error" };
  return { status: "ok", wishlisted: result.data.products.some((p) => p.id === productId) };
}

export async function setWishlisted(productId: number, wishlisted: boolean): Promise<WishlistState> {
  if (!Number.isInteger(productId) || productId <= 0) return { status: "error" };
  if (!(await cookies()).get(SESSION_COOKIE)?.value) return { status: "signed-out" };

  const result = wishlisted
    ? await laravelRequest<{ wishlisted: boolean }>("/api/account/wishlist", {
        method: "POST",
        body: new URLSearchParams({ product_id: String(productId) }),
      })
    : await laravelRequest<{ wishlisted: boolean }>(`/api/account/wishlist/${productId}`, { method: "DELETE" });

  if (!result.ok) return result.status === 401 ? { status: "signed-out" } : { status: "error" };
  return { status: "ok", wishlisted: result.data.wishlisted };
}
