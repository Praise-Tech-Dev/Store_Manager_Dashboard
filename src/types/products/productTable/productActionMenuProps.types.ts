import type { DashboardProduct } from "../dashboardProduct.types";

export interface ProductActionMenuProps {
  product: DashboardProduct;
  onEdit?: (product: DashboardProduct) => void;
  onDelete?: (product: DashboardProduct) => void;
  onDuplicate?: (product: DashboardProduct) => void;
}
