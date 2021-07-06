import { Image } from "./image";
import { ItemReview } from "./item-review";
import { NewCategory } from "./newCategory";
import { ItemVariable } from "./itemVariable";
import { CategoryPromotions } from "./categoryPromotions";
import { CategoryStore } from "./categoryStore";

export class Item {
  id?: string;
  storeId: string;
  storeName?: string;
  discountCalculated?: boolean;
  categoryId: string;
  category: string;
  categoryFilters?: Array<NewCategory>;
  customCategory?: boolean;
  description: string;
  guestComment?: string;
  name: string;
  price?: number;
  promotions?: CategoryPromotions;
  priceWithDiscount?: number;
  priceWithDiscountTA?: number;
  priceWithDiscountMarket?: number;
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
  recommended?: boolean;
  resizedThumbnail?: string;
  categoryStore?: CategoryStore;
  hasStoreActivePromotion?: boolean; 
  discountApplied?: boolean;
  constructor() {
  }
}
