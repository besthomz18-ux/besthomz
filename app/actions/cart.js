"use server";

import { revalidatePath } from "next/cache";
import { createClientOptional } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAuthUser } from "@/lib/auth/server";
import { getOrCreateCartSessionId, getCartSessionId, clearCartSessionCookie } from "@/lib/session/cart-session";
import { importProductsToRecords } from "@/lib/catalog/load-import";
import {
  getActiveCartForUser,
  getActiveCartForSession,
  createUserCart,
  createSessionCart,
  upsertCartLine,
  updateCartLineQuantity,
  removeCartLine,
} from "@/lib/services/cart";

function isUuid(id) {
  return typeof id === "string" && /^[0-9a-f-]{36}$/i.test(id);
}

export async function fetchImportedCartProducts(slugs) {
  const requestedSlugs = new Set(
    (Array.isArray(slugs) ? slugs : [])
      .filter((slug) => typeof slug === "string" && /^[a-z0-9][a-z0-9-]*$/.test(slug))
      .slice(0, 100),
  );
  if (requestedSlugs.size === 0) return [];
  return importProductsToRecords().filter((product) => requestedSlugs.has(product.slug));
}

async function getUserClient() {
  return createClientOptional();
}

async function getGuestAdmin() {
  try {
    return createAdminClient();
  } catch {
    return null;
  }
}

async function ensureUserCart(supabase, userId) {
  const existing = await getActiveCartForUser(supabase, userId);
  if (existing.error) {
    console.error("[cart] Could not load active customer cart", { code: existing.error.code });
    return null;
  }
  if (existing.data?.id) return existing.data.id;
  const created = await createUserCart(supabase, userId);
  if (created.error) {
    console.error("[cart] Could not create customer cart", { code: created.error.code });
  }
  return created.data?.id;
}

async function ensureSessionCart(admin, sessionId) {
  const existing = await getActiveCartForSession(admin, sessionId);
  if (existing.error) {
    console.error("[cart] Could not load active guest cart", { code: existing.error.code });
    return null;
  }
  if (existing.data?.id) return existing.data.id;
  const created = await createSessionCart(admin, sessionId);
  if (created.error) {
    console.error("[cart] Could not create guest cart", { code: created.error.code });
  }
  return created.data?.id;
}

export async function fetchCart() {
  const user = await getAuthUser();
  const supabase = await getUserClient();

  if (user && supabase) {
    const { data, error } = await getActiveCartForUser(supabase, user.id);
    return { ok: true, cart: data, error: error?.message };
  }

  const admin = await getGuestAdmin();
  const sessionId = await getCartSessionId();
  if (!admin || !sessionId) {
    return { ok: true, cart: null };
  }
  const { data, error } = await getActiveCartForSession(admin, sessionId);
  return { ok: true, cart: data, error: error?.message };
}

export async function addToCart({ productId, variantId = null, quantity = 1 }) {\n  return { ok: false, error: "Cart is currently unavailable. Please request a quote instead." };
  if (!isUuid(productId)) {
    return { ok: false, error: "Sign in or import catalog to save this item." };
  }
  const requestedQuantity = Number(quantity);
  if (!Number.isInteger(requestedQuantity) || requestedQuantity < 1 || requestedQuantity > 99) {
    return { ok: false, error: "Quantity must be between 1 and 99." };
  }

  const user = await getAuthUser();
  const supabase = await getUserClient();

  if (user && supabase) {
    const cartId = await ensureUserCart(supabase, user.id);
    if (!cartId) return { ok: false, error: "Could not create cart." };
    const { error } = await upsertCartLine(supabase, cartId, {
      productId,
      variantId,
      quantity,
    });
    if (error) return { ok: false, error: error.message };
    revalidatePath("/cart");
    return { ok: true };
  }

  const admin = await getGuestAdmin();
  if (!admin) return { ok: false, error: "Cart unavailable. Please try again later." };
  const sessionId = await getOrCreateCartSessionId();
  const cartId = await ensureSessionCart(admin, sessionId);
  if (!cartId) return { ok: false, error: "Could not create cart." };
  const { error } = await upsertCartLine(admin, cartId, { productId, variantId, quantity });
  if (error) return { ok: false, error: error.message };
  revalidatePath("/cart");
  return { ok: true };
}

export async function setCartItemQuantity(itemId, quantity) {
  if (!isUuid(itemId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    return { ok: false, error: "Quantity must be between 1 and 99." };
  }
  const user = await getAuthUser();
  const supabase = await getUserClient();
  const client = user && supabase ? supabase : await getGuestAdmin();
  if (!client) return { ok: false, error: "Cart unavailable." };

  const { error } = await updateCartLineQuantity(client, itemId, quantity);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/cart");
  return { ok: true };
}

export async function mergeLocalGuestCart(items) {
  const user = await getAuthUser();
  const supabase = await getUserClient();
  if (!user || !supabase) return { ok: false, mergedSlugs: [] };

  const requestedItems = (Array.isArray(items) ? items : [])
    .filter((item) =>
      typeof item?.slug === "string" &&
      /^[a-z0-9][a-z0-9-]*$/.test(item.slug) &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0,
    )
    .slice(0, 100)
    .map((item) => ({ slug: item.slug, quantity: Math.min(item.quantity, 99) }));
  const slugs = [...new Set(requestedItems.map((item) => item.slug))];
  if (!slugs.length) return { ok: true, mergedSlugs: [] };

  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("id, slug")
    .in("slug", slugs)
    .eq("status", "active");
  if (productsError) {
    return { ok: false, error: productsError.message, mergedSlugs: [] };
  }

  const productBySlug = new Map((products || []).map((product) => [product.slug, product]));
  const cartId = await ensureUserCart(supabase, user.id);
  if (!cartId) return { ok: false, error: "Could not create cart.", mergedSlugs: [] };

  const mergedSlugs = [];
  for (const item of requestedItems) {
    const product = productBySlug.get(item.slug);
    if (!product || mergedSlugs.includes(item.slug)) continue;

    const { error } = await upsertCartLine(supabase, cartId, {
      productId: product.id,
      quantity: item.quantity,
    });
    if (error) {
      return { ok: false, error: error.message, mergedSlugs };
    }
    mergedSlugs.push(item.slug);
  }

  revalidatePath("/cart");
  return {
    ok: true,
    mergedSlugs,
    unavailableSlugs: slugs.filter((slug) => !productBySlug.has(slug)),
  };
}

export async function removeFromCart(itemId) {
  const user = await getAuthUser();
  const supabase = await getUserClient();
  const client = user && supabase ? supabase : await getGuestAdmin();
  if (!client) return { ok: false, error: "Cart unavailable." };

  const { error } = await removeCartLine(client, itemId);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/cart");
  return { ok: true };
}

export async function clearCart() {
  const res = await fetchCart();
  const items = res.cart?.cart_items || [];
  if (!items.length) return { ok: true };

  const user = await getAuthUser();
  const supabase = await getUserClient();
  const client = user && supabase ? supabase : await getGuestAdmin();
  if (!client) return { ok: false, error: "Cart unavailable." };

  for (const line of items) {
    const { error } = await removeCartLine(client, line.id);
    if (error) return { ok: false, error: error.message };
  }
  revalidatePath("/cart");
  return { ok: true };
}

export async function mergeGuestCartOnLogin() {
  const user = await getAuthUser();
  const supabase = await getUserClient();
  const admin = await getGuestAdmin();
  const sessionId = await getCartSessionId();
  if (!user || !supabase || !admin || !sessionId) return { ok: true };

  const guestCart = await getActiveCartForSession(admin, sessionId);
  if (!guestCart.data?.cart_items?.length) {
    await clearCartSessionCookie();
    return { ok: true };
  }

  const userCartId = await ensureUserCart(supabase, user.id);
  if (!userCartId) return { ok: false, error: "Could not create cart." };

  for (const line of guestCart.data.cart_items) {
    const { error } = await upsertCartLine(supabase, userCartId, {
      productId: line.product_id,
      variantId: line.variant_id,
      quantity: line.quantity,
      customizationData: line.customization_data || {},
    });
    if (error) {
      console.error("[cart] Could not merge guest cart item", { code: error.code });
      return { ok: false, error: "Could not merge cart." };
    }
  }

  const { error: archiveError } = await admin
    .from("carts")
    .update({ status: "abandoned" })
    .eq("id", guestCart.data.id);
  if (archiveError) {
    console.error("[cart] Could not archive merged guest cart", { code: archiveError.code });
    return { ok: false, error: "Could not merge cart." };
  }
  await clearCartSessionCookie();
  revalidatePath("/cart");
  return { ok: true };
}
