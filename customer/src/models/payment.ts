import { User } from "./user";
import { TableOpening } from "./tableOpening";
import { TakeAwayOpening } from "./takeAwayOpening";

export class Payment {
  id?: string;
  userId?: string;
  user?: User;
  tableOpening?: TableOpening;
  taOpening?: TakeAwayOpening;
  totalToPay?: number;
  payMethod?: string;
  confirmationCode?: string;
  status?: string;
  rut?: string;
  paymentDate?: string;
  mailSended?: boolean;
  type?: string;
  bookingId?: string;
  storeId?: string;
  expirationMonth?: number;
  expirationYear?: number;
  firstSixDigits?: string;
  lastFourDigits?: string;
  paymentType?: string;

  constructor() {
  }
}
