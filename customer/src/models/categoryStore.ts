import { NewCategory } from "./NewCategory";
import { CategoryPromotions } from "./categoryPromotions";

export class CategoryStore {
  id?: string;
  categoryId: string;
  storeId: string;
  name: string;
  thumbnail?: string;
  photoThumb?: string;
  itemCount?: number;
  promotions?: CategoryPromotions;
  customCategory?: boolean;
  systemCategories?: Array<NewCategory>;
  fileName?: string;
  isActive?: boolean;
  constructor() {
  }
}
