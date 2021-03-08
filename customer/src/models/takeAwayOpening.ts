import { Order } from "./order";
import { OfferCupon } from "./offerCupon";
import { Extra } from "./extra";
import { orderType } from "../providers/enums";

export interface TakeAwayOpening {
  id?: string;
  type?: orderType; 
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
