import { cache } from "react";
import { reader } from "@/lib/keystatic";
import { catalogLabel } from "@/lib/catalog-label";

export type AboutPhoto = { src: string; alt: string; label: string };

type RawPhoto = { image: string; alt: string };

const photo = (raw: RawPhoto): AboutPhoto => ({
  src: raw.image,
  alt: raw.alt,
  label: catalogLabel(raw.image),
});

export const getAbout = cache(async () => {
  const raw = await reader.singletons.about.read();
  if (!raw) throw new Error("about singleton not found in content/about.json");

  return {
    stats: {
      foundedYear: String(raw.stats.foundedYear ?? ""),
      yearsExperience: raw.stats.yearsExperience,
    },
    apart: {
      eyebrow: raw.apart.eyebrow,
      heading: raw.apart.heading,
      paragraphs: [...raw.apart.paragraphs],
      pullLine: raw.apart.pullLine,
      photo: photo(raw.apart.photo),
    },
    story: {
      eyebrow: raw.story.eyebrow,
      heading: raw.story.heading,
      paragraphs: [...raw.story.paragraphs],
      photo: photo(raw.story.photo),
    },
    floor: {
      eyebrow: raw.floor.eyebrow,
      heading: raw.floor.heading,
      paragraphs: [...raw.floor.paragraphs],
      photoA: photo(raw.floor.photoA),
      photoB: photo(raw.floor.photoB),
    },
    featurePhoto: photo(raw.featurePhoto),
    work: {
      eyebrow: raw.work.eyebrow,
      photos: raw.work.photos.map(photo),
    },
    workWith: {
      eyebrow: raw.workWith.eyebrow,
      headingLines: raw.workWith.heading.split("\n").filter(Boolean),
      items: raw.workWith.items.map((item) => ({
        title: item.title,
        body: item.body,
      })),
    },
  };
});

export type About = Awaited<ReturnType<typeof getAbout>>;
