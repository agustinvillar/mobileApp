import { tableDiscounts } from "../providers/enums";
import { ActivityLog } from "./activityLog";
import { OfferCupon } from "./offerCupon";
import { TableOpening } from "./tableOpening";
import { User } from "./user";

export class TableOpeningFamily {
  id?:string;
  storeId?: string;
  closed?:boolean;
  hostUserId?:string;
  bookingId?: string;
  bookingObservations?:string
  hasActiveBookOrders?:boolean;
  updatedAt?:number;
  openedAt?: string;
  openedAtNumber?:number;
  closedAt?: string;
  guestQuantity?: number;
  activeGuestQuantity?: number;
  shareTableQr?:string;
  customerObservation?: string;
  totalToPay?:number;
  totalToPayWithPropina?:number;
  tableNumberId?:number;
  tableNumberToShow?:number;
  tableCapacity?:number;
  waiterNeeded?:boolean;
  waiter?:User;
  qrCode?:string;
  shortCode?:string;
  newUser?:boolean;
  tableOpenings?:Array<TableOpening>;
  activityLog?:Array<ActivityLog>;
  confirmationReceipt?:boolean;
  culteryPricePerHead?:number;
  receiptNumber?:string;
  pending?:boolean;
  totalPaidByClient?:number;
  propina?:number;
  cutlery?: number;
  offerCupon?: OfferCupon;
  discountAmmount?: number;
  artisticCutlery?:number;
  artisticCutleryNumber?:number;
  totalToPayWithSurcharge?:number;
  tableDiscounts?: Array<{
    name: string,
    type: tableDiscounts,
    number: number,
    calculated?:number,
}>;
}
