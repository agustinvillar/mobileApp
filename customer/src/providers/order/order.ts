import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import firebase from 'firebase/app';
import 'firebase/firestore';
import moment from 'moment';
import { BehaviorSubject } from 'rxjs';
import { CartItem } from '../../models/cart-item';
import { ErrorLog } from '../../models/ErrorLog';
import { Order } from "../../models/order";
import { OrderFamily } from '../../models/orderFamily';
import { Store } from '../../models/store';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { AdminNotificationBadgesProvider } from '../../providers/adminNotificationBadges/adminNotificationBadges';
import { AnalyticsProvider } from '../analytics/analytics';
import { CommonCodeProvider } from '../commonCode/commonCode';
import * as Enums from '../enums';
import { LogProvider } from '../log/log';
import { NotificationProvider } from '../notification/notification';
import { PrintProvider } from '../print/print';
import { StoreProvider } from '../store/store';
import { GeneralProvider } from './../API/general/general';

@Injectable()
export class OrderProvider {
  readonly TABLE_TA_HOUR_STRING = "Resto";
  private userId: string;
  currentOrder: any;
  public ordersSubject: BehaviorSubject<Array<Order>> = new BehaviorSubject([]);
  public tableOrders: Array<Order> = [];
  public allOrders: Array<Order> = [];

  private orderCollection: AngularFirestoreCollection<Order>;

  constructor(

    public afs: AngularFirestore, public generalProvider: GeneralProvider, public storeProvider: StoreProvider,
    public adminNotificationBadgesProvider: AdminNotificationBadgesProvider, public commonCodeProvider: CommonCodeProvider,
    public notificationProvider: NotificationProvider, public logProvider: LogProvider,
    private printProvider: PrintProvider, private analyticsProvider: AnalyticsProvider
  ) {

  }

  // find orders by userId, sort by created time
  init(userId) {
    this.userId = userId;
    this.orderCollection = this.afs.collection<Order>('orders',
      ref => ref.where('userId', '==', this.userId).orderBy('madeAt', 'desc'));
    this.all().subscribe(res => {
      this.allOrders = res;
      this.ordersSubject.next(res);
    });
  }

  destroy() {
    this.userId = "";
    this.orderCollection = null;
  }

  all() {
    return this.orderCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Order;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  allFamilyOrders(famId) {
    return this.afs.collection<Order>('orders',
      ref => ref.where('tableOpeningFamilyId', '==', famId).orderBy('madeAt', 'desc')).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as Order;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  getAllFamilyOrdersQuery(famId): Promise<Order[]> {
    let ta;
    let tas = [];
    let query = firebase.firestore().collection('orders').where('tableOpeningFamilyId', '==', famId);
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          ta = doc.data();
          ta.id = doc.id;
          tas.push(ta);
        });
        resolve(tas);
      });
    });
  }

  getToOrdersQuery(famId) {
    let ta;
    let tas = [];
    const db = firebase.firestore();
    const collection = db.collection('orders');
    let query = collection.where('userId', '==', this.userId).where('tableOpeningFamilyId', '==', famId);
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          ta = doc.data();
          ta.id = doc.id;
          tas.push(ta);
        });
        resolve(tas);
      });
    });
  }

  loadOrdersFamily(family: TableOpeningFamily, familyOrders) {
    if(familyOrders){
      for (let to of family.tableOpenings) {
        to.orders = familyOrders.filter(o => {
          return o.tableOpeningId == to.id && o.status != Enums.orderStatus.Cancelado;
        });
      }
    }
  }

  loadOrdersTable(tableOpeningId: string) {
    this.tableOrders = [];
    for (let order of this.allOrders) {
      if (order.tableOpeningId == tableOpeningId) {
        this.tableOrders.push(order);
      }
    }
    return this.tableOrders;
  }

  filterPayForAllOrders(orders, family, tableOpening) {
    let newArray = [];
    for (let to of family.tableOpenings) {
      this.commonCodeProvider.concatArray(newArray, orders.filter(o => {
        return o.tableOpeningId == to.id && !to.closed && (tableOpening.id == to.id || (!to.isPayingFlow && !to.confirmationCash)) && o.status != Enums.orderStatus.Cancelado;
      }))
    }
    return newArray;
  }

  getCurrenOrderList() {
    let ta;
    let tas = [];
    const db = firebase.firestore();
    const collection = db.collection('orders');
    let query = collection.where('userId', '==', this.userId);
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          ta = doc.data();
          ta.id = doc.id;
          tas.push(ta);
        });
        resolve(tas);
      });
    });
  }

  getCurrentTA(userId) {
    return this.afs.collection<Order>('orders',
      ref => ref.where('userId', '==', userId).where('orderType', '==', 'TakeAway')).snapshotChanges().map(actions => {
      });
  }
  getCurrentTAList(userId) {
    let ta;
    let tas = [];
    const db = firebase.firestore();
    const collection = db.collection('orders');
    let query = collection.where('userId', '==', userId).where('orderType', '==', 'TakeAway');
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          ta = doc.data();
          ta.id = doc.id;
          tas.push(ta);
        });
        resolve(tas);
      });
    });
  }

  filterOtherPeopleOrders(tableOpeningFamily, tableOpening) {
    let allOtherOrders = [];
    tableOpeningFamily.tableOpenings.forEach(to => {
      if (to.id != tableOpening.id && !to.closed && !to.confirmationCash && !to.isPayingFlow) {
        this.commonCodeProvider.concatArray(allOtherOrders, to.orders);
      }
    });
    return allOtherOrders;
  }

  async addOrderFamily(data: {
    items: Array<CartItem>,
    store: Store,
    address?: string,
    openingId: string,
    orderType: Enums.orderType,
    takeAwayHour?: string,
    bookingId?: any,
    bookingDate?: string,
    userName: string
  }) {
    try {
      const increDate = await this.generalProvider.getServerIncrementalAndDate();
      const now = moment(increDate.Date, 'YYYY-MM-DD HH:mm');
      const nowStringHours = now.format("YYYY-MM-DD HH:mm");

      let orderDate;
      if (data.orderType == Enums.orderType.Mesa) {
        orderDate = nowStringHours;
      } else {
        let nowString = moment(data.bookingDate).format("YYYY-MM-DD");
        let orderMoment = moment(nowString + " " + data.takeAwayHour, "YYYY-MM-DD HH:mm");
        orderDate = orderMoment.format("YYYY-MM-DD HH:mm");
      }

      await this.afs.collection<OrderFamily>('orderFamily').add({
        userId: this.userId,
        address: data.address || '',
        tableOpeningFamilyId: data.openingId,
        takeAwayHour: data.orderType === Enums.orderType.Mesa ? this.TABLE_TA_HOUR_STRING : data.takeAwayHour,
        orderType: data.orderType,
        bookingId: data.bookingId || 0,
        madeAt: nowStringHours,
        userName: data.userName,
        createdAt: now.toDate().valueOf(),
        orderDate: orderDate,
        total: 0,
        items: data.items,
        storeId: data.store.id,
        storeName: data.store.name,
        printed: false,
        incremental: increDate.Number
      });

      //no notificar ordenes de reservas para turnos posteriores al actual
      const i = now.day();
      this.storeProvider.get(data.store.id).take(1).subscribe(store => {
        let day = store.daysSchedule[i];
        let shift = this.storeProvider.getCurrentShift(day);
        if (data.orderType !== Enums.orderType.Reserva || orderDate <= shift.closes) {
          this.adminNotificationBadgesProvider.addNotificationOrder(store.id, data.orderType);
          this.notificationProvider.addSoundNotification(store.id, Enums.SoundNotificationType.NEW_ORDER, null, null);
        }
      });
    } catch (e) {
      this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_ADD_ORDER_FAMILY);
      const error: ErrorLog = {
        error: JSON.stringify(e),
        extraData: data.openingId,
        page: "OrderProvider",
        function: "addOrderFamily A423",
        module: "mobileApp"
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  // create new order
  async add(data: {
    items: Array<CartItem>,
    address: string,
    tableOpeningFamilyId: string,
    tableOpeningId: string,
    userName: string,
    guestComment: string,
    incremental: number,
    time: string,
    store: Store,
    logoImage: string,
    orderNum: string
  }): Promise<Order[]> {
    const nowStringHours = moment(data.time, 'YYYY-MM-DD HH:mm').format("YYYY-MM-DD HH:mm");

    let batch = firebase.firestore().batch();
    let orderRef;
    let orders: Order[] = [];
    let entityIdArray = [];
    for (let i of data.items) {
      orderRef = this.afs.collection<Order>('orders').ref.doc();
      const order: Order = {
        id: orderRef.id,
        userId: this.userId,
        address: data.address,
        tableOpeningFamilyId: data.tableOpeningFamilyId,
        tableOpeningId: data.tableOpeningId,
        items: [i],
        takeAwayHour: this.TABLE_TA_HOUR_STRING,
        orderType: Enums.orderType.Mesa,
        bookingId: 0,
        guestComment: data.guestComment,
        madeAt: nowStringHours,
        userName: data.userName,
        updatedAt: data.incremental,
        orderDate: nowStringHours,
        orderNumber: data.orderNum,
        status: Enums.orderStatus.Preparando,
        total: i.total,
        store: {
          id: data.store.id,
          name: data.store.name,
          logoImage: data.logoImage ? data.logoImage : "",
        }
      };
      orders.push(order);
      batch.set(orderRef, order);
      entityIdArray.push(orderRef.id);
    }
    await batch.commit();
    await this.printProvider.addPrintingEvent(Enums.PrintEvents.NEW_TABLE_ORDER, null, entityIdArray);
    return Promise.resolve(orders);
  }

  async addOrderTa(data: {
    orderId: string,
    takeAwayOpening: TakeAwayOpening,
    orderType: Enums.orderType,
    bookingId: string,
    bookingDate: string,
    guestComment: string,
    incremental: number,
    time: string,
    orderNum: string,
    tableNumber?: string,
    isMarket?,
    discountsTotal: number
  }) {
    let comments = data.guestComment;
    let order = data.takeAwayOpening.orders[0];
    order.id = data.orderId;
    if (!order || !order.items) throw "no order error";

    const now = moment(data.time, 'YYYY-MM-DD HH:mm');
    const nowStringHours = moment(now.format("YYYY-MM-DD") + " " + data.takeAwayOpening.takeAwayHour, 'YYYY-MM-DD HH:mm');
    const nowFormatted = JSON.parse(JSON.stringify(now.format("YYYY-MM-DD HH:mm")));

    const orderDate = data.orderType == Enums.orderType.TakeAway ?
      nowStringHours.format("YYYY-MM-DD HH:mm") :
      moment(data.bookingDate).format("YYYY-MM-DD HH:mm");

     if(data.tableNumber){
      comments += '\n Servir en mesa ' + data.tableNumber;
     }

    await this.afs.doc<Order>('orders/' + data.orderId).set({
      id: order.id,
      userId: this.userId,
      tableOpeningId: data.takeAwayOpening.id,
      orderType: data.orderType,
      takeAwayHour: data.takeAwayOpening.takeAwayHour,
      items: order.items,
      guestComment: comments,
      bookingId: data.bookingId || 0,
      madeAt: nowFormatted,
      userName: data.takeAwayOpening.userName,
      userPhone: data.takeAwayOpening.userPhone || null,
      updatedAt: data.incremental,
      orderDate: orderDate,
      orderNumber: data.orderNum,
      status: data.orderType === Enums.orderType.TakeAway ? Enums.orderStatus.Pendiente : Enums.orderStatus.Preparando,
      isReviewed: false,
      store: {
        id: order.store.id,
        name: order.store.name,
        logoImage: order.store.logoImage || ''
      },
      extras: data.takeAwayOpening.extras,
      isMarket: Boolean(data.isMarket),
      discountsTotal: data.discountsTotal
    });
    await this.printProvider.addPrintingEvent(Enums.PrintEvents.NEW_TAKE_AWAY, order.id)
    return Promise.resolve(data.takeAwayOpening);
  }

  batchSendPendingToServed(orders) {
    let orderRef;
    let batch = firebase.firestore().batch();
    this.cancelPendingOrders(orders);
    let order;
    if (orders && orders.length > 0) {
      for (let i = 0; i < orders.length; i++) {
        order = orders[i];
        orderRef = this.afs.doc<Order>('orders/' + order.id)
        batch.update(orderRef.ref, order);
      }
    }
    return batch.commit();
  }

  cancelPendingOrders(orders) {
    for (let order of orders) {
      if (order.status == Enums.orderStatus.Servido || order.status == Enums.orderStatus.Preparando) {
        if (order.status == Enums.orderStatus.Preparando) {
          order.status = Enums.orderStatus.Servido;
          order.cancelSource = Enums.cancelSource.pending
        }
      }
      order.closed = true;
    }
  }

  getOrder(orderId) {
    return this.afs.doc<Order>('orders/' + orderId).valueChanges();
  }


  // mark order as reviewed
  review(orderId) {
    return this.afs.doc('orders/' + orderId).update({ 'isReviewed': true });
  }

  setPaymentIdToOrders(orders: Array<Order>, paymentId) {
    let batch = firebase.firestore().batch();
    let docRef;
    for (let order of orders) {
      docRef = this.afs.doc<Order>('orders/' + order.id);
      batch.update(docRef.ref, {
        paymentId: paymentId
      });
    }
    return batch.commit();
  }
  //change order status
  //DO CHANGES HERE
  async updateStatus(orderId: string, status: string, cancelSource?: Enums.cancelSource) {
    if (status === Enums.orderStatus.Cancelado) {
      return this.generalProvider.getServerIncremental().then(time => {
        this.afs.doc<Order>('orders/' + orderId).update({
          status: status,
          updatedAt: time,
          cancelSource: cancelSource
        });
        this.printProvider.addPrintingEvent(Enums.PrintEvents.ORDER_CANCELLED, orderId);
      });
    }
  }

  updateDiscounts(tableOpeningId, discounts, total) {
    return this.afs.collection<Order>('orders', ref => ref.where('tableOpeningId', '==', tableOpeningId)).get().take(1).subscribe((ord) => {
      ord.forEach(o => {
        return this.generalProvider.getServerIncremental().then(time => {
          this.afs.doc<Order>('orders/' + o.id).update({
            orderDiscounts: discounts,
            totalWithCardDiscounts: total,
            updatedAt: time
          });
        });
      });
    });
  }

  cancelBookingOrders(booking) {
    let batch = firebase.firestore().batch();
    let docRef;
    let ordersToCancel = this.allOrders.filter(order => {
      return order.bookingId == booking.id
    });
    if (ordersToCancel.length > 0) {
      for (let order of ordersToCancel) {
        docRef = this.afs.doc<Order>('orders/' + order.id);
        batch.update(docRef.ref, {
          status: Enums.orderStatus.Cancelado,
          cancelSource: Enums.cancelSource.customer
        });
      }
      return batch.commit();
    }
  }

  getBookingOrders(bookId) {
    let order;
    let orders = [];
    const db = firebase.firestore();
    const collection = db.collection('orders');
    let query = collection.where('bookingId', '==', bookId);
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        if (snapshot.empty) {
          resolve(null);
        } else {
          snapshot.forEach(doc => {
            order = doc.data();
            order.id = doc.id;
            orders.push(order);
          });
          resolve(orders);
        }
      });
    });
  }

  generateId() {
    return this.afs.createId();
  }

  deleteOrder(orderId) {
    this.afs.doc<Order>('orders/' + orderId).update({
      deleted: true
    })
  }
}
