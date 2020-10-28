import { StoreIntegration } from './../../providers/enums';
import { CartItem } from './../../models/cart-item';
import { Injectable } from "@angular/core";
import { ItemDeliSoft } from "../../models/ItemDeliSoft";
import { Store } from "../../models/store";
import { ApiStoreProvider } from "../../providers/API/apiStoreProvider";

@Injectable()
export class DS1IntegrationProvider {

    constructor(public apiStoreProvider: ApiStoreProvider) {

    }

    isDelySoft(store: Store): boolean {
        return store.softIntegrated && store.softName && store.softId && store.softName == StoreIntegration.DELYSOFT ? true : false;
    }

    async sendOrdersToDS1Restaurant(store: Store, items: CartItem[]) {
        try {
            const order = this.ConvertOrderToDeliSoft1(items, store.id);
            await this.apiStoreProvider.sendOrderToDS1(order);
        } catch (e) {
            console.log(e);
        }
    }
    ConvertOrderToDeliSoft1(items: CartItem[], storeId: string): ItemDeliSoft {
        return { storeId: storeId, items: items };
    }
}
