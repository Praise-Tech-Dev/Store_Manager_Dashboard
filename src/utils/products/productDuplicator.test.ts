import { describe, expect, it } from "vitest";
import { getUniqueDuplicateTitle } from "./productDuplicator";

describe("getUniqueDuplicateTitle", () => {
  it("uses the copy suffix when it is available", () => {
    expect(getUniqueDuplicateTitle("Product", ["Other product"])).toBe(
      "Product (Copy)",
    );
  });

  it("increments the suffix to avoid existing and concurrent duplicate names", () => {
    expect(
      getUniqueDuplicateTitle("Product", [
        "Product (Copy)",
        "Product (Copy) 2",
        "Product (Copy) 3",
      ]),
    ).toBe("Product (Copy) 4");
  });

  it("checks duplicate titles without case sensitivity", () => {
    expect(getUniqueDuplicateTitle("Product", ["product (copy)"])).toBe(
      "Product (Copy) 2",
    );
  });
});
