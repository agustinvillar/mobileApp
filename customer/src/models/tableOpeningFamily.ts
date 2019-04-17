
import { TableOpeningRef } from "./tableOpeningRef";

export class TableOpeningFamily {
  id?:string;
  storeId?: string;
  closed?:boolean;
  createdAt?:number;
  openedAt?: string;
  closedAt?: string;
  totalToPay?:number;
  tableNumberId?:number;
  waiterNeeded?:boolean;
  tableOpenings?:Array<TableOpeningRef>;
}
