import { Image } from "./image";
import { ItemReview } from "./item-review";
import { NewCategory } from "./newCategory";
import { ItemVariable } from "./itemVariable";

export class Item {
  id?: string;
  storeId: string;
  storeName?: string;
  categoryId: string;
  category: string;
  categoryFilters?: Array<NewCategory>;
  customCategory?: boolean;
  description: string;
  guestComment?: string;
  name: string;
  price?: number;
  priceTA?: number;
  stock?: number;
  soldCount?: number;
  rating?: number;
  thumbnail: string;
  images: Array<Image>;
  options: Array<ItemVariable>;
  review?: Array<ItemReview>;
  isActive: boolean;
  softId?: string;
  recommended?:boolean;
  constructor() {
  }
}
