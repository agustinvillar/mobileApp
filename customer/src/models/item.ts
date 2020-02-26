import { Variation } from "./variation";
import { Image } from "./image";
import { ItemReview } from "./item-review";
import { Size } from "./size";
import { NewCategory } from "./NewCategory";

export class Item {
  id?: string;
  storeId: string;
  categoryId: string;
  category: string;
  categoryFilters?: Array<NewCategory>;
  customCategory?: boolean;
  description: string;
  name: string;
  price?: number;
  stock?: number;
  soldCount?: number;
  rating?: number;
  thumbnail: string;
  images: Array<Image>;
  variations: Array<Variation>;
  sizes: Array<Size>;
  review?: Array<ItemReview>;
  isActive: boolean;
  constructor() {
  }
}
