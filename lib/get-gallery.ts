import { cache } from "react";
import { reader } from "@/lib/keystatic";
import { applyOrder } from "@/lib/apply-order";
import type { GalleryItem } from "@/components/ui/GalleryGrid";

/**
 * Pieces in the order set on the "Portfolio Order" list. Anything not on the
 * list follows in the collection's own filename order (see applyOrder).
 */
export const getGallery = cache(async (): Promise<GalleryItem[]> => {
  const [all, orderData] = await Promise.all([
    reader.collections.gallery.all(),
    reader.singletons.portfolioOrder.read(),
  ]);
  const entries = applyOrder(all, orderData?.pieces ?? []);
  return entries.map((entry) => ({
    slug: entry.slug,
    cropFocus: entry.entry.cropFocus ?? "center",
    title: entry.entry.title,
    // Keystatic stores an empty text field as "", which `??` would not treat as
    // missing, so cards would render a blank name instead of the title.
    client: entry.entry.client || null,
    category: entry.entry.category ?? "",
    image: entry.entry.image,
    imageAlt: entry.entry.imageAlt || null,
    images: (entry.entry.images ?? []).filter(
      (src): src is string => src !== null,
    ),
    description: entry.entry.description ?? null,
    featured: entry.entry.featured,
    colors: entry.entry.colors,
    year: entry.entry.year,
  }));
});
