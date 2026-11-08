import { describe, expect, it } from "vitest";
import { getNextProductId } from "./getNextProductIId";

describe("getNextProductId", () => {
  it("continues after the highest ID in the fetched catalog", () => {
    expect(getNextProductId([{ id: 20 }], [])).toBe(21);
    expect(getNextProductId([{ id: 73 }], [])).toBe(74);
  });

  it("does not re-use IDs after a local product was deleted or a create failed", () => {
    expect(getNextProductId([{ id: 20 }], [], 24)).toBe(25);
  });

  it("accounts for locally created and deleted products", () => {
    expect(getNextProductId([{ id: 20 }, { id: 23 }], [25], 22)).toBe(26);
  });
});
