import { describe, expect, it } from "vitest";
import { applyOrder } from "./apply-order";

const entries = ["a", "b", "c", "d"].map((slug) => ({ slug }));
const slugs = (list: { slug: string }[]) => list.map((e) => e.slug);

describe("applyOrder", () => {
  it("follows the order list", () => {
    expect(slugs(applyOrder(entries, ["c", "a", "d", "b"]))).toEqual([
      "c",
      "a",
      "d",
      "b",
    ]);
  });

  it("appends entries missing from the list, in their original order", () => {
    expect(slugs(applyOrder(entries, ["c"]))).toEqual(["c", "a", "b", "d"]);
  });

  it("keeps the original order when the list is empty", () => {
    expect(slugs(applyOrder(entries, []))).toEqual(["a", "b", "c", "d"]);
  });

  it("ignores unknown, empty and repeated slugs", () => {
    expect(
      slugs(applyOrder(entries, ["b", "ghost", null, "b", "a"])),
    ).toEqual(["b", "a", "c", "d"]);
  });

  it("does not mutate its inputs", () => {
    const order = ["d"];
    applyOrder(entries, order);
    expect(slugs(entries)).toEqual(["a", "b", "c", "d"]);
    expect(order).toEqual(["d"]);
  });
});
