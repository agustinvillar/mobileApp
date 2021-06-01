import { Store } from "./store";
import { Order } from "./order";

export class Bookings {
  id?: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  userPhone?: string;
  guestQuantity: number;
  bookingDate: string;
  bookingHour: string;
  bookingObservations?: string
  bookingOnHour?: boolean;
  bookingOnDay?: boolean;
  bookingNumber?: string;
  deleted?: boolean;
  bookingState?: string;
  canCancel?: boolean;
  createdAt?: string;
  updatedAt?: number;
  cancellationDate?: string;
  store: Store;
  storeThumbnail: string;
  stayConfirmed?: boolean;
  bookingDisabled?: boolean;
  tableFamilyId?: string;
  orders: Array<Order>;
  observations: string;
  shareCode?: string;
}
