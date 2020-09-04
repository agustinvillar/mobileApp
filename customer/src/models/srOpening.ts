import { Order } from "./order";
import { OfferCupon } from "./offerCupon";

export interface ISrOpening {
    id?: string;
  userId?: string;
  storeId?: string;
  observations?:string
  orders?: Array<Order>;
  totalToPay?: number;
  offerCupon?: OfferCupon;
  payMethod?: string;
  subTotal?: number;
  }
  