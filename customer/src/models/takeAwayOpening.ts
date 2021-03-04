import { Order } from "./order";
import { OfferCupon } from "./offerCupon";
import { Extra } from "./extra";

export interface TakeAwayOpening {
  id?: string;
  userId: string;
  storeId: string;
  observations?:string
  createdAt?: string;
  takeAwayHour?: string;
  orders?: Array<Order>;
  totalToPay?: number;
  offerCupon?: OfferCupon;
  payMethod?: string;
  subTotal?: number;
  extras?: Array<Extra>;
  userName:string;
  userPhone?: string;
  discountAmmount?: number;
  paySurcharge? : boolean;
  storeLogoImage?: string;
  paymentId?:string;
  culteryPrice?:number;
}
