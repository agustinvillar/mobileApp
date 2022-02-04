import { User } from "./user";
import { TableOpening } from "./tableOpening";
import { TakeAwayOpening } from "./takeAwayOpening";
import { TableOpeningFamily } from "./tableOpeningFamily";
import { DiscountType } from "../providers/API/model/PaymentForEmail";

export class Payment {
  id?: string;
  userId?: string;
  user?: User;
  tableOpening?: TableOpening;
  tableOpeningFamily?: TableOpeningFamily;
  taOpening?: TakeAwayOpening;
  totalToPay?: number;
  payMethod?: string;
  confirmationCode?: string;
  status?: string;
  rut?: string;
  paymentDate?: number;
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
  restoPercent?: number;
  menooPercent?: number;
  restoAmount?: number;
  menooAmount?: number;
  surcharge?: number;
  discounts?: Discount[];
  formattedDate?: number;
  constructor() {
  }
}

export class Discount {
  name: string;
  amount: number;
  type: DiscountType
}
