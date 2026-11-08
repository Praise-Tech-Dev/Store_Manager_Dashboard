import { describe, expect, it } from "vitest";
import type { DashboardProduct } from "@/types/products";
import { reconcileProducts } from "./productReconciler";

const makeProduct = (
  id: number,
  title: string,
): DashboardProduct => ({
  id,
  title,
  price: 10,
  description: "",
  category: "electronics",
  image: "",
  sku: `SKU-${id}`,
  status: "In Stock",
});

describe("reconcileProducts", () => {
  it("keeps a locally created product instead of a server product with the same ID", () => {
    const localProduct = makeProduct(1, "Local product");
    const serverProduct = makeProduct(1, "Server product");

    const products = reconcileProducts([serverProduct], {
      userCreatedProducts: [localProduct],
      userEdits: {},
      deletedIds: [],
    });

    expect(products).toEqual([expect.objectContaining({ title: "Local product" })]);
  });

  it("keeps distinct products and excludes deleted IDs", () => {
    const products = reconcileProducts(
      [makeProduct(1, "Server product"), makeProduct(2, "Deleted product")],
      {
        userCreatedProducts: [],
        userEdits: {},
        deletedIds: [2],
      },
    );

    expect(products.map((product) => product.id)).toEqual([1]);
  });
});
