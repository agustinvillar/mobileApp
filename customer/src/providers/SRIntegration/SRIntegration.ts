import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { ExternalTableOpening } from "../../models/ExternalTableOpening";
import { Store } from '../../models/store';
import { TableOpening } from '../../models/tableOpening';
import { ApiStoreProvider } from '../API/apiStoreProvider';
import { ItemSoftRestaurant } from '../../models/ItemSoftRestaurant';
import { Order } from '../../models/order';
import { GeneralProvider } from '../API/general/general';
import { LogProvider } from '../log/log';
import { ErrorLog } from '../../models/ErrorLog';


@Injectable()
export class SRIntegrationProvider {
  private externalTableOpeningCollection: AngularFirestoreCollection<ExternalTableOpening>;

  private srOders: Array<ItemSoftRestaurant> = [];
  private srItemOptions: Array<ItemSoftRestaurant> = [];

  constructor(
    public afs: AngularFirestore, public apiStoreProvider: ApiStoreProvider, public generalProvider: GeneralProvider,
    public logProvider: LogProvider
  ) {}

  init() {
    this.externalTableOpeningCollection = this.afs.collection<ExternalTableOpening>('externalTableOpening');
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

  getExternalTableOpening(tableOpening: TableOpening) {
    return this.externalTableOpeningCollection.doc(tableOpening.id).ref.get();
  }

  addTableOpening(store: Store, tableOpening: TableOpening) {
     this.generalProvider.getServerMoment().then(createdAt => {
      this.apiStoreProvider.sendTableOpeningSR(store, tableOpening).then(() => {
        this.externalTableOpeningCollection.doc(tableOpening.id).set({
            storeId: store.softId,
            tableNumber: tableOpening.tableNumber,
            guestQuantity: tableOpening.tableNumber,
            swIntegratorName: store.softName,
            closed: false,
            createdAt: createdAt
        });
      }).catch(e => {
        const error: ErrorLog = {
          error: JSON.stringify(e),
          userId: tableOpening.userId,
          page: "SRIntegrationProvider",
          function: "addTableOpening AT46",
          module: "mobileApp"
        }
        this.logProvider.addError(error);
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
      });
    });
  }

  closeTable(store: Store, tableOpening: TableOpening) {    
    this.getExternalTableOpening(tableOpening).then(doc => {
      if (doc.exists && !doc.data().closed) {
        this.generalProvider.getServerMoment().then(closedAt => {
          this.apiStoreProvider.sendTableClosedSR(store, tableOpening).then(() => {
            this.externalTableOpeningCollection.doc(tableOpening.id).update({
                closed: true,
                closedAt: closedAt
            });
          }).catch(e => {
            const error: ErrorLog = {
              error: JSON.stringify(e),
              userId: tableOpening.userId,
              page: "SRIntegrationProvider",
              function: "closeTable CT82",
              module: "mobileApp"
            }
            this.logProvider.addError(error);
            this.logProvider.logErrors(error);
            this.logProvider.sendErrorViaEmail(error);
          });
        });
      }
    })
  }

  sendOrdersToSoftRestaurant(store: Store, tableNumber: Number, orders: Array<Order>){
    return this.apiStoreProvider.sendOrderToStoreSR(store, tableNumber, this.ConverOrderToSoftRestaurant(orders)).then((x) => {});
  }

  sendTaOrdersToSoftRestaurant(store: Store, orders: Array<Order>, time){
    return this.apiStoreProvider.sendOrderToStoreSR(store, 0, this.ConverOrderToSoftRestaurant(orders)).then((x) => {}); 
  }

  //TODO: Agregar los dos nuevos metodos (SendPayment), contra el apiStoreProvider.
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
