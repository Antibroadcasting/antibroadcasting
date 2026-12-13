import { cache } from "react";
import { reader } from "@/lib/keystatic";

export interface FaqItem {
  slug: string;
  question: string;
  answer: string;
  category: string;
}

/** Stable, URL-safe id from the question text (used for accordion element ids). */
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/**
 * Questions in the order the editor dragged them into. The filter buttons on
 * the page follow the order each category first appears in this list.
 */
export const getFaq = cache(async (): Promise<FaqItem[]> => {
  const data = await reader.singletons.faq.read();
  const seen = new Map<string, number>();
  return (data?.items ?? []).map((item) => {
    // Two questions can slugify the same; suffix repeats so ids stay unique.
    const base = slugify(item.question) || "question";
    const count = (seen.get(base) ?? 0) + 1;
    seen.set(base, count);
    return {
      slug: count === 1 ? base : `${base}-${count}`,
      question: item.question,
      answer: item.answer,
      category: item.category,
    };
  });
});
