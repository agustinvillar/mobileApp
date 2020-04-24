import { CartItem } from "./cart-item";
import * as Enums from '../providers/enums';

export class OrderDetail {
  total?: number;
  status?: Enums.orderStatus;
  madeAt?: string;
  orderNumber?: string;
  item: CartItem;
  orderType: string;
  cancelSource?:Enums.cancelSource
  comments?:string;
}
