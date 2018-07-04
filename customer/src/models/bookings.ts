import { Store } from "./store";

export class Bookings {
  id?: string;
  userId: string;
  storeId: string;
  table?: number;
  guestQuantity: number;
  bookingDate: string;
  bookingHour: string;
  bookingObservations?:string
  bookingNumber?: string;
  bookingState?: string;
  createdAt?: number;
  updatedAt?: number;
  store: Store;
}
