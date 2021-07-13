import { Discount } from './../../models/payment';
import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { ApiStoreProvider } from '../API/apiStoreProvider';
import { GeneralProvider } from '../API/general/general';
import { PaymentProvider } from '../payment/payment';
import { SettingsProvider } from '../settings/settings';
import { LogProvider } from '../log/log';
import { ExternalTableOpening } from "../../models/ExternalTableOpening";
import { Store } from '../../models/store';
import { TableOpening } from '../../models/tableOpening';
import { ItemSoftRestaurant } from '../../models/ItemSoftRestaurant';
import { ItemVariableDetail } from '../../models/itemVariableDetail';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { ExternalOrder } from '../../models/ExternalOrder';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { ErrorLog } from '../../models/ErrorLog';
import { CommonCodeProvider } from '../commonCode/commonCode';
import { CartItem } from '../../models/cart-item';
import { Order } from '../../models/order';
import { Extra } from '../../models/extra';
import { orderType, UpdateType, StoreIntegration } from '../enums';
import { AnalyticsProvider } from '../analytics/analytics';

@Injectable()
export class SRIntegrationProvider {
  readonly TA_TABLE_PREFIX: string = 'TA-';
  readonly TA_TABLE_LENGTH: number = 4;
  readonly TA_TABLE_CAPACITY: number = 1;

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
    public commonCodeProvider: CommonCodeProvider, private analyticsProvider: AnalyticsProvider
  ) {}

  init() {
    this.externalTableOpeningCollection = this.afs.collection<ExternalTableOpening>('externalTableOpening');
    this.externalOrderCollection = this.afs.collection<ExternalOrder>('externalOrder');
  }

  isSRStore(store: Store): boolean {
    return Boolean(store.softIntegrated && store.softName == StoreIntegration.SOFTRESTORAN && store.softId);
  }

  getExternalTableOpening(tableFamilyId: string) {
    return this.externalTableOpeningCollection.doc(tableFamilyId).ref.get();
  }
  getExternalTakeAwayOpening(takeAwayOpeningId: string) {
    return this.externalOrderCollection.doc(takeAwayOpeningId).ref.get();
  }

  async sendTakeAwayToSoftRestaurant(store: Store, takeAwayOpening: TakeAwayOpening, discount? : number, paymentId? : Number) {
    let createdTableNumber = await this.openTakeAwayTable(store, takeAwayOpening.id);

    await this.sendOrdersToSoftRestaurant({
      store: store, 
      orders: takeAwayOpening.orders,
      tableNumber: createdTableNumber, 
      takeAwayOpening: takeAwayOpening,
      takeAwayExtras: takeAwayOpening.extras,
      discountPercent : discount,
      paymentId : paymentId
    });
  }

  async openTable(store: Store, tableOpening: TableOpening) {
    try {
      if (!this.isSRStore(store)) 
      {
        return;
      }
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
        cancelledOrders: [],
        notes: [],
        closed: false,
        createdAt: createdAt
      });

    } catch(e) {
      this.analyticsProvider.logButtonClicked('err_SROpenTable', 'SR_INTEGRATION_PROVIDER');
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
      this.analyticsProvider.logButtonClicked('err_SRCloseTable', 'SR_INTEGRATION_PROVIDER');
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
    if (!(store.cutlery && store.culteryPrice && tableOpeningFamily.cutlery))
    {
      return;
    }

    this.defaultCutleryOrder.id = store.softCutleryId;
    this.defaultCutleryOrder.price = store.culteryPrice;
    this.defaultCutleryOrder.quantity = tableOpeningFamily.cutlery; 
    
    await this.apiStoreProvider.sendOrderToStoreSR({
      store: store, 
      tableNumber: this.commonCodeProvider.getTableNumberToShow(tableOpeningFamily), 
      orders: [ this.defaultCutleryOrder ],
      paymentId : 0
    }); 
    this.updateExternalTableOrders({
      type: UpdateType.ADD,
      tableFamilyId: tableOpeningFamily.id, 
      softOrders: [ this.defaultCutleryOrder ]
    });
  }

  async sendFee(data: {
    store: Store, 
    tableNumber: string | Number, 
    tableOpeningId?: string, 
    takeAwayOpeningId?: string,
    TAOrderId?: string
  }) { 
    const feeAmount = this.settingsProvider.getSurcharge();
    if (!feeAmount) return;
    
    this.defaultFeeOrder.id = data.store.softFeeId;
    this.defaultFeeOrder.price = feeAmount;
    this.defaultFeeOrder.orderId = data.TAOrderId || null;

    await this.apiStoreProvider.sendOrderToStoreSR({
      store: data.store,
      tableNumber: data.tableNumber,
      orders: [ this.defaultFeeOrder ],
      paymentId : 0
    });

    data.tableOpeningId ?
      this.updateExternalTableOrders({
        type: UpdateType.ADD,
        tableFamilyId: data.tableOpeningId,
        softOrders: [ this.defaultFeeOrder ]
      }) : 
      this.updateExternalTakeAwayOrder({
        type: UpdateType.ADD,
        takeAwayOpeningId: data.takeAwayOpeningId,
        softOrders: [ this.defaultFeeOrder ]
      });
  }

  async openTakeAwayTable(store: Store, takeAwayOpeningId: string): Promise<string> {
    try {
      const tableNumber = this.TA_TABLE_PREFIX + takeAwayOpeningId.slice(takeAwayOpeningId.length - this.TA_TABLE_LENGTH);

      const createdAt = await this.generalProvider.getServerMoment('YYYY-MM-DD HH:mm');
      await this.externalOrderCollection.doc(takeAwayOpeningId).set({
        storeId: store.id,
        storeSoftId: store.softId,
        swIntegratorName: store.softName,
        tableNumber: tableNumber,
        notes: [],
        orders: [],
        createdAt: createdAt
      });
      return Promise.resolve(tableNumber);

    } catch (e) {
      this.analyticsProvider.logButtonClicked('err_openTakeAwayTable', 'SR_INTEGRATION_PROVIDER');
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
      this.analyticsProvider.logButtonClicked('err_closeTakeAwayTable', 'SR_INTEGRATION_PROVIDER');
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

  async sendOrdersToSoftRestaurant(data: {
    store: Store, 
    orders: Order[], 
    tableNumber: string | Number, 
    tableOpening?: TableOpening, 
    takeAwayOpening?: TakeAwayOpening,
    takeAwayExtras?: Extra[],
    discountPercent? : number,
    paymentId : Number
  }) {
    try {
      let softOrders = this.convertOrdersToSoftRestaurant(data.orders, data.takeAwayExtras);
      let observations = '';
      if (data.takeAwayOpening) {
        observations = data.takeAwayOpening.observations;
      } else {
        if (data.tableOpening.orders && data.tableOpening.orders[0]) {
          observations = data.tableOpening.orders[0].guestComment;
        }
      }
      if (data.tableOpening) 
      { 
        data.tableNumber = this.commonCodeProvider.getTableNumberToShow(data.tableOpening) 
      };

      await this.apiStoreProvider.sendOrderToStoreSR({
        store: data.store, 
        tableNumber: data.tableNumber, 
        orders: softOrders, 
        observations: observations,
        discountPercent : data.discountPercent,
        type : data.takeAwayOpening ? 'takeaway' : 'mandarorden',
        paymentId : data.paymentId
      });

      data.tableOpening ? 
        this.updateExternalTableOrders({
          type: UpdateType.ADD,
          tableFamilyId: data.tableOpening.tableFamilyId, 
          softOrders: softOrders, 
          observations: observations
        }) : 
        await this.updateExternalTakeAwayOrder({
          type: UpdateType.ADD,
          takeAwayOpeningId: data.takeAwayOpening.id, 
          softOrders: softOrders, 
          observations: observations
        });
    } catch(e) {
      this.analyticsProvider.logButtonClicked('err_SRSendOrder', 'SR_INTEGRATION_PROVIDER');
      const error: ErrorLog = {
        error: JSON.stringify(e),
        page: "SRIntegrationProvider",
        function: "sendOrdersToSoftRestaurant SOT24",
        module: "mobileApp",
        extraData: JSON.stringify(data.tableOpening)        
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  async checkCancelSR(store: Store, order: Order) {
    try {
      if (!this.isSRStore(store) || order.orderType === orderType.Reserva) return;
      
      let cancelData: any = {
        store: store,
        orderId: order.id
      }
  
      let doc;
      if (order.orderType === orderType.TakeAway) {
        cancelData.takeAwayOpeningId = order.tableOpeningId;
        doc = await this.getExternalTakeAwayOpening(order.tableOpeningId);  
      } else if (order.orderType === orderType.Mesa) {
        cancelData.tableFamilyId = order.tableOpeningFamilyId;
        doc = await this.getExternalTableOpening(order.tableOpeningFamilyId);  
      }
      cancelData.tableNumber = doc.data().tableNumber;
  
      this.cancelOrderToSoftRestaurant(cancelData);
    } catch(e) {
      this.analyticsProvider.logButtonClicked('err_SRCheckCancelOrder', 'SR_INTEGRATION_PROVIDER');
      const error: ErrorLog = {
        error: JSON.stringify(e),
        page: "SRIntegrationProvider",
        function: "checkCancelSR CHC42",
        module: "mobileApp",
        extraData: JSON.stringify(order)
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  async cancelOrderToSoftRestaurant(data: { 
    store: Store, 
    tableNumber: string | Number, 
    orderId: string,
    tableFamilyId?: string,
    takeAwayOpeningId?: string
  }) {
    const { store, tableNumber, orderId, tableFamilyId, takeAwayOpeningId } = data;
    try {
      await this.apiStoreProvider.sendCancelToStoreSR(store, tableNumber, orderId);
      tableFamilyId ? 
        this.updateExternalTableOrders({
          type: UpdateType.CANCEL,
          tableFamilyId: tableFamilyId, 
          orderId: orderId
        }) : 
        this.updateExternalTakeAwayOrder({
          type: UpdateType.CANCEL,
          takeAwayOpeningId: takeAwayOpeningId
        });
    } catch(e) {
      this.analyticsProvider.logButtonClicked('err_SRCancelOrder', 'SR_INTEGRATION_PROVIDER');
      const error: ErrorLog = {
        error: JSON.stringify(e),
        page: "SRIntegrationProvider",
        function: "cancelOrderToSoftRestaurant COT42",
        module: "mobileApp",
        extraData: JSON.stringify(data)
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  async sendCCPaymentToSoftRestaurant(data: {
    store: Store, 
    totalToPay: Number, 
    paymentId: number, 
    tableFamilyId?: string, 
    takeAwayOpeningId?: string, 
    TAOrderId?: string,
    tableNumber: string | Number
  }) {
    try {
      await this.sendFee({ 
        store: data.store, 
        tableNumber: data.tableNumber, 
        tableOpeningId: data.tableFamilyId, 
        takeAwayOpeningId: data.takeAwayOpeningId,
        TAOrderId: data.TAOrderId
      });
      const payment = await this.paymentProvider.getPaymentInfo(data.paymentId);
      await this.apiStoreProvider.sendCCPaymentToSR({
        store: data.store, 
        totalToPay: data.totalToPay, 
        payMethod: payment.CardBrand, 
        tableNumber: data.tableNumber
      });
      
      this.addExternalCCPayment({ 
        store: data.store, 
        totalToPay: data.totalToPay, 
        payMethod: payment.CardBrand, 
        tableNumber: data.tableNumber, 
        tableFamilyId: data.tableFamilyId, 
        takeAwayOpeningId: data.takeAwayOpeningId 
      });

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

  async checkSoftRestCCPayment(data: {
    store: Store, 
    tableOpening: TableOpening, 
    tableFamily: TableOpeningFamily, 
    paymentId: number
  }) {
    const { store, tableOpening, tableFamily, paymentId } = data;
    if (!this.isSRStore(store)) return;

    const tableNumber = this.commonCodeProvider.getTableNumberToShow(tableOpening);
    await this.sendCCPaymentToSoftRestaurant({
      store: store, 
      totalToPay: tableOpening.totalToPay, 
      paymentId: paymentId, 
      tableFamilyId: tableOpening.tableFamilyId, 
      tableNumber: tableNumber
    });

    if (tableFamily.closed) { this.closeTable(store, tableFamily, true); }
  }

  async updateExternalTableOrders(data: {
    type: UpdateType,
    tableFamilyId: string, 
    softOrders?: Array<ItemSoftRestaurant>, 
    observations?: string,
    orderId?: string
  }) {
    try {
      let doc = await this.getExternalTableOpening(data.tableFamilyId);
      let tableData;
  
      if (data.type === UpdateType.ADD) {
        tableData = { orders: [ ...doc.data().orders, JSON.stringify(data.softOrders) ] };
        if (data.observations) { tableData["notes"] = [...doc.data().notes, data.observations]; };
      } else if (data.type === UpdateType.CANCEL) {
        tableData = { cancelledOrders: [ ...doc.data().cancelledOrders, data.orderId ] };
      }
  
      this.externalTableOpeningCollection.doc(data.tableFamilyId).update(tableData);
    } catch (e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        extraData: JSON.stringify(data),
        page: "SRIntegrationProvider",
        function: "updateExternalTableOrders UET16",
        module: "mobileApp"
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  async updateExternalTakeAwayOrder(data: {
    type: UpdateType,
    takeAwayOpeningId: string, 
    softOrders?: Array<ItemSoftRestaurant>, 
    observations?: string
  }) {
    try {
      let doc = await this.getExternalTakeAwayOpening(data.takeAwayOpeningId);
      let takeAwayData;
  
      if (data.type === UpdateType.ADD) {
        takeAwayData = { orders: [...doc.data().orders, JSON.stringify(data.softOrders)] };
        if (data.observations) { takeAwayData["notes"] = [...doc.data().notes, data.observations]; };
      } else if (data.type === UpdateType.CANCEL) {
        takeAwayData = { cancelled: true };
      }
      return await this.externalOrderCollection.doc(data.takeAwayOpeningId).update(takeAwayData);
    } catch (e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        extraData: JSON.stringify(data),
        page: "SRIntegrationProvider",
        function: "updateExternalTakeAwayOrder UETA17",
        module: "mobileApp"
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  async addExternalCCPayment(data: {
    store: Store, 
    totalToPay: Number, 
    payMethod: string, 
    tableNumber: string | Number, 
    tableFamilyId: string, 
    takeAwayOpeningId: string
  }) {
    let paymentSR = {
      storeId: data.store.id, 
      storeSoftId: data.store.softId, 
      tableNumber: data.tableNumber, 
      totalToPay: data.totalToPay, 
      paymentMethod: data.payMethod, 
      cash: false
    };

    if (data.tableFamilyId) {
      let doc = await this.getExternalTableOpening(data.tableFamilyId);
      let payments = doc.data().payment ? doc.data().payment : [];
      payments.push(paymentSR);

      this.externalTableOpeningCollection.doc(data.tableFamilyId).update({
        payment: payments
      });
    } else {
      this.externalOrderCollection.doc(data.takeAwayOpeningId).update({
        payment: paymentSR
      });
    }
  }

  convertOrdersToSoftRestaurant(orders: Order[], takeAwayExtras: Extra[]): ItemSoftRestaurant[] {
    let srOders: ItemSoftRestaurant[] = [];
    
    orders.forEach((order: Order) => {      
      order.items.forEach((item: CartItem) => {
        let srItemOptions: Array<ItemSoftRestaurant> = [];
        if (item.options){
          item.options.forEach((option: ItemVariableDetail) => {
            let itemSoftRestaurantOption : ItemSoftRestaurant = {
              id: option.softId || '',
              itemId: item.id || '',
              orderId: order.id,
              name: option.name,
              price: option.price,
              quantity: item.quantity,
              notes: item.guestComment || ''
            };
            srItemOptions.push(itemSoftRestaurantOption);
          });
        }
        let itemSoftRestaurant: ItemSoftRestaurant = {
          id: item.softId || '',
          itemId: item.id || '',
          orderId: order.id,
          name: item.name,
          price: item.itemIsTA ? item.priceWithDiscountTA : item.priceWithDiscount,
          quantity: item.quantity,
          variations: srItemOptions,
          notes: item.guestComment || ''
        };
        srOders.push(itemSoftRestaurant);
      }); 
    });

    if (takeAwayExtras) {
      takeAwayExtras.forEach((extra: Extra) => {
        let itemSoftRestaurant: ItemSoftRestaurant = {
          id: extra.softId || '',
          itemId: extra.id || '',
          orderId: orders[0].id,
          quantity: 1,
          name: extra.name,
          price: extra.price
        };
        srOders.push(itemSoftRestaurant);
      });
    }

    return srOders;
  }
}
