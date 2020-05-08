import { GeneralProvider } from './../API/general/general';
import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Order } from "../../models/order";
import { TableOpening } from "../../models/tableOpening";
import moment from 'moment';
import * as Enums from '../enums';
import * as firebase from 'firebase/app';
import { OrderFamily } from '../../models/orderFamily';
import { Item } from '../../models/item';
import { CartItem } from '../../models/cart-item';
import { AdminNotificationBadgesProvider } from '../../providers/adminNotificationBadges/adminNotificationBadges';
import { Extra } from '../../models/extra';
import { StoreProvider } from '../store/store';
import { BehaviorSubject, Subscription } from 'rxjs';


@Injectable()
export class OrderProvider {
  private userId: string;
  currentOrder: any;
  public tableOrdersSubject: BehaviorSubject<Array<Order>> = new BehaviorSubject([]);
  public tableOrders: Array<Order> = [];
  private subscriptionTableOrders: Subscription;

  private orderCollection: AngularFirestoreCollection<Order>;

  constructor(public afs: AngularFirestore, public generalProvider: GeneralProvider,
    public storeProvider: StoreProvider, public adminNotificationBadgesProvider: AdminNotificationBadgesProvider) { }

  // find orders by userId, sort by created time
  init(userId) {
    this.userId = userId;
    this.orderCollection = this.afs.collection<Order>('orders',
      ref => ref.where('userId', '==', this.userId).orderBy('createdAt', 'desc'));
  }

  initializeSubscriptionToTableOrders(id) {
    if (this.subscriptionTableOrders == null) {
      this.subscriptionTableOrders = this.allOrdersFromTable(id).subscribe(res => {
        this.tableOrders = res;
        this.tableOrdersSubject.next(res);
      });
    }
  }

  stopSubscriptionToTableOrders() {
    if (this.subscriptionTableOrders) {
      this.subscriptionTableOrders.unsubscribe();
      this.subscriptionTableOrders = null;
      this.tableOrdersSubject = new BehaviorSubject([]);
    }
  }

  destroy() {
    this.userId = "";
    this.orderCollection = null;
  }

  all() {
    return this.afs.collection<Order>('orders',
      ref => ref.where('userId', '==', this.userId)).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as Order;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  allOrdersFromTable(tableOpeningFamilyId) {
    return this.afs.collection<Order>('orders',
      ref => ref.where('tableOpeningFamilyId', '==', tableOpeningFamilyId)
        .where('userId', '==', this.userId)).snapshotChanges().map(actions => {
          return actions.map(a => {
            const data = a.payload.doc.data() as Order;
            const id = a.payload.doc.id;
            return { id, ...data };
          });
        });
  }

  addOrderFamily(items: Array<Item>, address: string, tableOpeningFamilyId: string, orderType: string, takeAwayHour: string,
    isBooking?: boolean, bookingId?: any, bookingDate?: any, userName?: string, storeId?: string, storeName?: string,
    extras?: Array<Extra>) {
    bookingId = bookingId ? bookingId : 0;
    let orderDate;
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let i = now.day();
      let nowString = now.format("YYYY-MM-DD");
      let nowStringHours = now.format("YYYY-MM-DD HH:mm");
      let nowFormatted = JSON.parse(JSON.stringify(nowString));
      if (orderType == Enums.orderType.Mesa) {
        takeAwayHour = "Resto";
        orderDate = nowStringHours;
      } else {
        let bookingDateString = moment(bookingDate).format("YYYY-MM-DD");
        let orderMoment = moment(bookingDateString + " " + takeAwayHour, "YYYY-MM-DD HH:mm");
        orderDate = orderMoment.format("YYYY-MM-DD HH:mm");
      }
      return this.generalProvider.getServerIncremental().then(time => {
        this.afs.collection<OrderFamily>('orderFamily').add({
          userId: this.userId,
          address: address,
          tableOpeningFamilyId: tableOpeningFamilyId,
          takeAwayHour: takeAwayHour,
          orderType: orderType,
          bookingId: bookingId,
          madeAt: nowFormatted,
          userName: userName,
          createdAt: time,
          orderDate: orderDate,
          total: 0,
          items: items,
          storeId: storeId,
          storeName: storeName,
          printed: false,
          extras: extras
        }).then(() => {
          //no notificar ordenes de reservas para turnos posteriores al actual
          let sub = this.storeProvider.get(storeId).subscribe(store => {
            sub.unsubscribe();
            let day = store.daysSchedule[i];
            let shift = this.storeProvider.getCurrentShift(day);
            if (orderType !== Enums.orderType.Reserva || orderDate <= shift.closes) {
              this.adminNotificationBadgesProvider.addNotificationOrder(storeId, orderType);
            }
          });
        });
      });
    });
  }
  // create new order
  add(orders: Array<Order>, address: string, tableOpeningFamilyId: string, orderType: string, takeAwayHour: string,
    isBooking: boolean, bookingId: any, bookingDate: any, userName: string, guestComment: any,
    incremental, time, storeId, storeName, orderNum) {
    bookingId = bookingId ? bookingId : 0;
    let orderDate;
    let now = moment(time, 'YYYY-MM-DD HH:mm');
    let nowString = now.format("YYYY-MM-DD");
    let nowStringHours = now.format("YYYY-MM-DD HH:mm");
    let nowFormatted = JSON.parse(JSON.stringify(nowString));
    if (orderType == Enums.orderType.Mesa) {
      takeAwayHour = "Resto";
      orderDate = nowStringHours;
    } else {
      nowString = moment(bookingDate).format("YYYY-MM-DD");
      let orderMoment = moment(nowString + " " + takeAwayHour, "YYYY-MM-DD HH:mm");
      orderDate = orderMoment.format("YYYY-MM-DD HH:mm");
    }
    for (let o of orders) {
      this.generalProvider.getServerIncremental().then(increment => {
        if (o && o.items && o.items.length > 0) {
          this.afs.collection<Order>('orders').add({
            userId: this.userId,
            address: address,
            tableOpeningFamilyId: tableOpeningFamilyId,
            items: o.items,
            takeAwayHour: takeAwayHour,
            orderType: orderType,
            bookingId: bookingId,
            madeAt: nowFormatted,
            userName: userName,
            updatedAt: increment,
            orderDate: orderDate,
            orderNumber: orderNum,
            status: Enums.orderStatus.Preparando,
            total: o.items[0].price * o.items[0].quantity,
            store: {
              id: storeId,
              name: storeName,
            }
          });
        } else {
          throw "no order error";
        }
      });
    }
  }
  addOrderTa(items: Array<CartItem>, address: string, tableOpeningId: string, orderType: string, takeAwayHour: string,
    isBooking: boolean, bookingId: any, bookingDate: any, userName: string, guestComment: any,
    incremental, time, storeId, storeName, orderNum, extras?: Array<Extra>) {
    bookingId = bookingId ? bookingId : 0;
    let orderDate;
    let status = Enums.orderStatus.Pendiente;
    let now = moment(time, 'YYYY-MM-DD HH:mm');
    let nowString = now.format("YYYY-MM-DD");
    let nownow = now.format("YYYY-MM-DD HH:mm");
    let nowStringHours = moment(nowString + " " + takeAwayHour, 'YYYY-MM-DD HH:mm');
    let nowFormatted = JSON.parse(JSON.stringify(nownow));
    if (orderType == Enums.orderType.TakeAway) {
      orderDate = nowStringHours.format("YYYY-MM-DD HH:mm");
    } else {
      orderDate = moment(bookingDate).format("YYYY-MM-DD HH:mm");
      status = Enums.orderStatus.Preparando
    }
    if (items && items.length > 0) {
      this.afs.collection<Order>('orders').add({
        userId: this.userId,
        address: address,
        tableOpeningFamilyId: tableOpeningId,
        items: items,
        takeAwayHour: takeAwayHour,
        orderType: orderType,
        bookingId: bookingId,
        madeAt: nowFormatted,
        userName: userName,
        updatedAt: incremental,
        orderDate: orderDate,
        orderNumber: orderNum,
        status: status,
        store: {
          id: storeId,
          name: storeName,
        },
        extras: extras
      });
    } else {
      throw "no order error";
    }
  }


  getOrdersForTable() {
    return this.tableOrders;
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

  // mark order as reviewed
  review(orderId) {
    return this.afs.doc('orders/' + orderId).update({ 'isReviewed': true });
  }
  setPaymentIdToOrders(orders: Array<Order>, paymentId) {
    let batch = firebase.firestore().batch();
    let docRef;
    for (let order of orders) {
      docRef = this.afs.doc<Order>('orders/' + order.id);
      batch.update(docRef, {
        paymentId: paymentId
      });
    }
    return batch.commit();
  }
  //change order status
  async updateStatus(orderId: string, status: string, cancelSource?: Enums.cancelSource) {
    if (status === Enums.orderStatus.Cancelado) {
      return this.generalProvider.getServerIncremental().then(time => {
        this.afs.doc<Order>('orders/' + orderId).update({
          total: 0,
          status: status,
          updatedAt: time,
          cancelSource: cancelSource
        });
      });
    }
  }
}
