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
import { Payment } from '../../models/payment';
import { ItemVariableDetail } from '../../models/itemVariableDetail';


@Injectable()
export class SRIntegrationProvider {
  private externalTableOpeningCollection: AngularFirestoreCollection<ExternalTableOpening>;

  constructor(
    public afs: AngularFirestore, public apiStoreProvider: ApiStoreProvider, public generalProvider: GeneralProvider,
    public logProvider: LogProvider
  ) {}

  init() {
    this.externalTableOpeningCollection = this.afs.collection<ExternalTableOpening>('externalTableOpening');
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
            orders: [],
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

  sendOrdersToSoftRestaurant(store: Store, orders: Array<Order>, tableOpening?: TableOpening) {
    try {
      let softOrders = this.ConvertOrderToSoftRestaurant(orders);
      this.apiStoreProvider.sendOrderToStoreSR(store, tableOpening.tableNumber, softOrders).then(() => {
        if (tableOpening) {
          this.addExternalTableOrder(tableOpening, softOrders);
        } else {
          this.addExternalTakeAwayOrder(softOrders);
        }
      })
    } catch(e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        userId: orders[0].userId,
        page: "SRIntegrationProvider",
        function: "sendOrdersToSoftRestaurant SOT24",
        module: "mobileApp"
      }
      this.logProvider.addError(error);
      // this.logProvider.logErrors(error);
      // this.logProvider.sendErrorViaEmail(error);
    }
  }

  //TODO en paginas: llamar al sendPayment de este provider una vez que se se tiene un codigo 200 del servicio de pago de MercadoPago.
  sendPaymentToSoftRestaurant(store: Store, tableNumber: Number, payment: Payment) {
    this.apiStoreProvider.sendPaymentToSR(store, tableNumber, payment).catch(e => {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        userId: payment.userId,
        page: "SRIntegrationProvider",
        function: "sendPaymentToSoftRestaurant SP17",
        module: "mobileApp"
      }
      this.logProvider.addError(error);
      // this.logProvider.logErrors(error);
      // this.logProvider.sendErrorViaEmail(error);
    });
  }

  addExternalTableOrder(tableOpening: TableOpening, softOrders: Array<ItemSoftRestaurant>) {
    this.getExternalTableOpening(tableOpening).then(doc => {
      this.externalTableOpeningCollection.doc(tableOpening.id).update({ 
        orders: [...doc.data().orders, ...softOrders] 
      });
    }).catch(e => {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        userId: tableOpening.userId,
        page: "SRIntegrationProvider",
        function: "addExternalTableOrder ADDT54",
        module: "mobileApp"
      }
      this.logProvider.addError(error);
      // this.logProvider.logErrors(error);
      // this.logProvider.sendErrorViaEmail(error);
    });
  }

  addExternalTakeAwayOrder(softOrders: Array<ItemSoftRestaurant>) {
    // TO DO
  }

  ConvertOrderToSoftRestaurant(orders) {
    let srOders: Array<ItemSoftRestaurant> = [];
    let srItemOptions: Array<ItemSoftRestaurant> = [];

    orders.forEach(item => {
      if (item.options){
        item.options.forEach((option: ItemVariableDetail) => {
          let itemSoftRestaurantOption : ItemSoftRestaurant = {
            itemId: option.externalSwId || '',
            name: option.name,
            price: option.price
          };
          srItemOptions.push(itemSoftRestaurantOption);
        });
      }
      let itemSoftRestaurant: ItemSoftRestaurant = {
        itemId:item.softId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        variations: srItemOptions
      };
      srOders.push(itemSoftRestaurant);
    }); 
    return srOders;
  }
}
