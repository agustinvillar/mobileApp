import { ItemReview } from "./item-review";
import { ItemVariableDetail } from "./itemVariableDetail";
import { CategoryPromotions } from "./categoryPromotions";

export class CartItem {
  id?: string;
  name: string;
  categoryId?: string;
  storeId?: string;
  quantity: number;
  thumbnail?: string;
  itemIsTA?: boolean;
  options: Array<ItemVariableDetail>;
  price: number;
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
