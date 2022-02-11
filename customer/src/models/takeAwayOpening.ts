import { Order } from "./order";
import { OfferCupon } from "./offerCupon";
import { Credits } from './credits';
import { Extra } from "./extra";

export class TakeAwayOpening {
  id?: string;
  userId: string;
  storeId: string;
  observations?:string
  createdAt?: string;
  takeAwayHour?: string;
  orders?: Array<Order>;
  totalToPay?: number;
  offerCupon?: OfferCupon;
  credit?:Credits;
  payMethod?: string;
  subTotal?: number;
  extras?: Array<Extra>;
  userName:string;
  userPhone?: string;
  discountAmmount?: number;
  discountByCouponAmount?: number;
  discountByCreditAmount?: number;
  paySurcharge? : boolean = true;
  storeLogoImage?: string;
  paymentId?:string;
  culteryPrice?:number;
  propina?:number;
  tipAmount?:number;
  tipPercentage?:number;
}
