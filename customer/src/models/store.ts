
import { CategoryStore } from "./categoryStore";
import { StoreFeedback } from "./StoreFeedback";
import { Table } from "./table";

export class Store {
  id?: string;
  name: string;
  address: string;
  city?: string;
  speciality?: string;
  closes?: string;
  open?: string;
  openDay?: number;
  closesDay?: number;
  openNight?: number;
  closesNight?: number;
  closedDay?: string;
  itemCount?: number;
  photo?: string;
  hasAvailability: boolean;
  lat: number;
  long: number;
  price?: number;
  commentNumber?: number;
  feedbackCount?: number;
  rating?: number;
  isFav?:boolean;
  categoryStore?: Array<CategoryStore>;
  tables?: Array<Table>;
  storeFeedbacks?: Array<StoreFeedback>;
  constructor() {
  }
}
