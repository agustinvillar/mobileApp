import { CartItem } from "./cart-item";

export class Cart {
  id?: string;
  userId: string;
  total: number;
  items:Array<CartItem>;
  store: {
    id: string,
    name:string,
    logoImage?:string,
  };
  discountsTotal: number;
}
