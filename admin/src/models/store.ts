
import { Table } from "./table";
import { CategoryStore } from "./categoryStore";

export class Store {
  id?: string;
  name: string;
  address: string;
  city?: string;
  speciality?: string;
  openDay?: number;
  closesDay?: number;
  openNight?: number;
  closesNight?: number;
  closedDay?: string;
  itemCount?: number;
  feedbackCount?: number;
  rating?: number;
  photo?: string;
  hasAvailability: boolean;
  lat: number;
  long: number;
  categoryStore?: Array<CategoryStore>;
  tables?: Array<Table>;

  constructor() {
  }
}
