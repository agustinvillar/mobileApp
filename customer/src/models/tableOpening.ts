import { Order } from "./order";
import { OfferCupon } from "./offerCupon";

export class TableOpening {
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
  confirmationPOS?: boolean;
  cashPaymentConfirmed?: boolean;
  posPaymentConfirmed?: boolean;
  orders?: Array<Order>;
  tableNumber?: number;
  paymentId?:string;
  culteryPrice?:number;
  promotionalCode?:OfferCupon;
  tipAmount?:number;
  tipPercentage?:number;
}
