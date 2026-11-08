import type { DashboardProduct } from "./dashboardProduct.types";
import type { UpdateProductDTO } from "./updateProductDTO.types";

export interface ProductStoreState {
  // products: DashboardProduct[];
  userEdits: Record<number, Partial<DashboardProduct>>;
  userCreatedProducts: DashboardProduct[];
  deletedIds: number[];
  lastAssignedProductId: number;
  reservedDuplicateTitles: string[];
  recordEdit: (id: number, payload: UpdateProductDTO) => void;
  recordCreation: (newProduct: DashboardProduct) => void;
  recordDeletion: (id: number) => void;
  reserveNextProductId: (
    existingProducts: Pick<DashboardProduct, "id">[],
    deletedIds: number[],
  ) => number;
  reserveDuplicateTitle: (
    sourceTitle: string,
    existingProducts: Pick<DashboardProduct, "title">[],
  ) => string;
  releaseDuplicateTitle: (title: string) => void;
}
