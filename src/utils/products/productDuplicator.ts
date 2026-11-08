import { DUPLICATE_NAME_SUFFIX } from "@/constants/products/productDuplicate.constants";
import type { CreateProductInput, DashboardProduct } from "@/types/products";
import { generateSku } from "./productEnricher";
import { DUPLICATE_PUBLISH_STATUS } from "@/constants/products/publishStatus.constants";

export const getUniqueDuplicateTitle = (
  sourceTitle: string,
  existingTitles: string[],
): string => {
  const existing = new Set(existingTitles.map((title) => title.trim().toLowerCase()));
  const baseTitle = `${sourceTitle}${DUPLICATE_NAME_SUFFIX}`;
  if (!existing.has(baseTitle.trim().toLowerCase())) return baseTitle;

  let suffix = 2;
  while (existing.has(`${baseTitle} ${suffix}`.trim().toLowerCase())) {
    suffix += 1;
  }
  return `${baseTitle} ${suffix}`;
};

export const buildDuplicateInput = (
  source: DashboardProduct,
  nextId: number,
  image: CreateProductInput["image"],
  title = `${source.title}${DUPLICATE_NAME_SUFFIX}`,
): CreateProductInput => ({
  title,
  price: source.price,
  description: source.description,
  category: source.category,
  stockCount: source.stockCount,
  sku: generateSku(nextId, source.title),
  publishStatus: DUPLICATE_PUBLISH_STATUS,
  image,
});
