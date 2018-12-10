import { Order } from "./order";
import { OfferCupon } from "./offerCupon";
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
  propina?: number;
  subTotal?: number;
  discountAmmount?: number;
}
