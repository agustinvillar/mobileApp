import { Order } from "./order";
import { OfferCupon } from "./offerCupon";
import { Extra } from "./extra";

export class TableOpening {
  id?: string;
  userId: string;
  bookingId: string;
  storeId: string;
  tableOpeningFamilyId?:string;
  tableNumber?: number;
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
  waiterNeeded?: boolean;
  culteryPricePerHead?:number;
  storeLogoImage: string;
}
