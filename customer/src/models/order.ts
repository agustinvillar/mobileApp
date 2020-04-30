import { Extra } from "./extra";
import * as Enums from '../providers/enums';
import { OrderDetail } from "./orderDetail";

export class Order {
  id?: string;
  userId: string;
  total?: number;
  address: string;
  status?: Enums.orderStatus;
  madeAt?: string;
  orderNumber?: string;
  userName?:string;
  createdAt?: number;
  updatedAt?: number;
  store: any;
  isReviewed?: boolean;
  tableOpeningId?: string;
  takeAwayHour?: string;
  orderType: string;
  bookingId?: any;
  orderDate?:string;
  extras?: Array<Extra>;
  cancelSource?:Enums.cancelSource
  orderDetails:Array<OrderDetail>
}
