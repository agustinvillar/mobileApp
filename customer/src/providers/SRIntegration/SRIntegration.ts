import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { ExternalTableOpening } from "../../models/ExternalTableOpening";
import { Store } from '../../models/store';
import { TableOpening } from '../../models/tableOpening';
import { ApiStoreProvider } from '../API/apiStoreProvider';
import { ItemSoftRestaurant } from '../../models/ItemSoftRestaurant';
import { GeneralProvider } from '../API/general/general';
import { LogProvider } from '../log/log';
import { ErrorLog } from '../../models/ErrorLog';
import { ItemVariableDetail } from '../../models/itemVariableDetail';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { PaymentProvider } from '../payment/payment';
import { PaymentForEmail } from '../API/model/PaymentForEmail';
import { ExternalOrder } from '../../models/ExternalOrder';
import { PaymentType } from '../enums';

@Injectable()
export class SRIntegrationProvider {
  private externalTableOpeningCollection: AngularFirestoreCollection<ExternalTableOpening>;
  private externalOrderCollection: AngularFirestoreCollection<ExternalOrder>;
  readonly UNDEFINED_TABLE_NUMBER = 0;

  constructor(
    public afs: AngularFirestore, public apiStoreProvider: ApiStoreProvider, public generalProvider: GeneralProvider,
    public paymentProvider: PaymentProvider, public logProvider: LogProvider
  ) {}

  init() {
    this.externalTableOpeningCollection = this.afs.collection<ExternalTableOpening>('externalTableOpening');
    this.externalOrderCollection = this.afs.collection<ExternalOrder>('externalOrder');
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

  sendTakeAwayToSoftRestaurant(store: Store, takeAwayOpening: TakeAwayOpening, paymentId: number) {
    this.sendOrdersToSoftRestaurant(store, takeAwayOpening.orders[0].items, null, takeAwayOpening).then(() => {
      this.paymentProvider.getPaymentInfo(paymentId).then(payment => {
        this.sendPaymentToSoftRestaurant(store, takeAwayOpening.totalToPay, payment, null, takeAwayOpening.id);
      })
    });
  }

  sendOrdersToSoftRestaurant(store: Store, items, tableOpening?: TableOpening, takeAwayOpening?: TakeAwayOpening) {
    try {
      let softOrders = this.ConvertOrderToSoftRestaurant(items);
      let tableNumber = tableOpening ? tableOpening.tableNumber : this.UNDEFINED_TABLE_NUMBER;
      return this.apiStoreProvider.sendOrderToStoreSR(store, tableNumber, softOrders).then(() => {
        if (tableOpening) {
          this.addExternalTableOrder(tableOpening, softOrders);
        } else {
          this.addExternalTakeAwayOrder(takeAwayOpening, softOrders, store);
        }
      })
    } catch(e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        page: "SRIntegrationProvider",
        function: "sendOrdersToSoftRestaurant SOT24",
        module: "mobileApp"
      }
      this.logProvider.addError(error);
      // this.logProvider.logErrors(error);
      // this.logProvider.sendErrorViaEmail(error);
    }
  }

  sendPaymentToSoftRestaurant(
    store: Store, totalToPay: Number, payment: PaymentForEmail, tableOpeningId: string, takeAwayOpeningId: string, 
    tableNumber: Number = this.UNDEFINED_TABLE_NUMBER
  ) {
    this.apiStoreProvider.sendPaymentToSR(store, totalToPay, payment, tableNumber)
    .then(() => {
      this.addExternalPayment(store, totalToPay, payment, tableNumber, tableOpeningId, takeAwayOpeningId);
      if (tableNumber === this.UNDEFINED_TABLE_NUMBER) {
      } else {

      }
    }).catch(e => {
      const error: ErrorLog = {
        error: JSON.stringify(e),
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
      return this.externalTableOpeningCollection.doc(tableOpening.id).update({ 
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

  addExternalTakeAwayOrder(takeAwayOpening: TakeAwayOpening, softOrders: Array<ItemSoftRestaurant>, store: Store) {
    this.generalProvider.getServerMoment().then(createdAt => {
      this.externalOrderCollection.doc(takeAwayOpening.id).set({
        storeId: store.softId,
        swIntegratorName: store.softName,
        orders: softOrders,
        createdAt: createdAt
      });
    });
  }

  addExternalPayment(
    store: Store, totalToPay: Number, payment: PaymentForEmail, tableNumber: Number, 
    tableOpeningId: string, takeAwayOpeningId: string,
  ) {
    let paymentSR = {
      storeId: store.id, 
      storeSoftId: store.softId, 
      tableNumber: tableNumber, 
      totalToPay: totalToPay, 
      paymentMethod: payment.PaymentMethod, 
      cash: (payment.PaymentMethod == PaymentType.EFECTIVO)
    };

    if (tableOpeningId) {
      this.externalTableOpeningCollection.doc(tableOpeningId).update({
        payment: paymentSR
      });
    } else {
      this.externalOrderCollection.doc(takeAwayOpeningId).update({
        payment: paymentSR
      });
    }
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
