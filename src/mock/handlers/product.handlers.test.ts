import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { setupServer } from "msw/node";
import type { Product } from "@/types/products";
import { productHandlers, resetProductMocks } from "./product.handlers";

vi.mock("../utils/fetchWithTimeout", () => ({
  fetchWithTimeout: vi.fn().mockRejectedValue(new Error("API unavailable")),
}));

const server = setupServer(...productHandlers);
const BASE = "https://fakestoreapi.com";

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
beforeEach(() => resetProductMocks());

describe("productHandlers fallback", () => {
  it("serves products, categories, category results, and product details", async () => {
    const [allResponse, categoriesResponse, categoryResponse, detailResponse] =
      await Promise.all([
        fetch(`${BASE}/products`),
        fetch(`${BASE}/products/categories`),
        fetch(`${BASE}/products/category/electronics`),
        fetch(`${BASE}/products/1`),
      ]);

    const allProducts = await allResponse.json();
    const categories = await categoriesResponse.json();
    const categoryProducts: Product[] = await categoryResponse.json();
    const product = await detailResponse.json();

    expect(allResponse.status).toBe(200);
    expect(allProducts).toHaveLength(20);
    expect(categories).toContain("electronics");
    expect(categoryProducts.every((item) => item.category === "electronics")).toBe(
      true,
    );
    expect(product.id).toBe(1);
  });

  it("creates, updates, and deletes products in mock state", async () => {
    const createResponse = await fetch(`${BASE}/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Test product",
        price: 12.5,
        description: "Test description",
        category: "electronics",
        image: "",
      }),
    });
    const created = await createResponse.json();

    expect(createResponse.status).toBe(201);
    expect(created.id).toBe(21);

    const updateResponse = await fetch(`${BASE}/products/${created.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Updated test product" }),
    });
    expect((await updateResponse.json()).title).toBe("Updated test product");

    const deleteResponse = await fetch(`${BASE}/products/${created.id}`, {
      method: "DELETE",
    });
    expect((await deleteResponse.json()).id).toBe(21);

    const missingResponse = await fetch(`${BASE}/products/${created.id}`);
    expect(missingResponse.status).toBe(404);
  });
});
