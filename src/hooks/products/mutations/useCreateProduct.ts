import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useProductStore } from "@/store/useProductStore";
import { PRODUCT_KEYS } from "../productKeys";
import type { CreateProductInput, DashboardProduct } from "@/types/products";
import { productService } from "@/services/product.service";
import { toast } from "react-toastify";

export const useCreateProduct = () => {
  const queryClient = useQueryClient();
  const recordCreation = useProductStore((state) => state.recordCreation);
  const reserveNextProductId = useProductStore(
    (state) => state.reserveNextProductId,
  );

  return useMutation({
    networkMode: "always",
    mutationFn: async (payload: CreateProductInput) => {
      // Fetch the catalog when creating before the dashboard query has populated its cache.
      const cached =
        queryClient.getQueryData<DashboardProduct[]>(PRODUCT_KEYS.all) ??
        (await queryClient.query<DashboardProduct[]>({
          queryKey: PRODUCT_KEYS.all,
          queryFn: productService.fetchAllProducts,
        }));
      const { userCreatedProducts, deletedIds } = useProductStore.getState();
      const assignedId = reserveNextProductId(
        [...cached, ...userCreatedProducts],
        deletedIds,
      );

      return await productService.createProduct(payload, assignedId);
    },
    onSuccess: (newProduct: DashboardProduct) => {
      // Persist locally to Zustand
      recordCreation(newProduct);
      toast.success(`${newProduct.title} Product Added successfully `)

      // Invalidate query cache to trigger re-render via reconcileProducts
      queryClient.invalidateQueries({ queryKey: PRODUCT_KEYS.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to add new product");
    }
  });
};
