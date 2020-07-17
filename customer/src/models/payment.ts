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
  expirationMonth?: string;
  expirationYear?: string;
  firstSixDigits?: string;
  lastFourDigits?: string;
  paymentType?: string;
  paymentId?: number;
  provider?: number;
  discount?: number;
  restoPercent?: number;
  menooPercent?: number;
  restoAmount?: number;
  menooAmount?: number;
  surcharge:number;
  constructor() {
  }
}
