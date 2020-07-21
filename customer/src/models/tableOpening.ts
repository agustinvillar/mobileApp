import { Order } from "./order";
import { OfferCupon } from "./offerCupon";
import { ISrOpening } from "./srOpening";

export class TableOpening implements ISrOpening{
  observations?: string;
  id?: string;
  userId?: string;
  storeId?: string;
  userName?: string;
  userEmail?:string;
  openedAt?: string;
  closedAt?: string;
  closed?: boolean;
  totalToPay?: number;
  totalToPayWithPropina?:number;
  offerCupon?: OfferCupon;
  propina?: number;
  discountAmmount?: number;
  payMethod?: string;
  storeLogoImage?: string;
  confirmationCash?: boolean;
  cashPaymentConfirmed?: boolean;
  orders?: Array<Order>;
  tableNumber?: number;
  payWithPOS?: boolean;
  paymentId?:string;
  culteryPrice?:number;
  promotionalCode?:OfferCupon;
  tipAmount?:number;
  tipPercentage?:number;
  capacity?:number;
}
