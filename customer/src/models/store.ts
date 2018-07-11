export class Store {
  id?: string;
  name: string;
  address: string;
  city: string;
  speciality?: string;
  itemCount?: number;
  rateCount?: number;
  rating?: number;
  open: string;
  closes: string;
  hasAvailability?: boolean;
  lat?: number;
  long?: number;
  phone?: number;
  photo?: string;

  constructor() {
  }
}
