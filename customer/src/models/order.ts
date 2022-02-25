import { CartItem } from "./cart-item";
import * as Enums from '../providers/enums';
import { Extra } from "./extra";
import { Discount } from "./payment";

export class Order {
  id?: string;
  userId: string;
  total?: number;
  canCancel?: boolean;
  canDelete?: boolean;
  address?: string;
  deleted?: boolean;
  status?: Enums.orderStatus;
  madeAt?: string;
  orderNumber?: string;
  userName?:string;
  userPhone?: string;
  createdAt?: number;
  updatedAt?: number;
  items: Array<CartItem>;
  isReviewed?: boolean;
  tableOpeningFamilyId?: string;
  tableOpeningId?:string;
  takeAwayHour?: string;
  orderType: Enums.orderType;
  orderDiscounts?: Discount[];
  guestComment?: string;
  bookingId?: any;
  orderDate?:string;
  cancelSource?:Enums.cancelSource;
  paymentId?:string;
  closed?:boolean;
  store: {
    id: string,
    name: string,
    logoImage?:string
  };
  paidBy?: string;
  extras?: Array<Extra>;
  couponDiscount?: { code: string, amount: number };
  loadDiscounts?:Array<any>;
  isMarket?:boolean;
  surcharge?:number;
  tip?:any;
  totalWithCardDiscounts?: number;
  discountsTotal?: number;
}
