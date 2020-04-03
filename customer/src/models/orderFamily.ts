import { Item } from "./item";
import { Extra } from "./extra";

export class OrderFamily {
  id?: string;
  userId: string;
  total?: number;
  address: string;
  madeAt?: string;
  userName?:string;
  createdAt?: number;
  tableOpeningFamilyId?: string;
  takeAwayHour?: string;
  bookingId?:string;
  items:Array<Item>;
  orderType: string;
  orderDate?:string;
  storeId?:string;
  storeName?:string;
  printed?:boolean;
  extras?:Array<Extra>;
}
