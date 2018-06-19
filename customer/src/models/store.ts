export class Store {
  id?: string;
  name: string;
  address: string;
  city: string;
  speciality?: string;
  itemCount?: number;
  rateCount?: number;
  rating?: number;
  open?: number;
  closes?: number;
  hasAvailability?: boolean;
  lat?: number;
  long?: number;

  constructor() {
  }
}
