import { Extra } from "./extra";
import { OfferCupon } from "./offerCupon";
import { Order } from "./order";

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
  payMethod?: string;
  subTotal?: number;
  extras?: Array<Extra>;
  userName:string;
  userPhone?: string;
  discountAmmount?: number;
  paySurcharge? : boolean = true;
  storeLogoImage?: string;
  paymentId?:string;
  culteryPrice?:number;
}
