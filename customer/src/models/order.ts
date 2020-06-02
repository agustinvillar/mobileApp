import { CartItem } from "./cart-item";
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
  store: {
    id: string,
    name: string,
    logoImage?:string,
  }
  
}
