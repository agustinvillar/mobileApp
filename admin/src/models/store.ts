export class Store {
  id?: string;
  name: string;
  address: string;
  city?: string;
  speciality?: string;
  open?: number;
  closes?: number;
  itemCount?: number;
  feedbackCount?: number;
  rating?: number;
  photo?: string;
  hasAvailability: boolean;
  lat: number;
  long: number;

  constructor() {
  }
}
