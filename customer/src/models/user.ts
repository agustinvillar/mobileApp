import { OfferCupon } from "./offerCupon";
import { BookingDebt } from "./bookingDebt";

export class User {
  id?: string;
  email?: string;
  name?: string;
  phone?: string;
  photoUrl?: string;
  firstLogin?: boolean;
  hasTableOpened?: boolean;
  favorites?: Array<string>;
  offerCupons?: Array<OfferCupon>;
  lat?: number;
  long?: number;
  mailSubscriptionEnabled?: boolean;
  notificationsEnabled?: boolean;
  emailVerified?: boolean;
  bookingDebt: Array<BookingDebt>;
  constructor() {
  }
}
