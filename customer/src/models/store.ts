import { CategoryStore } from "./categoryStore";
import { StoreFeedback } from "./StoreFeedback";
import { Table } from "./table";
import { Extra } from "./extra";
import { ClosedDay} from "./closedDay";

export class Store {
  id?: string;
  name: string;
  address: string;
  city?: string;
  neighborhood?: string;
  speciality?: string;
  costPerPerson?: number;
  closes?: string;
  open?: string;
  open24Hours?: boolean;
  secondShift?:boolean;
  secondOpen?:string;
  secondCloses?:string;
  openDay?: number;
  closesDay?: number;
  openNight?: number;
  closesNight?: number;
  closedDay?: string;
  itemCount?: number;
  photo?: string;
  phone?: string;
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
  distanceFromUser?: number;
  openTableMargin?: number;
  isActive?:boolean;
  isResto?:boolean;
  isCeliac?:boolean;
  isHyperTense?:boolean;
  isDiabetic?:boolean;
  isTakeAway?:boolean;
  extras?: Array<Extra>;
  logoImage?:string;
  instagram?:string;
  twitter?:string;
  facebook?:string;
  facebookId?:number;
  webPageLink?:string;
  acceptedCards?:Array<string>;
  payMethods?:Array<string>;
  publicInPlace?: string;
  moodInPlace?: string;
  culteryPrice?:number;
  availability?:boolean;
  inProduction?:boolean;
  isEditing?:boolean;
  closedDays?:Array<ClosedDay>;
  isBlocked?: boolean;
  takeAwayMargin?: number;

  constructor() {
  }
}
