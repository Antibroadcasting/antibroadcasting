import { cache } from "react";
import { reader } from "@/lib/keystatic";

export interface ArtRequirementSection {
  heading: string;
  items: string[];
}

/** Sections in the order the editor dragged them into. */
export const getArtRequirements = cache(
  async (): Promise<ArtRequirementSection[]> => {
    const data = await reader.singletons.artRequirements.read();
    return (data?.sections ?? []).map((section) => ({
      heading: section.heading,
      items: [...(section.items ?? [])],
    }));
  },
);
