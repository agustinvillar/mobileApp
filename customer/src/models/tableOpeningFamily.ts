
import { TableOpeningRef } from "./tableOpeningRef";

export class TableOpeningFamily {
  id?:string;
  storeId?: string;
  closed?:boolean;
  hostUserId?:string;
  createdAt?:number;
  openedAt?: string;
  closedAt?: string;
  shareTableQr?:string;
  totalToPay?:number;
  tableNumberId?:number;
  waiterNeeded?:boolean;
  tableOpenings?:Array<TableOpeningRef>;
}
