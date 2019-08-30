import { TableOpeningRef } from "./tableOpeningRef";
import { TableOpening } from "./tableOpening";

export class TableOpeningFamily {
  id?:string;
  storeId?: string;
  closed?:boolean;
  hostUserId?:string;
  createdAt?:number;
  updatedAt?:number;
  openedAt?: string;
  closedAt?: string;
  guestQuantity?: number;
  activeGuestQuantity?: number;
  shareTableQr?:string;
  totalToPay?:number;
  tableNumberId?:number;
  waiterNeeded?:boolean;
  qrCode?:string;
  shortCode?:string;
  newUser?:boolean;
  tableOpenings?:Array<TableOpeningRef>;
}
