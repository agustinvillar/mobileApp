import { CategoryStore } from "./categoryStore";
import { StoreFeedback } from "./StoreFeedback";
import { Table } from "./table";
import { Extra } from "./extra";
import { CustomDate } from "./customDate";
import { DaySchedule } from "./daySchedule";

export class Store {
  id?: string;
  acceptedCards?:Array<string>;
  address?: string;
  availability?:boolean;
  bookingGuestQty?:number;
  canIopen?:boolean;
  categoryStore?: Array<CategoryStore>;
  city?: string;
  closedDay?: string;
  closedDays?:Array<CustomDate>;
  commentNumber?: number;
  costPerPerson?: number;
  culteryPrice?:number;
  daysSchedule?:Array<DaySchedule>;
  disableBookings?: boolean;
  distanceFromUser?: number;
  extras?: Array<Extra>;
  facebook?:string;
  facebookId?:number;
  feedbackCount?: number;
  hasAvailability?: boolean;
  inProduction?:boolean;
  instagram?:string;
  isActive?:boolean;
  isBlocked?: boolean;
  isCeliac?:boolean;
  isDiabetic?:boolean;
  isEditing?:boolean;
  isFav?:boolean;
  isHyperTense?:boolean;
  isResto?:boolean;
  isTakeAway?:boolean;
  itemCount?: number;
  lat?: number;
  logoImage?:string;
  long?: number;
  moodInPlace?: string;
  name?: string;
  neighborhood?: string;
  openTableMargin?: number;
  payMethods?:Array<string>;
  phone?: string;
  photo?: string;
  price?: number;
  publicInPlace?: string;
  rating?: number;
  softIntegration?:boolean;
  speciality?: string;
  stay?:number;
  storeFeedbacks?: Array<StoreFeedback>;
  tables?: Array<Table>;
  takeAwayBeforeClose?: number;
  takeAwayMargin?: number;
  twitter?:string;
  webPageLink?:string;

  constructor() {
  }
}
