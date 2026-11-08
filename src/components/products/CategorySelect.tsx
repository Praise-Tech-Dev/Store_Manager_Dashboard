import { forwardRef } from "react";
import type { ProductCategory } from "@/types/products/productCategory.types";
import type { CategorySelectProps } from "@/types/products";
import { Select } from "../shared/Select";
import { CATEGORY_OPTIONS } from "@/constants/products/productCategoryOptions.constants";

export const CategorySelect = forwardRef<
  HTMLSelectElement,
  CategorySelectProps
>(({ value, onChange, className = "", ...props }, ref) => {
  return (
    <Select
      ref={ref}
      value={value}
      onChange={(e) =>
        onChange?.(e.target.value as ProductCategory | "Category")
      }
      options={CATEGORY_OPTIONS}
      className={`bg-[#F2F4F6] border-none shadow-none text-gray-700 hover:bg-[#E5E7EB] ${className}`}
      {...props}
    />
  );
});

CategorySelect.displayName = "CategorySelect";
