import { useMutation } from "@tanstack/react-query";
import { useCreateProduct } from "./useCreateProduct";
import { useProductStore } from "@/store/useProductStore";
import type { DuplicateProductVariables } from "@/types/products/duplicateProductVariables.types";
import { productDuplicationService } from "@/services/productDuplication.service";
import { buildDuplicateInput } from "@/utils/products/productDuplicator";


export const useDuplicateProduct = () => {
  const { mutateAsync: createDuplicateProduct } = useCreateProduct();

  return useMutation({
    networkMode: "always",
    mutationFn: async ({ product, nextId, existingProducts }: DuplicateProductVariables) => {
      const image = await productDuplicationService.resolveImage(product.image);
      const store = useProductStore.getState();
      const title = store.reserveDuplicateTitle(product.title, existingProducts);
      try {
        return await createDuplicateProduct(
          buildDuplicateInput(product, nextId, image, title),
        );
      } finally {
        useProductStore.getState().releaseDuplicateTitle(title);
      }
    },
  });
};
