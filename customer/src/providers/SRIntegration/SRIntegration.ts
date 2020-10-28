import { StoreIntegration } from './../enums';
import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { ExternalTableOpening } from "../../models/ExternalTableOpening";
import { Store } from '../../models/store';
import { TableOpening } from '../../models/tableOpening';
import { ApiStoreProvider } from '../API/apiStoreProvider';
import { ItemSoftRestaurant } from '../../models/ItemSoftRestaurant';
import { GeneralProvider } from '../API/general/general';
import { ItemVariableDetail } from '../../models/itemVariableDetail';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { PaymentProvider } from '../payment/payment';
import { ExternalOrder } from '../../models/ExternalOrder';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { SettingsProvider } from '../settings/settings';
import { LogProvider } from '../log/log';
import { ErrorLog } from '../../models/ErrorLog';
import { CommonCodeProvider } from '../commonCode/commonCode';

@Injectable()
export class SRIntegrationProvider {
  readonly TA_TABLE_PREFIX = 'TA-';
  readonly TA_TABLE_CAPACITY = 1;
  private externalTableOpeningCollection: AngularFirestoreCollection<ExternalTableOpening>;
  private externalOrderCollection: AngularFirestoreCollection<ExternalOrder>;
  private defaultCutleryOrder: any = {
    itemId: null,
    name: 'Cubiertos',
    variations: []
  };
  private defaultFeeOrder: any = {
    itemId: null,
    name: 'Servicio Menoo',
    quantity: 1,
    variations: []
  };

  constructor(
    public afs: AngularFirestore, public apiStoreProvider: ApiStoreProvider, public generalProvider: GeneralProvider,
    public paymentProvider: PaymentProvider, public logProvider: LogProvider, public settingsProvider: SettingsProvider,
    public commonCodeProvider: CommonCodeProvider
  ) {}

  init() {
    this.externalTableOpeningCollection = this.afs.collection<ExternalTableOpening>('externalTableOpening');
    this.externalOrderCollection = this.afs.collection<ExternalOrder>('externalOrder');
  }

  isSRStore(store: Store): boolean {
    return store.softIntegrated && store.softName && store.softId && store.softName == StoreIntegration.SOFTRESTORAN ? true : false;
  }

  getExternalTableOpening(tableFamilyId: string) {
    return this.externalTableOpeningCollection.doc(tableFamilyId).ref.get();
  }
  getExternalTakeAwayOpening(takeAwayOpeningId: string) {
    return this.externalOrderCollection.doc(takeAwayOpeningId).ref.get();
  }

  async sendTakeAwayToSoftRestaurant(store: Store, takeAwayOpening: TakeAwayOpening, paymentId: number) {
    let createdTableNumber = await this.openTakeAwayTable(store, takeAwayOpening.id);
    await this.sendOrdersToSoftRestaurant(store, takeAwayOpening.orders[0].items, createdTableNumber, null, takeAwayOpening);
    
    await this.sendCCPaymentToSoftRestaurant(
      store, takeAwayOpening.totalToPay, paymentId, null, takeAwayOpening.id, createdTableNumber
    );      

    this.closeTakeAwayTable(store, createdTableNumber, takeAwayOpening.id);
  }

  async openTable(store: Store, tableOpening: TableOpening) {
    try {
      const tableNumber = this.commonCodeProvider.getTableNumberToShow(tableOpening);
      await this.apiStoreProvider.sendTableOpeningSR(store, tableNumber, tableOpening.capacity);
      let createdAt = await this.generalProvider.getServerMoment('YYYY-MM-DD HH:mm');
      this.externalTableOpeningCollection.doc(tableOpening.tableFamilyId).set({
        storeId: store.id,
        storeSoftId: store.softId,
        tableNumber: tableNumber,
        guestQuantity: tableOpening.capacity || 0,
        swIntegratorName: store.softName,
        orders: [],
        notes: [],
        closed: false,
        createdAt: createdAt
      });

    } catch(e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        userId: tableOpening.userId,
        page: "SRIntegrationProvider",
        function: "openTable AT46",
        module: "mobileApp"        
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  async closeTable(store: Store, tableOpeningFamily: TableOpeningFamily, consumption: boolean) { 
    try {      
      let doc = await this.getExternalTableOpening(tableOpeningFamily.id);
  
      //check si ya no se habia cerrado la mesa para no duplicar envio a SR
      if (doc.exists && !doc.data().closed) {
        if (consumption) { await this.sendCutlery(store, tableOpeningFamily); }
        const tableNumber = this.commonCodeProvider.getTableNumberToShow(tableOpeningFamily);
        await this.apiStoreProvider.sendTableClosedSR(store, tableNumber, tableOpeningFamily.id)
        
        let closedAt = await this.generalProvider.getServerMoment('YYYY-MM-DD HH:mm');
        this.externalTableOpeningCollection.doc(tableOpeningFamily.id).update({
          closed: true,
          closedAt: closedAt
        });
      }

    } catch (e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        extraData: JSON.stringify(tableOpeningFamily),
        page: "SRIntegrationProvider",
        function: "closeTable CT82",
        module: "mobileApp"        
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  async sendCutlery(store: Store, tableOpeningFamily: TableOpeningFamily) { 
    if (store.cutlery && store.culteryPrice && tableOpeningFamily.cutlery) {
      this.defaultCutleryOrder.id = store.softCutleryId;
      this.defaultCutleryOrder.price = store.culteryPrice;
      this.defaultCutleryOrder.quantity = tableOpeningFamily.cutlery; 
      
      const tableNumber = this.commonCodeProvider.getTableNumberToShow(tableOpeningFamily);
      await this.apiStoreProvider.sendOrderToStoreSR(store, tableNumber, [this.defaultCutleryOrder], ''); 
      this.addExternalTableOrder(tableOpeningFamily.id, [this.defaultCutleryOrder], '');
    }
  }

  async sendFee(store: Store, tableNumber: string | Number, tableOpeningId: string, takeAwayOpeningId: string) { 
    const feeAmount = this.settingsProvider.getSurcharge();
    if (feeAmount) {
      this.defaultFeeOrder.id = store.softFeeId;
      this.defaultFeeOrder.price = feeAmount;
      await this.apiStoreProvider.sendOrderToStoreSR(
        store, tableNumber, [this.defaultFeeOrder], ''
      ); 

      tableOpeningId ?
        this.addExternalTableOrder(tableOpeningId, [this.defaultFeeOrder], '') :
        this.addExternalTakeAwayOrder(takeAwayOpeningId, [this.defaultFeeOrder], '');
    }
  }

  async openTakeAwayTable(store: Store, takeAwayOpeningId: string) {
    try {
      let tableNumber = this.TA_TABLE_PREFIX + takeAwayOpeningId.slice(takeAwayOpeningId.length - 4);
      await this.apiStoreProvider.sendTableOpeningSR(store, tableNumber, this.TA_TABLE_CAPACITY);

      let createdAt = await this.generalProvider.getServerMoment('YYYY-MM-DD HH:mm');
      await this.externalOrderCollection.doc(takeAwayOpeningId).set({
        storeId: store.id,
        storeSoftId: store.softId,
        swIntegratorName: store.softName,
        notes: [],
        orders: [],
        createdAt: createdAt
      });

      return tableNumber;

    } catch (e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        page: "SRIntegrationProvider",
        function: "openTakeAwayTable OTAT53",
        module: "mobileApp"        
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  async closeTakeAwayTable(store: Store, tableNumber: string, takeAwayOpeningId: string) {   
    try {
      this.apiStoreProvider.sendTableClosedSR(store, tableNumber, takeAwayOpeningId);

      let closedAt = await this.generalProvider.getServerMoment('YYYY-MM-DD HH:mm');
      this.externalOrderCollection.doc(takeAwayOpeningId).update({
        closed: true,
        closedAt: closedAt
      });
    } catch(e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        page: "SRIntegrationProvider",
        function: "closeTakeAwayTable CTAT54",
        module: "mobileApp"        
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  async sendOrdersToSoftRestaurant(
    store: Store, items, tableNumber: string | Number, tableOpening: TableOpening, takeAwayOpening: TakeAwayOpening
  ) {
    try {
      let softOrders = this.ConvertOrderToSoftRestaurant(items);      
      let observations = '';
      if (takeAwayOpening) {
        observations = takeAwayOpening.observations;
      } else {
        if (tableOpening.orders && tableOpening.orders[0]) {
          observations = tableOpening.orders[0].guestComment;
        }
      }

      if (tableOpening) { tableNumber = this.commonCodeProvider.getTableNumberToShow(tableOpening) };
      await this.apiStoreProvider.sendOrderToStoreSR(store, tableNumber, softOrders, observations);      

      tableOpening ? 
        this.addExternalTableOrder(tableOpening.tableFamilyId, softOrders, observations) : 
        await this.addExternalTakeAwayOrder(takeAwayOpening.id, softOrders, observations);
    } catch(e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        page: "SRIntegrationProvider",
        function: "sendOrdersToSoftRestaurant SOT24",
        module: "mobileApp",
        extraData: JSON.stringify(tableOpening)        
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  async sendCCPaymentToSoftRestaurant(
    store: Store, totalToPay: Number, paymentId: number, tableFamilyId: string, takeAwayOpeningId: string, tableNumber: string | Number
  ) {
    try {
      await this.sendFee(store, tableNumber, tableFamilyId, takeAwayOpeningId);

      const payment = await this.paymentProvider.getPaymentInfo(paymentId);
      await this.apiStoreProvider.sendCCPaymentToSR(store, totalToPay, payment.CardBrand, tableNumber);
      this.addExternalCCPayment(store, totalToPay, payment.CardBrand, tableNumber, tableFamilyId, takeAwayOpeningId);

    } catch (e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        page: "SRIntegrationProvider",
        function: "sendCCPaymentToSoftRestaurant SP17",
        module: "mobileApp"        
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  async checkSoftRestCCPayment(store: Store, tableOpening: TableOpening, tableFamily: TableOpeningFamily, paymentId: number) {
    if (this.isSRStore(store)) {    
      const tableNumber = this.commonCodeProvider.getTableNumberToShow(tableOpening);
      await this.sendCCPaymentToSoftRestaurant(
        store, tableOpening.totalToPay, paymentId, tableOpening.tableFamilyId, null, tableNumber
      );

      if (tableFamily.closed) { this.closeTable(store, tableFamily, true); }
    }
  }

  async addExternalTableOrder(
    tableFamilyId: string, softOrders: Array<ItemSoftRestaurant>, observations: String
  ) {
    let doc = await this.getExternalTableOpening(tableFamilyId);
    let tableData = { orders: [...doc.data().orders, ...softOrders] };
    if (observations) { tableData["notes"] = [...doc.data().notes, observations]; };

    return this.externalTableOpeningCollection.doc(tableFamilyId).update(tableData);
  }

  async addExternalTakeAwayOrder(
    takeAwayOpeningId: string, softOrders: Array<ItemSoftRestaurant>, observations: String
  ) {
    let doc = await this.getExternalTakeAwayOpening(takeAwayOpeningId);
    let takeAwayData = { orders: [...doc.data().orders, ...softOrders] };
    if (observations) { takeAwayData["notes"] = [...doc.data().notes, observations]; };

    return await this.externalOrderCollection.doc(takeAwayOpeningId).update(takeAwayData);
  }

  async addExternalCCPayment(
    store: Store, totalToPay: Number, payMethod: string, tableNumber: string | Number, tableFamilyId: string, takeAwayOpeningId: string,
  ) {
    let paymentSR = {
      storeId: store.id, 
      storeSoftId: store.softId, 
      tableNumber: tableNumber, 
      totalToPay: totalToPay, 
      paymentMethod: payMethod, 
      cash: false
    };

    if (tableFamilyId) {
      let doc = await this.getExternalTableOpening(tableFamilyId);
      let payments = doc.data().payment ? doc.data().payment : [];
      payments.push(paymentSR);

      this.externalTableOpeningCollection.doc(tableFamilyId).update({
        payment: payments
      });
    } else {
      this.externalOrderCollection.doc(takeAwayOpeningId).update({
        payment: paymentSR
      });
    }
  }

  ConvertOrderToSoftRestaurant(orders) {
    let srOders: Array<ItemSoftRestaurant> = [];
    
    orders.forEach(item => {
      let srItemOptions: Array<ItemSoftRestaurant> = [];
      if (item.options){
        item.options.forEach((option: ItemVariableDetail) => {
          let itemSoftRestaurantOption : ItemSoftRestaurant = {
            id: option.softId || '',
            itemId: item.id,
            name: option.name,
            price: option.price,
            quantity: item.quantity,
            notes: item.guestComment
          };
          srItemOptions.push(itemSoftRestaurantOption);
        });
      }
      let itemSoftRestaurant: ItemSoftRestaurant = {
        id: item.softId || '',
        itemId: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        variations: srItemOptions,
        notes: item.guestComment
      };
      srOders.push(itemSoftRestaurant);
    }); 
    return srOders;
  }
}
