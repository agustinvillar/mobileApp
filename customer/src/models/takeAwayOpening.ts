import { Order } from "./order";
import { OfferCupon } from "./offerCupon";
import { Extra } from "./extra";
import { ISrOpening } from "./srOpening";

export class TakeAwayOpening implements ISrOpening{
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
