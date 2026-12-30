import { createClientOptional } from "@/lib/supabase/server";
import * as productService from "@/lib/services/products";
import { importProductsToRecords, loadProductsImport } from "@/lib/catalog/load-import";
import { sortProducts } from "@/lib/utils/product-helpers";

function paginate(list, { limit = 24, offset = 0 } = {}) {
  return list.slice(offset, offset + limit);
}

function importRecordForSlug(slug) {
  return importProductsToRecords().find((p) => p.slug === slug);
}

/** Prefer enriched local catalog (4 gallery images, copy) when DB rows are stale. */
function mergeWithImportCatalog(dbProduct, importProduct) {
  if (!importProduct) return dbProduct;

  const dbImageCount = dbProduct.product_images?.length ?? 0;
  const importImageCount = importProduct.product_images?.length ?? 0;
  const useImportImages = importImageCount >= 4 || importImageCount > dbImageCount;
  const staticImportImages = importProduct.product_images.filter((image) =>
    image.image_url?.startsWith("/"),
  );
  const staticImageUrls = new Set(staticImportImages.map((image) => image.image_url));
  const databaseFallbackImages = (dbProduct.product_images || [])
    .filter((image) => !staticImageUrls.has(image.image_url))
    .map((image, index) => ({
      ...image,
      sort_order: staticImportImages.length + index + 1,
    }));

  return {
    ...dbProduct,
    name: importProduct.name || dbProduct.name,
    category: importProduct.category || dbProduct.category,
    category_name: importProduct.category_name || dbProduct.category_name,
    categories: importProduct.categories || dbProduct.categories,
    short_description: importProduct.short_description || dbProduct.short_description,
    description: importProduct.description || dbProduct.description,
    sku: importProduct.sku || dbProduct.sku,
    thumbnail_url: importProduct.thumbnail_url || dbProduct.thumbnail_url || null,
    price: importProduct.price ?? dbProduct.price ?? null,
    currency: importProduct.currency || dbProduct.currency || "INR",
    price_type: importProduct.price_type || dbProduct.price_type || null,
    price_uncertain: importProduct.price_uncertain ?? dbProduct.price_uncertain ?? true,
    product_images: useImportImages
      ? importProduct.product_images
      : [...staticImportImages, ...databaseFallbackImages],
    product_specifications:
      importProduct.product_specifications?.length > 0
        ? importProduct.product_specifications
        : dbProduct.product_specifications,
    material_summary: importProduct.material_summary ?? dbProduct.material_summary,
    colours: importProduct.colours ?? dbProduct.colours ?? [],
    warranty: importProduct.warranty ?? dbProduct.warranty,
    care_instructions: importProduct.care_instructions ?? dbProduct.care_instructions,
    dimensions: importProduct.dimensions ?? dbProduct.dimensions,
  };
}

function appendMissingOfficeChairs(products) {
  const existing = new Set(products.map((product) => product.slug));
  const fallbackChairs = importProductsToRecords().filter(
    (product) =>
      product.categories?.slug === "office-chairs" && !existing.has(product.slug),
  );
  return [...products, ...fallbackChairs];
}

export async function fetchActiveProducts(options = {}) {
  const supabase = await createClientOptional();
  if (supabase) {
    const { data, error } = await productService.getActiveProducts(supabase, options);
    if (!error && data?.length) {
      const merged = data.map((product) =>
        mergeWithImportCatalog(product, importRecordForSlug(product.slug)),
      );
      return appendMissingOfficeChairs(merged).slice(
        options.offset || 0,
        (options.offset || 0) + (options.limit || 24),
      );
    }
  }
  return paginate(importProductsToRecords(), options);
}

export async function fetchProductBySlug(slug) {
  const importProduct = importRecordForSlug(slug);
  const supabase = await createClientOptional();
  if (supabase) {
    const { data, error } = await productService.getProductBySlug(supabase, slug);
    if (!error && data) return mergeWithImportCatalog(data, importProduct);
  }
  if (!importProduct) return null;
  return importProduct;
}

export async function fetchProductsByCategorySlug(categorySlug, options = {}) {
  const supabase = await createClientOptional();
  if (supabase) {
    const { data, error } = await productService.getProductsByCategorySlug(
      supabase,
      categorySlug,
      options,
    );
    if (!error && data?.length) {
      const merged = data.map((product) =>
        mergeWithImportCatalog(product, importRecordForSlug(product.slug)),
      );
      if (categorySlug === "office-chairs") {
        const existing = new Set(merged.map((product) => product.slug));
        const missing = importProductsToRecords().filter(
          (product) =>
            product.categories?.slug === categorySlug && !existing.has(product.slug),
        );
        return [...merged, ...missing].slice(
          options.offset || 0,
          (options.offset || 0) + (options.limit || 24),
        );
      }
      return merged;
    }
  }
  const slugMap = {
    "dining-tables": "Dining Table",
    "dining-chairs": "Dining Chair",
    "dressing-tables": "Dressing Table",
    beds: "Bed",
    mattresses: "Mattress",
    sofas: "Sofa",
    "office-chairs": "Office Chair",
    "office-tables": "Office Table",
  };
  const catName = slugMap[categorySlug];
  const filtered = importProductsToRecords().filter(
    (p) => p.categories?.slug === categorySlug || p.category_name === catName,
  );
  return paginate(filtered, options);
}

export async function fetchFeaturedProducts(limit = 8) {
  const products = await fetchActiveProducts({ limit: 48 });
  const featured = products.filter((p) => p.is_featured);
  return (featured.length ? featured : products).slice(0, limit);
}

export async function searchProducts(query) {
  const q = (query || "").trim().toLowerCase();
  if (!q) return [];
  const products = await fetchActiveProducts({ limit: 200 });
  return products.filter(
    (p) =>
      p.name?.toLowerCase().includes(q) ||
      p.short_description?.toLowerCase().includes(q) ||
      p.categories?.name?.toLowerCase().includes(q) ||
      p.category_name?.toLowerCase().includes(q),
  );
}

export async function fetchRelatedProducts(product, limit = 4) {
  const categorySlug = product.categories?.slug;
  if (!categorySlug) return [];
  const siblings = await fetchProductsByCategorySlug(categorySlug, { limit: 12 });
  return siblings.filter((p) => p.slug !== product.slug).slice(0, limit);
}

export { sortProducts };
