import { CartItem } from "./cart-item";
import { CartStore } from "./cart-store";
import { Extra } from "./extra";

export class Order {
  id?: string;
  userId: string;
  total?: number;
  address: string;
  status?: string;
  madeAt?: string;
  orderNumber?: string;
  userName?:string;
  createdAt?: number;
  updatedAt?: number;
  store: CartStore;
  items: Array<CartItem>;
  isReviewed?: boolean;
  tableOpeningId?: string;
  takeAwayHour?: string;
  orderType: string;
  bookingId?: any;
  orderDate?:string;
  extras?: Array<Extra>;
}
