import { Order } from "./order";
import { OfferCupon } from "./offerCupon";
import { Extra } from "./extra";
import { ISrOpening } from "./srOpening";

export class TableOpening implements ISrOpening{
  observations?: string;
  id?: string;
  userId?: string;
  bookingId?: string;
  storeId?: string;
  userName?:string;
  tableOpeningFamilyId?:string;
  tableNumber?: number;
  tableCapacity?:number;
  guestQuantity?: number;
  bookingObservations?:string
  createdAt?: number;
  openedAt?: string;
  closedAt?: string;
  closed?: boolean;
  orders?: Array<Order>;
  totalToPay?: number;
  offerCupon?: OfferCupon;
  propina?: number;
  subTotal?: number;
  discountAmmount?: number;
  extras?: Array<Extra>;
  payMethod?: string;
  culteryPricePerHead?:number;
  storeLogoImage?: string;
  confirmationCash?:boolean;
  cashPaymentConfirmed?:boolean;
}
