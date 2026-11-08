import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useProductStore } from "@/store/useProductStore";
import { PRODUCT_KEYS } from "../productKeys";
import { productService } from "@/services/product.service";
import type { DashboardProduct } from "@/types/products";
import { toast } from "react-toastify";

export const useDeleteProduct = () => {
  const queryClient = useQueryClient();
  const recordDeletion = useProductStore((state) => state.recordDeletion);

  return useMutation({
    mutationFn: (product: DashboardProduct) => {
      const isUserCreated = useProductStore
        .getState()
        .userCreatedProducts.some((created) => created.id === product.id);
      return productService.deleteProduct(product, isUserCreated);
    },
    onMutate: async (product) => {
      await queryClient.cancelQueries({ queryKey: PRODUCT_KEYS.all });
      const previousProducts =
        queryClient.getQueryData<DashboardProduct[]>(PRODUCT_KEYS.all);
      queryClient.setQueryData<DashboardProduct[]>(
        PRODUCT_KEYS.all,
        (old) => old?.filter((p) => p.id !== product.id),
      );

      return { previousProducts };
    },
    onError: (err: Error, _variables, context) => {
      if (context?.previousProducts) {
        queryClient.setQueryData(PRODUCT_KEYS.all, context.previousProducts);
      }
      toast.error(err.message || "Failed to delete product");
    },
    onSuccess: (deletedId: number) => {
      //  Record deletion ID in Zustand
      recordDeletion(deletedId);
      queryClient.removeQueries({
        queryKey: PRODUCT_KEYS.detail(deletedId),
      });
      // Invalidate query cache
      queryClient.invalidateQueries({ queryKey: PRODUCT_KEYS.all });
      toast.success("Product deleted successfully");
    },
  });
};
