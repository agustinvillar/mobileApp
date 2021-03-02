import { MoroseDebt } from "./moroseDebt";
import { BookingDebt } from "./bookingDebt";
import { OfferCuponUser } from "./offerCuponUser";


export class User {
  uid?: string;
  id?: string;
  email?: string;
  name?: string;
  phone?: string;
  photoUrl?: string;
  currentCity?: string;
  currentDepartment?: string;
  firstLogin?: boolean;
  didTakeAway?: boolean;
  favorites?: string[];
  offerCupons?: OfferCuponUser[];
  lat?: number;
  long?: number;
  mailSubscriptionEnabled?: boolean;
  notificationsEnabled?: boolean;
  emailVerified?: boolean;
  currentFamilyOpened?: string;
  currentSession?: number;
  morose?: boolean;
  debt?: MoroseDebt;
  bookingDebt?: BookingDebt[];
  bookingAmount?: number;
  bookingNotAssisted?: number;
  bookingShowUpPercent?: number;
  blacklistedInStores?: string[];
  phoneVerified?: boolean;
  photoIsLoaded?: boolean;
  lastVerificationMailSended?: string;
  didPromptRate?: boolean;
  currentManufacturer?: string;
  currentModel?: string;
  menooUser?: boolean;
  addresses?: UserAddress[];

  constructor() {}
}

export class UserAddress {
  id: string;
  street: string;
  number: string;
  apartment?: string;
  streetCorner: string;
  city: string;
  neighborhood: string;
  comments?: string;

  constructor() {}
}
