import { User } from "./user";
import { TableOpening } from "./tableOpening";

export class Payment {
  id?: string;
  userId?: string;
  user?: User;
  tableOpening?: TableOpening;
  totalToPay?: number;
  payMethod?: string;
  confirmationCode?: string;
  status?: string;
  paymentDate?: string;
  mailSended?: boolean;

  constructor() {
  }
}
