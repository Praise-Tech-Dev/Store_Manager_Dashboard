import { DEFAULT_PUBLISH_STATUS } from "@/constants/products/publishStatus.constants";
import type { DashboardProduct, UpdateProductDTO } from "@/types/products";
import type { ReconciliationStore } from "@/types/products/productReconciler.types";
import { calculateStatus } from "./productEnricher";

const withPublishDefault = (product: DashboardProduct): DashboardProduct => ({
  ...product,
  publishStatus: product.publishStatus ?? DEFAULT_PUBLISH_STATUS,
});

 /** Layers a user's saved edits over a product. `status` is derived from
 * stockCount and isn't saved with edits, so we recomputed here.
 */
const applyEdits = (
  product: DashboardProduct,
  edits?: UpdateProductDTO,
): DashboardProduct => {
  if (!edits) return product;
  const merged = { ...product, ...edits };
  return edits.stockCount === undefined
    ? merged
    : { ...merged, status: calculateStatus(edits.stockCount) };
};

export const reconcileProducts = (
  serverProducts: DashboardProduct[],
  store: ReconciliationStore,
): DashboardProduct[] => {
  const { userCreatedProducts, userEdits, deletedIds } = store;
  const deletedSet = new Set(deletedIds);
  const seenIds = new Set<number>();

  const reconcile = (products: DashboardProduct[]) =>
    products
      .filter((product) => !deletedSet.has(product.id))
      .filter((product) => {
        if (seenIds.has(product.id)) return false;
        seenIds.add(product.id);
        return true;
      })
      .map((product) =>
        withPublishDefault(applyEdits(product, userEdits[product.id])),
      );

  // Locally created products take precedence over a server product with the same ID.
  return [...reconcile(userCreatedProducts), ...reconcile(serverProducts)];
};

export const reconcileSingleProduct = (
  serverProduct: DashboardProduct | null,
  store: ReconciliationStore,
): DashboardProduct | null => {
  const { userCreatedProducts, userEdits, deletedIds } = store;

  if (!serverProduct) return null;
  if (deletedIds.includes(serverProduct.id)) return null;

  // Check local created list first if not in server response
  const createdMatch = userCreatedProducts.find(
    (p) => p.id === serverProduct.id,
  );
  const baseProduct = createdMatch || serverProduct;

  return withPublishDefault(applyEdits(baseProduct, userEdits[baseProduct.id]));
};
