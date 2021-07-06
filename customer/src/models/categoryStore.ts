import { CategoryPromotions } from "./categoryPromotions";
import { NewCategory } from "./NewCategory";

export class CategoryStore {
  id?:string;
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
