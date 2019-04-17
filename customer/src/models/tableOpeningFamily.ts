import { TableOpening } from "./tableOpening";
import { TableOpeningRef } from "./tableOpeningRef";

export class TableOpeningFamily {
  id?:string;
  storeId?: string;
  closed?:boolean;
  tableNumberId?:number;
  tableOpenings?:Array<TableOpeningRef>;
}
