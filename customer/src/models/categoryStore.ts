import { NewCategory } from "./newCategory";

export class CategoryStore {
  categoryId: string;
  storeId: string;
  name: string;
  thumbnail?: string;
  photoThumb?: string;
  itemCount?: number;
  itemActiveCount?: number;
  customCategory?: boolean;
  systemCategories?: Array<NewCategory>;
  fileName?: string;
  constructor() {
  }
}
