import { Order } from "./order";
import { OfferCupon } from "./offerCupon";
import { Extra } from "./extra";
import { tableDiscounts } from "../providers/enums";

export class TableOpening {
  observations?: string;
  id?: string;
  userId?: string;
  storeId?: string;
  userName?: string;
  userEmail?:string;
  openedAt?: string;
  closedAt?: string;
  closed?: boolean;
  tableFamilyId?:string;
  totalToPay?: number;
  totalToPayWithPropina?:number;
  offerCupon?: OfferCupon;
  propina?: number;
  discountAmmount?: number;
  payMethod?: string;
  storeLogoImage?: string;
  storeName?:string;
  confirmationCash?: boolean;
  cashPaymentConfirmed?: boolean;
  orders?: Array<Order>;
  tableNumber?: number;
  tableNumberToShow?:number;
  payWithPOS?: boolean;
  paymentId?:string;
  promotionalCode?:OfferCupon;
  tipAmount?:number;
  tipPercentage?:number;
  capacity?:number;
  paidByOther?:boolean;
  payingForAll?:boolean;
  culteryPriceAmount?:number;
  cutleryPriceTotal?:number;
  isPayingFlow?:boolean;
  surcharge?:number;
  discounts?:any;
  totalPaidByClient?:number;
  extras?: Array<Extra>;
  artisticCutlery?:number;
  artisticCutleryTotal?:number;
  artisticCutleryNumber?:number;
  totalToPayWithSurcharge?:number;
  tableDiscounts?: Array<{
    name: string,
    type: tableDiscounts,
    number: number,
    calculated?:number,
}>;
}
