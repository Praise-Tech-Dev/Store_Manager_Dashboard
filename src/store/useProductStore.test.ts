import { beforeEach, describe, expect, it } from "vitest";
import { useProductStore } from "./useProductStore";

describe("product reservations", () => {
  beforeEach(() => {
    useProductStore.setState({
      userCreatedProducts: [],
      deletedIds: [],
      lastAssignedProductId: 0,
      reservedDuplicateTitles: [],
    });
  });

  it("allocates different IDs to overlapping creates", () => {
    const store = useProductStore.getState();

    expect(store.reserveNextProductId([{ id: 20 }], [])).toBe(21);
    expect(store.reserveNextProductId([{ id: 20 }], [])).toBe(22);
  });

  it("reserves different names for overlapping copies", () => {
    const store = useProductStore.getState();

    expect(store.reserveDuplicateTitle("Product", [])).toBe("Product (Copy)");
    expect(
      useProductStore.getState().reserveDuplicateTitle("Product", []),
    ).toBe("Product (Copy) 2");
  });
});
