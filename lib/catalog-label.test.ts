import { describe, expect, it } from "vitest";
import { catalogLabel } from "./catalog-label";

describe("catalogLabel", () => {
  it("title-cases hyphenated names and joins with underscores", () => {
    expect(catalogLabel("/images/about/crew-at-press.jpg")).toBe(
      "File · Crew_At_Press.jpg",
    );
  });

  it("keeps existing capitals and lowercases the extension", () => {
    expect(catalogLabel("/images/about/MJP_5273.JPG")).toBe(
      "File · MJP_5273.jpg",
    );
  });

  it("ignores query strings and handles a missing extension", () => {
    expect(catalogLabel("/a/b/shop-wide?v=2")).toBe("File · Shop_Wide");
  });
});
