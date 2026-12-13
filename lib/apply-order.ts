/**
 * Puts `entries` in the order given by `order` (a list of slugs from a
 * drag-to-reorder field). Anything not listed follows in its original order,
 * so a piece added but not yet dragged into place never drops off the site.
 * Unknown, empty and repeated slugs in `order` are ignored.
 */
export function applyOrder<T extends { slug: string }>(
  entries: readonly T[],
  order: readonly (string | null)[],
): T[] {
  const bySlug = new Map(entries.map((entry) => [entry.slug, entry]));
  const listed: T[] = [];
  for (const slug of order) {
    if (!slug) continue;
    const entry = bySlug.get(slug);
    if (entry) {
      listed.push(entry);
      bySlug.delete(slug); // a slug listed twice only counts once
    }
  }
  return [...listed, ...bySlug.values()];
}
