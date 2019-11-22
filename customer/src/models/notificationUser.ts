import { SweetAlertType } from "sweetalert2";

export class NotificationUser {
  id?: string;
  userId: string;
  msg: string;
  type?: SweetAlertType;
  redirectTo?: string;

  constructor() {
  }
}
