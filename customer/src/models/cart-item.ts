import { ItemReview } from "./item-review";
import { ItemVariableDetail } from "./itemVariableDetail";

export class CartItem {
  id?: string;
  name: string;
  price: number;
  quantity: number;
  thumbnail: string;
  options: Array<ItemVariableDetail>;
  subTotal: number;
  review?: ItemReview;
  softId?: string;

  constructor() {
  }
}
