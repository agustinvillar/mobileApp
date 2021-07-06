import { CategoryPromotions } from "./categoryPromotions";
import { ItemReview } from "./item-review";
import { ItemVariableDetail } from "./itemVariableDetail";

export class CartItem {
  id?: string;
  name: string;
  price: number;
  categoryId?: string;
  storeId?: string;
  quantity: number;
  thumbnail?: string;
  itemIsTA?: boolean;
  options: Array<ItemVariableDetail>;
  priceTA?: number;
  priceWithDiscount?: number;
  priceWithDiscountTA?: number;
  priceWithDiscountMarket?: number;
  subTotal: number;
  total:number;
  promotions?: CategoryPromotions;
  review?: ItemReview;
  softId?: string;
  guestComment?: string;
  isExtra?: boolean;

  constructor() {
  }
}
