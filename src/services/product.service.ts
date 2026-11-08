import { productsApi } from "@/api/products.api";
import { productImageStorage } from "@/storage/productImageStorage";
import type { CreateProductInput, DashboardProduct, UpdateProductDTO } from "@/types/products";
import { enrichProduct, generateSku } from "@/utils/products/productEnricher";

export const productService = {
  async fetchAllProducts(): Promise<DashboardProduct[]> {
    const apiProducts = await productsApi.getAll();
    return apiProducts.map((product) => enrichProduct(product));
  },

  async fetchProductById(id: number): Promise<DashboardProduct> {
    const apiProduct = await productsApi.getById(id);
    return enrichProduct(apiProduct);
  },

  async fetchProductCategories(): Promise<string[]> {
    return await productsApi.getCategories();
  },

  async fetchProductsByCategory(category: string): Promise<DashboardProduct[]> {
    const apiProducts = await productsApi.getByCategory(category);
    return apiProducts.map((product) => enrichProduct(product));
  },

  async createProduct(
    input: CreateProductInput,
    assignedId: number,
  ): Promise<DashboardProduct> {
    const {
      title,
      price,
      description,
      category,
      stockCount,
      image,
      publishStatus,
    } = input;
    // Uploaded images live in IndexedDB; the product keeps only a small reference.
    const imageRef =
      image instanceof Blob
        ? await productImageStorage.save(image)
        : (image ?? "");

    try {
      // Fake Store API persists nothing and rejects large bodies (HTTP 413),
      // so it never receives image data.
      const created = await productsApi.create({
        title,
        price,
        description,
        category,
        image: "",
      });

      return enrichProduct(
        {
          ...created,
          title,
          price,
          description,
          category,
          image: imageRef,
          id: assignedId,
        },
        {
          sku: generateSku(assignedId, title),
          stockCount: stockCount ?? 20,
          publishStatus,
        },
      );
    } catch (error) {
      // Don't leave an orphaned image behind when the product wasn't created
      if (imageRef) await productImageStorage.remove(imageRef);
      throw error;
    }
  },

  async updateProduct(
    id: number,
    payload: UpdateProductDTO,
    existingProduct?: DashboardProduct,
    isUserCreated = false,
  ): Promise<DashboardProduct> {
    // Fields the API doesn't know about stay in our local store 
    const { title, price, description, category } = payload;
    if (isUserCreated) {
      if (!existingProduct) {
        throw new Error(`Locally created product ${id} was not found`);
      }
      return enrichProduct(
        { ...existingProduct, ...payload, id },
        {
          sku: existingProduct.sku,
          stockCount: payload.stockCount ?? existingProduct.stockCount,
          publishStatus:
            payload.publishStatus ?? existingProduct.publishStatus,
        },
      );
    }

    const updated = await productsApi.update(id, {
      title,
      price,
      description,
      category,
    });
    return enrichProduct(
      { ...existingProduct, ...updated, ...payload, id },
      {
        sku:existingProduct?.sku,
        stockCount: payload.stockCount ?? existingProduct?.stockCount,
        publishStatus: payload.publishStatus ?? existingProduct?.publishStatus,
      },
    );
  },

  async deleteProduct(
    product: DashboardProduct,
    isUserCreated = false,
  ): Promise<number> {
    if (!isUserCreated) await productsApi.delete(product.id);
    await productImageStorage.remove(product.image)
    return product.id;
  },
};
