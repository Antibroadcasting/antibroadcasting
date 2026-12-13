import { describe, expect, it } from "vitest";
import { parsePolicyHash } from "./policies";

describe("parsePolicyHash", () => {
  it("maps policy hashes to their id", () => {
    expect(parsePolicyHash("#privacy")).toBe("privacy");
    expect(parsePolicyHash("#terms")).toBe("terms");
  });

  it("accepts a hash without the leading #", () => {
    expect(parsePolicyHash("terms")).toBe("terms");
  });

  it("is case-insensitive", () => {
    expect(parsePolicyHash("#Privacy")).toBe("privacy");
  });

  it("returns null for unrelated or empty hashes", () => {
    expect(parsePolicyHash("")).toBeNull();
    expect(parsePolicyHash("#")).toBeNull();
    expect(parsePolicyHash("#faq")).toBeNull();
    expect(parsePolicyHash("#privacy-extra")).toBeNull();
  });
});
