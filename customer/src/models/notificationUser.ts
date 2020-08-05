import { SweetAlertType } from "sweetalert2";

export class NotificationUser {
  id?: string;
  userId: string;
  msg: string;
  redirectTo?: string;
  type?: SweetAlertType; // in case of using SweetAlerts instead of Ionic Alerts
  from?: string;

  constructor() {
  }
}
