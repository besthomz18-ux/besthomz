"use server";

import { revalidatePath } from "next/cache";
import { getStaffSupabase } from "@/lib/auth/staff";
import { validateSlug, trimField, FORM_LIMITS } from "@/lib/validation/forms";

function productPayload(formData) {
  const category_id = formData.get("category_id")?.toString() || null;
  const subcategory_id = formData.get("subcategory_id")?.toString() || null;
  return {
    name: trimField(formData.get("name"), FORM_LIMITS.name),
    slug: trimField(formData.get("slug"), FORM_LIMITS.slug),
    short_description: trimField(formData.get("short_description"), FORM_LIMITS.shortText),
    description: formData.get("description")?.toString().trim() || null,
    sku: trimField(formData.get("sku"), FORM_LIMITS.shortText) || null,
    material_summary: trimField(formData.get("material_summary"), FORM_LIMITS.longText) || null,
    warranty: trimField(formData.get("warranty"), FORM_LIMITS.shortText) || null,
    care_instructions: trimField(formData.get("care_instructions"), FORM_LIMITS.longText) || null,
    dimensions: formData.get("dimensions")?.toString().trim() ? { value: formData.get("dimensions").toString().trim() } : null,
    category_id: category_id || null,
    subcategory_id: subcategory_id || null,
    status: formData.get("status")?.toString() || "draft",
    is_featured: formData.get("is_featured") === "on",
    is_new: formData.get("is_new") === "on",
    is_bestseller: formData.get("is_bestseller") === "on",
    is_customizable: formData.get("is_customizable") === "on",
    is_quote_enabled: formData.has("is_quote_enabled"),
  };
}

async function slugTaken(supabase, slug, excludeId) {
  let q = supabase.from("products").select("id").eq("slug", slug);
  if (excludeId) q = q.neq("id", excludeId);
  const { data, error } = await q.maybeSingle();
  if (error) return { ok: false, error: error.message };
  return { ok: true, isTaken: Boolean(data?.id) };
}

export async function adminSaveProduct(formData) {
  const { supabase } = await getStaffSupabase();
  if (!supabase) return { ok: false, error: "Unauthorized" };

  const id = formData.get("id")?.toString();
  const payload = productPayload(formData);
  if (!payload.name) return { ok: false, error: "Name is required." };
  const slugCheck = validateSlug(payload.slug);
  if (!slugCheck.ok) return { ok: false, error: slugCheck.error };
  payload.slug = slugCheck.slug;

  const slugResult = await slugTaken(supabase, payload.slug, id);
  if (!slugResult.ok) return { ok: false, error: slugResult.error };
  if (slugResult.isTaken) {
    return { ok: false, error: "Another product already uses this slug." };
  }
  if (!["draft", "active", "inactive", "archived"].includes(payload.status)) {
    return { ok: false, error: "Select a valid product status." };
  }
  if (payload.category_id && payload.subcategory_id) {
    const { data: subcategory, error: categoryError } = await supabase
      .from("subcategories")
      .select("id")
      .eq("id", payload.subcategory_id)
      .eq("category_id", payload.category_id)
      .maybeSingle();
    if (categoryError) return { ok: false, error: categoryError.message };
    if (!subcategory) {
      return { ok: false, error: "Select a subcategory that belongs to the chosen category." };
    }
  }

  const query = id
    ? supabase.from("products").update(payload).eq("id", id).select("id").single()
    : supabase.from("products").insert(payload).select("id").single();

  const { data, error } = await query;
  if (error) return { ok: false, error: error.message };

  const specificationText = formData.get("specifications")?.toString() || "";
  const specifications = specificationText
    .split(/\r?\n/)
    .map((line) => {
      const separator = line.indexOf(":");
      if (separator < 1) return null;
      const specification_name = line.slice(0, separator).trim().slice(0, 100);
      const specification_value = line.slice(separator + 1).trim().slice(0, 500);
      return specification_name && specification_value ? { product_id: data.id, specification_name, specification_value } : null;
    })
    .filter(Boolean)
    .map((item, index) => ({ ...item, sort_order: index }));

  const { error: clearSpecificationsError } = await supabase
    .from("product_specifications")
    .delete()
    .eq("product_id", data.id);
  if (clearSpecificationsError) return { ok: false, error: clearSpecificationsError.message };

  if (specifications.length) {
    const { error: specificationError } = await supabase
      .from("product_specifications")
      .insert(specifications);
    if (specificationError) return { ok: false, error: specificationError.message };
  }

  revalidatePath("/admin/products");
  if (data?.id) revalidatePath(`/admin/products/${data.id}/edit`);
  return { ok: true, id: data?.id };
}

export async function adminArchiveProduct(productId) {
  const { supabase } = await getStaffSupabase();
  if (!supabase) return { ok: false, error: "Unauthorized" };
  const { error } = await supabase.from("products").update({ status: "archived" }).eq("id", productId);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/products");
  return { ok: true };
}

export async function adminRestoreProduct(productId, status = "active") {
  const { supabase } = await getStaffSupabase();
  if (!supabase) return { ok: false, error: "Unauthorized" };
  const next = status === "draft" ? "draft" : "active";
  const { error } = await supabase.from("products").update({ status: next }).eq("id", productId);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${productId}/edit`);
  return { ok: true };
}
