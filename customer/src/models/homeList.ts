import { Store } from "./store";

export enum ListAction {
  TakeAway = 1,
  Reserva = 2
}
export enum ListType {
  Stores = 1,
  Items = 2
}

export class HomeList {
  readonly title: string;
  readonly action: ListAction;
  readonly type: ListType;
  listItems: HomeListStore[] | HomeListItem[];

  constructor() {}
}

export class HomeListData {
  readonly storeId: string;
  readonly storeName: string;
  readonly imageUrl: string;
}

export class HomeListStore extends HomeListData {
  readonly address: string;
  readonly speciality: string;
}

export class HomeListItem extends HomeListData {
  readonly itemId: string;
  readonly itemName: string;  
  readonly price: number;  
}