import type { ReactNode } from "react";
import { linkVariants } from "./link-styles";

/**
 * Link renderer for CMS (Keystatic/Markdoc) copy. Shared so every place that
 * renders CMS text gives its links the same inline treatment.
 */
export function RichLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a href={href} className={linkVariants({ variant: "inline" })}>
      {children}
    </a>
  );
}
