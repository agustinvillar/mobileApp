import { NewCategory } from "./newCategory";

export class CategoryStore {
  id?:string;
  categoryId: string;
  storeId: string;
  name: string;
  thumbnail?: string;
  photoThumb?: string;
  itemCount?: number;
  customCategory?: boolean;
  systemCategories?: Array<NewCategory>;
  fileName?: string;
  isActive?: boolean;
  constructor() {
  }
}
