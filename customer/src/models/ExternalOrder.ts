import { ItemSoftRestaurant } from "./ItemSoftRestaurant";

export class ExternalOrder {
  storeId?: string;
  storeSoftId?: string;
  swIntegratorName?: string;
  createdAt: string;
  orders?: Array<ItemSoftRestaurant>;
  payment?: Array<any>;
}
