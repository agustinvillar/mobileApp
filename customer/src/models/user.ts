import { OfferCupon } from "./offerCupon";

export class User {
  id?: string;
  email: string;
  name: string;
  photoUrl: string;
  firstLogin?: boolean;
  hasTableOpened?: boolean;
  favorites?: Array<string>;
  offerCupons?: Array<OfferCupon>;
  lat?: number;
  long?: number;
  constructor() {
  }
}
