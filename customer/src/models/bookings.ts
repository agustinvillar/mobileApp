import { Store } from "./store";
import { Order } from "./order";
import { Table } from "./table";

export class Bookings {
  id?: string;
  userId: string;
  tableNumber?: number;
  tableCapacity?:number;
  guestQuantity: number;
  bookingDate: string;
  bookingHour: string;
  bookingObservations?:string
  bookingOnHour?: boolean;
  bookingOnDay?: boolean;
  bookingNumber?: string;
  bookingState?: string;
  createdAt?: string;
  updatedAt?: number;
  store: Store;
  stayConfirmed?: boolean;
  bookingDisabled?: boolean;
  tableOpened?:boolean;
  orders: Array<Order>;
}
