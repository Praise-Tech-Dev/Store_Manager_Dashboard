import type { DashboardProduct } from "./dashboardProduct.types";

export type DuplicateProductVariables = { 
    product: DashboardProduct; 
    nextId: number;
    existingProducts: DashboardProduct[];
};
