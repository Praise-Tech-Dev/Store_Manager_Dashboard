import type { ProductCategory } from "./productCategory.types";
import type { SelectProps } from "@/types/shared/select/select.types";

export interface CategorySelectProps
  extends Omit<SelectProps, "options" | "value" | "onChange"> {
  value?: ProductCategory | "Category";
  onChange?: (value: ProductCategory | "Category") => void;
}
