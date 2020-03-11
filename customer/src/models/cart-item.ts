import { ItemReview } from "./item-review";
import { DishOption } from "./dishOption";

export class CartItem {
  id?: string;
  name: string;
  price: number;
  quantity: number;
  thumbnail: string;
  options: Array<DishOption>;
  subTotal: number;
  review?: ItemReview;

  constructor() {
  }
}
