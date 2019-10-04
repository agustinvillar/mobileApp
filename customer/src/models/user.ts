import { OfferCupon } from "./offerCupon";
import { MoroseDebt } from "./moroseDebt";

export class User {
  uid?: string;
  id?: string;
  email?: string;
  name?: string;
  lastName? : string;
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
  constructor() {
  }
}
