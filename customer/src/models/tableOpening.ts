import { Order } from "./order";
export class TableOpening {
  id?: string;
  userId: string;
  bookingId: string;
  storeId: string;
  tableNumber?: number;
  guestQuantity?: number;
  bookingObservations?:string
  openedAt?: string;
  closedAt?: string;
  closed?: boolean;
  orders?: Array<Order>;
  totalToPay?: Number;
}
