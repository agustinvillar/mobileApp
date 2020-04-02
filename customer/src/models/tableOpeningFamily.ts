import { TableOpeningRef } from "./tableOpeningRef";
import { ActivityLog } from "./activityLog";

export class TableOpeningFamily {
  id?:string;
  storeId?: string;
  closed?:boolean;
  hostUserId?:string;
  createdAt?:number;
  updatedAt?:number;
  openedAt?: string;
  openedAtNumber?:number;
  closedAt?: string;
  guestQuantity?: number;
  activeGuestQuantity?: number;
  shareTableQr?:string;
  customerObservation?: string;
  totalToPay?:number;
  tableNumberId?:number;
  tableCapacity?:number;
  waiterNeeded?:boolean;
  qrCode?:string;
  shortCode?:string;
  newUser?:boolean;
  tableOpenings?:Array<TableOpeningRef>;
  activityLog?:Array<ActivityLog>;
  confirmationReceipt?:boolean;
  receiptNumber?:string;
}
