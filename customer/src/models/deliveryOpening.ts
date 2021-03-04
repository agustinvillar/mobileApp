import { TakeAwayOpening } from "./takeAwayOpening";

export interface DeliveryOpening extends TakeAwayOpening {
  address: string;
  deliveryHour: string;
}
