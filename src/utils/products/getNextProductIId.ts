import type { DashboardProduct } from "@/types/products";

export const getNextProductId = (
  products: Pick<DashboardProduct, "id">[],
  deletedIds: number[],
  lastAssignedProductId = 0,
) =>
  Math.max(
    0,
    lastAssignedProductId,
    ...products.map((p) => p.id),
    ...deletedIds,
  ) + 1;
