import { OfferCupon } from "./offerCupon";
import { MoroseDebt } from "./moroseDebt";
import { BookingDebt } from "./bookingDebt";


export class User {
  uid?: string;
  id?: string;
  email?: string;
  name?: string;
  phone?: string;
  photoUrl?: string;
  firstLogin?: boolean;
  hasTableOpened?: boolean;
  didTakeAway?: boolean;
  favorites?: Array<string>;
  offerCupons?: Array<OfferCupon>;
  lat?: number;
  long?: number;
  mailSubscriptionEnabled?: boolean;
  notificationsEnabled?: boolean;
  emailVerified?: boolean;
  currentFamilyOpened?:string;
  currentSession?:number;
  morose?:boolean;
  debt?:MoroseDebt;
  bookingDebt?:Array<BookingDebt>;
  testingUser?:boolean;
  bookingAmount?:number;
  phoneVerified?:boolean;
  bookingNotAssisted?:number;
  bookingShowUpPercent?:number;
  blacklistedInStores?: Array<String>;
  constructor() {
  }
}
