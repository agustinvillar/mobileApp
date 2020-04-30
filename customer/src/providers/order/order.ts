import { GeneralProvider } from './../API/general/general';
import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Order } from "../../models/order";
import { TableOpening } from "../../models/tableOpening";
import moment from 'moment';
import * as Enums from '../enums';
import * as firebase from 'firebase/app';
import { AdminNotificationBadgesProvider } from '../../providers/adminNotificationBadges/adminNotificationBadges';
import { Extra } from '../../models/extra';
import { StoreProvider } from '../store/store';
import { OrderDetail } from '../../models/orderDetail';


@Injectable()
export class OrderProvider {
  private userId: string;
  currentOrder: any;

  constructor(public afs: AngularFirestore, public generalProvider: GeneralProvider,
    public storeProvider: StoreProvider, public adminNotificationBadgesProvider: AdminNotificationBadgesProvider) { 
    }

  // find orders by userId, sort by created time
  init(userId) {
    this.userId = userId;
  }

  destroy() {
    this.userId = "";
  }
  // create new order
  add(orders: Array<OrderDetail>, address: string, tableOpeningId: string, orderType: string, takeAwayHour: string,
    bookingId: any, bookingDate: any, userName: string, 
    time, storeId, storeName, orderNum) {
    bookingId = bookingId ? bookingId : 0;
    let orderDate;
    let status = Enums.orderStatus.Preparando
    let now = moment(time, 'YYYY-MM-DD HH:mm');
    let nowString = now.format("YYYY-MM-DD");
    let nowStringHours = now.format("YYYY-MM-DD HH:mm");
    if (orderType == Enums.orderType.Mesa) {
      takeAwayHour = "Resto";
      orderDate = nowStringHours;
    } else if (orderType == Enums.orderType.TakeAway) {
      orderDate = moment(nowString + " " + takeAwayHour, 'YYYY-MM-DD HH:mm');
      status = Enums.orderStatus.Pendiente;
    } else {
      orderDate = moment(bookingDate).format("YYYY-MM-DD HH:mm");
    }
    this.generalProvider.getServerIncremental().then(increment => {
      let total = 0;
      debugger;
      for (let o of orders) {
        total += Number(o.item.subTotal);
        o.madeAt = nowStringHours;
        o.orderNumber = orderNum;
        o.orderType = orderType;
        o.status = status;
      }
      this.afs.collection<Order>('orders').add({
        userId: this.userId,
        address: address,
        tableOpeningId: tableOpeningId,
        orderDetails: JSON.parse(JSON.stringify(orders)),
        takeAwayHour: takeAwayHour,
        orderType: orderType,
        bookingId: bookingId,
        madeAt: nowStringHours,
        userName: userName,
        updatedAt: increment,
        orderDate: orderDate,
        orderNumber: orderNum,
        status: status,
        total: total,
        store: {
          id: storeId,
          name: storeName,
        }
      });
    });
  }


  getOrdersForTable(tableOpening: TableOpening) {
    let order: any; const db = firebase.firestore();
    const collection = db.collection('orders');
    let query = collection.where('tableOpeningId', '==', tableOpening.id);
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        tableOpening.orders = [];
        snapshot.forEach(doc => {
          order = doc.data();
          order.id = doc.id;
          tableOpening.orders.push(order);
        });
        resolve(tableOpening);
      });
    });
  }

  getOrdersForTableById(id) {
    return this.afs.collection<Order>('orders', ref => ref.where('tableOpeningId', '==', id))
      .snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as Order;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  // mark order as reviewed
  review(orderId) {
    return this.afs.doc('orders/' + orderId).update({ 'isReviewed': true });
  }

  //change order status
  async updateStatus(orderId: string, status: string, cancelSource?: Enums.cancelSource) {
    if (status === Enums.orderStatus.Cancelado) {
      return this.generalProvider.getServerIncremental().then(time => {
        this.afs.doc<Order>('orders/' + orderId).update({
          status: status,
          updatedAt: time,
          cancelSource: cancelSource
        });
      });
    }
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
}
