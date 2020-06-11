import { ItemSoftRestaurant } from "./ItemSoftRestaurant";

export class ExternalOrder {
  storeId?: string;
  swIntegratorName?: string;
  createdAt: string;
  orders?: Array<ItemSoftRestaurant>;
  payment?: Array<any>;
}
