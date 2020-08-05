import { Image } from "./image";
import { ItemReview } from "./item-review";
import { ItemVariable } from "./itemVariable";
import { NewCategory } from "./newCategory";

export class Item {
  id?: string;
  storeId: string;
  categoryId: string;
  category: string;
  categoryFilters?: Array<NewCategory>;
  customCategory?: boolean;
  description: string;
  guestComment?: string;
  name: string;
  price?: number;
  stock?: number;
  soldCount?: number;
  rating?: number;
  thumbnail: string;
  images: Array<Image>;
  options: Array<ItemVariable>;
  review?: Array<ItemReview>;
  isActive: boolean;
  recommended?: boolean;
  constructor() {
  }
}
