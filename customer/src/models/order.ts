import { CartItem } from "./cart-item";
import { CartStore } from "./cart-store";
import { Extra } from "./extra";
import * as Enums from '../providers/enums';

export class Order {
  id?: string;
  userId: string;
  total?: number;
  cantCancel?: boolean;
  address: string;
  status?: Enums.orderStatus;
  madeAt?: string;
  orderNumber?: string;
  userName?:string;
  createdAt?: number;
  updatedAt?: number;
  store: CartStore;
  items: Array<CartItem>;
  isReviewed?: boolean;
  tableOpeningFamilyId?: string;
  tableOpeningId?:string;
  takeAwayHour?: string;
  orderType: string;
  guestComment?: string;
  bookingId?: any;
  orderDate?:string;
  cancelSource?:Enums.cancelSource;
  paymentId?:string;
  closed?:boolean;
  
}
