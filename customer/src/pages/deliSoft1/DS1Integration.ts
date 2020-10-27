import { Injectable } from "@angular/core";
import { CartItem } from "../../models/cart-item";
import { ItemDeliSoft } from "../../models/ItemDeliSoft";
import { Store } from "../../models/store";
import { TableOpening } from "../../models/tableOpening";
import { TakeAwayOpening } from "../../models/takeAwayOpening";
import { ApiStoreProvider } from "../../providers/API/apiStoreProvider";

@Injectable()
export class DS1IntegrationProvider {
    
    constructor(public apiStoreProvider: ApiStoreProvider){

    }

    isSRStore(store: Store): boolean {
        //return store.softIntegrated && store.softName && store.softId ? true : false;
        return true;
    }

    async sendOrdersToDS1Restaurant(store: Store, items, tableNumber: string | Number, tableOpening: TableOpening, takeAwayOpening: TakeAwayOpening) {
        try {
            let ds1Orders = this.ConvertOrderToDeliSoft1(items, tableOpening, takeAwayOpening);
            if (takeAwayOpening) {
                ds1Orders.observations = takeAwayOpening.observations;
            } else {
                if (tableOpening.orders && tableOpening.orders[0]) {
                    ds1Orders.observations = tableOpening.orders[0].guestComment;
                }
            }
            await this.apiStoreProvider.sendOrderToStoreDS1(store, tableNumber, ds1Orders);
          } catch(e) {
              
          }
    }
    ConvertOrderToDeliSoft1(items: CartItem[], tableOpening: TableOpening, takeAwayOpening: TakeAwayOpening) : any {
        let ds1Oders: Array<ItemDeliSoft> = [];
    
        items.forEach(item => {
            let itemToAdd: ItemDeliSoft = {
                storeId: item.storeId,
                //pagaCon: TODO
                retiraEnLocal: item.itemIsTA? 1 : 0,
                subtotal: item.subTotal,
                dtoAplicado: item.itemIsTA? item.priceTA - item.priceWithDiscountTA : item.price - item.priceWithDiscount,
                monto: item.itemIsTA? item.priceTA : item.price,
                //rut: todo
                //razonSocial: todo
                cantidadItems: item.quantity,
                idMesa: tableOpening.tableNumber
            }
            ds1Oders.push(itemToAdd);
        }); 
        return ds1Oders;
    }
}
