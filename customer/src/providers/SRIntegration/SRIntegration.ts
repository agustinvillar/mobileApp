import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { ExternalTableOpening } from "../../models/ExternalTableOpening";
import { Store } from '../../models/store';
import moment from 'moment';
import { TableOpening } from '../../models/tableOpening';
import { ApiStoreProvider } from '../API/apiStoreProvider';
import { ItemSoftRestaurant } from '../../models/ItemSoftRestaurant';
import { Order } from '../../models/order';
import { GeneralProvider } from '../API/general/general';


@Injectable()
export class SRIntegrationProvider {
  private externalTableOpeningCollection: AngularFirestoreCollection<ExternalTableOpening>;

  private srOders: Array<ItemSoftRestaurant> = [];
  private srItemOptions: Array<ItemSoftRestaurant> = [];

  constructor(
    public afs: AngularFirestore, public apiStoreProvider: ApiStoreProvider, public generalProvider: GeneralProvider
  ) {}

  init() {
    this.externalTableOpeningCollection = this.afs.collection<ExternalTableOpening>('externalTableOpening',
      ref => ref.where('active', '==', true));
  }

  all() {
    return this.externalTableOpeningCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as ExternalTableOpening;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

   addTableOpening(store: Store, tableOpening: TableOpening) {
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
      return this.apiStoreProvider.sendTableOpeningSR(store, tableOpening, createdAt).then(() => {
        return this.afs.collection<ExternalTableOpening>('externalTableOpening').add({
            storeId: store.softId,
            tableNumber: tableOpening.tableNumber,
            guestQuantity: tableOpening.tableNumber,
            tableOpeningId: tableOpening.id,
            swIntegratorName: store.softName,
            closed: false,
            createdAt: createdAt
        });
      });
    });
  }

  sendOrdersToSoftRestaurant(store: Store, tableNumber: Number, orders: Array<Order>){
    return this.apiStoreProvider.sendOrderToStoreSR(store, tableNumber, this.ConverOrderToSoftRestaurant(orders)).then((x) => {});
  }

  sendTaOrdersToSoftRestaurant(store: Store, orders: Array<Order>, time){
    return this.apiStoreProvider.sendOrderToStoreSR(store, 0, this.ConverOrderToSoftRestaurant(orders)).then((x) => {}); 
  }

  //TODO: Agregar los dos nuevos metodos (CloseTable, SendPayment), contra el apiStoreProvider.

  //TODO en paginas: llamar a el closeTable de este provider en el init del checkout de mesa
  //TODO en paginas: llamar al sendPayment de este provider una vez que se se tiene un codigo 200 del servicio de pago de MercadoPago.

  ConverOrderToSoftRestaurant(orders){
      orders.forEach(item => {
        if (item.options){
          item.options.forEach(option => {
            let itemSoftRestaurantOption : ItemSoftRestaurant = {
              itemId :  option.externalSwId,
              name :  option.name,
              price : option.price
            };
            this.srItemOptions.push(itemSoftRestaurantOption);
          });
        }
        let itemSoftRestaurant : ItemSoftRestaurant = {
          itemId :  item.softId,
          name :  item.name,
          price : item.price,
          quantity : item.quantity,
          variations : this.srItemOptions
        };
        this.srOders.push(itemSoftRestaurant);
      }); 
    return this.srOders;
  }
}
