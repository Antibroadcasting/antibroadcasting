import { cva, type VariantProps } from "class-variance-authority";

/**
 * The site's keyboard focus ring. Every interactive element uses this one
 * string so the gold ring never drifts (the offset color is the page
 * background — surfaces with their own background, like the nav drawer, pass
 * their own `ring-offset-*` instead).
 */
export const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/**
 * Text-link treatments. Buttons are a separate system (`buttonVariants`);
 * these are for links that read as text.
 *
 * Rules that hold across every variant:
 *  - Hover never *removes* the affordance an idle link has. An underline,
 *    once present, stays (it thickens); it is never swapped out on hover.
 *  - Links inside a sentence are always underlined. Gold and the surrounding
 *    secondary text are ~1.03:1 apart in luminance, so color alone can't
 *    mark a link (WCAG 1.4.1).
 *  - Size is the caller's: variants set color, case and state only, so a
 *    caller can add `text-xs` / `text-3xs` without a class conflict.
 *
 * Variants
 *  - inline:    in a sentence or CMS copy. Accent, underlined; hover → primary
 *               with a heavier underline.
 *  - current:   underlined, but color is the caller's (banners and other
 *               tinted surfaces where accent would clash).
 *  - quiet:     sans body-size utility links — footer columns. Secondary,
 *               no underline; hover → accent.
 *  - quietMono: mono uppercase utility labels — breadcrumb, contact address,
 *               social, footer legal. Tertiary; hover → accent.
 *  - emphasis:  standalone call-outs — phone, email, "View all →". Accent
 *               mono uppercase; hover → primary and an underline appears.
 */
export const linkVariants = cva(`transition-colors ${FOCUS_RING}`, {
  variants: {
    variant: {
      inline:
        "text-text-accent font-semibold underline decoration-1 underline-offset-[0.2em] hover:text-text-primary hover:decoration-2",
      current:
        "underline decoration-1 underline-offset-[0.2em] hover:decoration-2",
      quiet: "text-sm text-text-secondary hover:text-text-accent",
      quietMono:
        "font-mono uppercase tracking-widest text-text-tertiary hover:text-text-accent",
      emphasis:
        "font-mono uppercase tracking-widest text-text-accent underline-offset-[0.2em] hover:text-text-primary hover:underline",
    },
  },
  defaultVariants: {
    variant: "inline",
  },
});

export type LinkVariant = NonNullable<
  VariantProps<typeof linkVariants>["variant"]
>;
