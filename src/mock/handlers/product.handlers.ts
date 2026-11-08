import { bypass, http, HttpResponse } from "msw";
import type {
  CreateProductDTO,
  Product,
  UpdateProductDTO,
} from "@/types/products";
import type { IdParam } from "@/types/mock/idParam.types";
import { PRODUCTS_MOCK_DATA } from "@/mock/data/products.mock.data";
import { fetchWithTimeout } from "../utils/fetchWithTimeout";

const BASE = "https://fakestoreapi.com";

let productsState: Product[] = [...PRODUCTS_MOCK_DATA];

const resetProductsState = () => {
  productsState = [...PRODUCTS_MOCK_DATA];
};

const fallbackToMock = (message: string, error: unknown) => {
  console.info(message, error);
};

export const productHandlers = [
  http.get(`${BASE}/products`, async ({ request }) => {
    try {
      const live = await fetchWithTimeout(bypass(request));
      if (live.ok) return live;
    } catch (error) {
      fallbackToMock(
        "[MSW Fallback] GET /products live request failed. Serving mock products.",
        error,
      );
    }

    return HttpResponse.json(productsState);
  }),

  http.get(`${BASE}/products/categories`, async ({ request }) => {
    try {
      const live = await fetchWithTimeout(bypass(request));
      if (live.ok) return live;
    } catch (error) {
      fallbackToMock(
        "[MSW Fallback] GET /products/categories live request failed. Serving mock categories.",
        error,
      );
    }

    return HttpResponse.json([
      ...new Set(productsState.map((product) => product.category)),
    ]);
  }),

  http.get(`${BASE}/products/category/:category`, async ({ request, params }) => {
    try {
      const live = await fetchWithTimeout(bypass(request));
      if (live.ok) return live;
    } catch (error) {
      fallbackToMock(
        `[MSW Fallback] GET /products/category/${params.category} live request failed. Serving mock products.`,
        error,
      );
    }

    const category = String(params.category);
    return HttpResponse.json(
      productsState.filter((product) => product.category === category),
    );
  }),

  http.get<IdParam>(`${BASE}/products/:id`, async ({ request, params }) => {
    try {
      const live = await fetchWithTimeout(bypass(request));
      if (live.ok) return live;
    } catch (error) {
      fallbackToMock(
        `[MSW Fallback] GET /products/${params.id} live request failed. Serving mock product.`,
        error,
      );
    }

    const product = productsState.find(
      (candidate) => candidate.id === Number(params.id),
    );
    if (!product) {
      return HttpResponse.json(
        { message: `Product with id ${params.id} not found` },
        { status: 404 },
      );
    }
    return HttpResponse.json(product);
  }),

  http.post<never, CreateProductDTO>(
    `${BASE}/products`,
    async ({ request }) => {
      const payload = (await request.json()) as CreateProductDTO;
      try {
        const live = await fetchWithTimeout(
          bypass(
            new Request(request.url, {
              method: "POST",
              headers: request.headers,
              body: JSON.stringify(payload),
            }),
          ),
        );
        if (live.ok) return live;
      } catch (error) {
        fallbackToMock(
          "[MSW Fallback] POST /products live request failed. Creating mock product.",
          error,
        );
      }

      const product: Product = {
        ...payload,
        id:
          productsState.length > 0
            ? Math.max(...productsState.map((existing) => existing.id)) + 1
            : 1,
      };
      productsState.push(product);
      return HttpResponse.json(product, { status: 201 });
    },
  ),

  http.put<IdParam, UpdateProductDTO>(
    `${BASE}/products/:id`,
    async ({ request, params }) => {
      const payload = (await request.json()) as UpdateProductDTO;
      try {
        const live = await fetchWithTimeout(
          bypass(
            new Request(request.url, {
              method: "PUT",
              headers: request.headers,
              body: JSON.stringify(payload),
            }),
          ),
        );
        if (live.ok) return live;
      } catch (error) {
        fallbackToMock(
          `[MSW Fallback] PUT /products/${params.id} live request failed. Updating mock product.`,
          error,
        );
      }

      const targetId = Number(params.id);
      const index = productsState.findIndex((product) => product.id === targetId);
      if (index === -1) {
        return HttpResponse.json(
          { message: `Product with id ${targetId} not found` },
          { status: 404 },
        );
      }

      productsState[index] = { ...productsState[index], ...payload, id: targetId };
      return HttpResponse.json(productsState[index]);
    },
  ),

  http.delete<IdParam>(`${BASE}/products/:id`, async ({ request, params }) => {
    try {
      const live = await fetchWithTimeout(bypass(request));
      if (live.ok) return live;
    } catch (error) {
      fallbackToMock(
        `[MSW Fallback] DELETE /products/${params.id} live request failed. Deleting mock product.`,
        error,
      );
    }

    const targetId = Number(params.id);
    const existing = productsState.find((product) => product.id === targetId);
    if (!existing) {
      return HttpResponse.json(
        { message: `Product with id ${targetId} not found` },
        { status: 404 },
      );
    }

    productsState = productsState.filter((product) => product.id !== targetId);
    return HttpResponse.json(existing);
  }),
];

export const resetProductMocks = resetProductsState;
