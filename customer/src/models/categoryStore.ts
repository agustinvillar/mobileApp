import { NewCategory } from "./NewCategory";
import { CategoryPromotions } from "./categoryPromotions";

export class CategoryStore {
  categoryId: string;
  storeId: string;
  name: string;
  thumbnail?: string;
  photoThumb?: string;
  itemCount?: number;
  itemActiveCount?: number;
  promotions?: Array<CategoryPromotions>
  customCategory?: boolean;
  systemCategories?: Array<NewCategory>;
  fileName?: string;
  constructor() {
  }
}
