import { GeneralProvider } from './../API/general/general';
import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Order } from "../../models/order";
import moment from 'moment';
import * as Enums from '../enums';
import * as firebase from 'firebase/app';
import { OrderFamily } from '../../models/orderFamily';
import { CartItem } from '../../models/cart-item';
import { AdminNotificationBadgesProvider } from '../../providers/adminNotificationBadges/adminNotificationBadges';
import { StoreProvider } from '../store/store';
import { BehaviorSubject, Subscription } from 'rxjs';
import { CommonCodeProvider } from '../commonCode/commonCode';
import { Extra } from '../../models/extra';
import { NotificationProvider } from '../notification/notification';
import { ErrorLog } from '../../models/ErrorLog';
import { LogProvider } from '../log/log';
import { Payment } from '../../models/payment';
import { PaymentProvider } from '../payment/payment';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';


@Injectable()
export class OrderProvider {
  private userId: string;
  currentOrder: any;
  public ordersSubject: BehaviorSubject<Array<Order>> = new BehaviorSubject([]);
  public tableOrders: Array<Order> = [];
  public allOrders: Array<Order> = [];

  private orderCollection: AngularFirestoreCollection<Order>;
  private famOrdersSubscription: Subscription;
  private payments: Payment[];

  constructor(
    public afs: AngularFirestore, public generalProvider: GeneralProvider, public storeProvider: StoreProvider, 
    public adminNotificationBadgesProvider: AdminNotificationBadgesProvider, public commonCodeProvider:CommonCodeProvider, 
    public notificationProvider: NotificationProvider, public logProvider: LogProvider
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

  getAllFamilyOrdersQuery(famId) {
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
    for (let to of family.tableOpenings) {
      to.orders = familyOrders.filter(o => {
        return o.tableOpeningId == to.id && o.status != Enums.orderStatus.Cancelado;
      });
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

  filterOtherPeopleOrders(tableOpeningFamily, tableOpening){
   let allOtherOrders = [];
    tableOpeningFamily.tableOpenings.forEach(to=>{
      if(to.id != tableOpening.id && !to.closed && !to.confirmationCash && !to.isPayingFlow){
        this.commonCodeProvider.concatArray(allOtherOrders, to.orders);
      }
    });
    return allOtherOrders;
  }

  async addOrderFamily(
    items: Array<CartItem>, address: string, tableOpeningFamilyId: string, orderType: string, 
    takeAwayHour: string, bookingId?: any, bookingDate?: any, userName?: string, 
    storeId?: string, storeName?: string
  ) {
    try {     
      bookingId = bookingId ? bookingId : 0;
  
      let orderDate;
      const increDate = await this.generalProvider.getServerIncrementalAndDate();
      const now = moment(increDate.Date, 'YYYY-MM-DD HH:mm');
      const nowStringHours = now.format("YYYY-MM-DD HH:mm");
      const time = now.toDate().valueOf();
      const i = now.day();
      
      let nowString = now.format("YYYY-MM-DD");
      if (orderType == Enums.orderType.Mesa) {
        takeAwayHour = "Resto";
        orderDate = nowStringHours;
      } else {
        nowString = moment(bookingDate).format("YYYY-MM-DD");
        let orderMoment = moment(nowString + " " + takeAwayHour, "YYYY-MM-DD HH:mm");
        orderDate = orderMoment.format("YYYY-MM-DD HH:mm");
      }
      
      await this.afs.collection<OrderFamily>('orderFamily').add({
        userId: this.userId,
        address: address,
        tableOpeningFamilyId: tableOpeningFamilyId,
        takeAwayHour: takeAwayHour,
        orderType: orderType,
        bookingId: bookingId,
        madeAt: nowStringHours,
        userName: userName,
        createdAt: time,
        orderDate: orderDate,
        total: 0,
        items: items,
        storeId: storeId,
        storeName: storeName,
        printed: false,
        incremental:increDate.Number,
      });

      //no notificar ordenes de reservas para turnos posteriores al actual
      let sub = this.storeProvider.get(storeId).subscribe(store => {
        sub.unsubscribe();
        let day = store.daysSchedule[i];
        let shift = this.storeProvider.getCurrentShift(day);
        if (orderType !== Enums.orderType.Reserva || orderDate <= shift.closes) {
          this.adminNotificationBadgesProvider.addNotificationOrder(storeId, orderType);
          this.notificationProvider.addSoundNotification(store.id, Enums.SoundNotificationType.NEW_ORDER,null, null);
        }
      });
    } catch (e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        extraData: tableOpeningFamilyId,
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
  async add(items: Array<CartItem>, address: string, tableOpeningFamilyId: string, tableOpeningId: string, orderType: string, takeAwayHour: string,
    isBooking: boolean, bookingId: any, bookingDate: any, userName: string, guestComment: any,
    incremental, time, storeId, storeName, logoImage, orderNum) {
    bookingId = bookingId ? bookingId : 0;
    let orderDate;
    let now = moment(time, 'YYYY-MM-DD HH:mm');
    let nowString = now.format("YYYY-MM-DD");
    let nowStringHours = now.format("YYYY-MM-DD HH:mm");
    if (orderType == Enums.orderType.Mesa) {
      takeAwayHour = "Resto";
      orderDate = nowStringHours;
    } else {
      nowString = moment(bookingDate).format("YYYY-MM-DD");
      let orderMoment = moment(nowString + " " + takeAwayHour, "YYYY-MM-DD HH:mm");
      orderDate = orderMoment.format("YYYY-MM-DD HH:mm");
    }
    let batch = firebase.firestore().batch();
    let orderRef;
    let total;
    for (let i of items) {
      orderRef = this.afs.collection<Order>('orders').ref.doc();
      batch.set(orderRef, {
        userId: this.userId,
        address: address,
        tableOpeningFamilyId: tableOpeningFamilyId,
        tableOpeningId: tableOpeningId,
        items: [i],
        takeAwayHour: takeAwayHour,
        orderType: orderType,
        bookingId: bookingId,
        guestComment: guestComment,
        madeAt: nowStringHours,
        userName: userName,
        updatedAt: incremental,
        orderDate: orderDate,
        orderNumber: orderNum,
        status: Enums.orderStatus.Preparando,
        total: i.total,
        store: {
          id: storeId,
          name: storeName,
          logoImage: logoImage ? logoImage : "",
        }
      });
    }
    return batch.commit();
  }

  async addOrderTa(
    id, items: Array<CartItem>, address: string, tableOpeningId: string, orderType: string, 
    takeAwayHour: string, isBooking: boolean, bookingId: any, bookingDate: any, userName: string, 
    guestComment: any, incremental, time, storeId, storeName, logoImage, orderNum, extras: Array<Extra>,
    userPhone: string
  ) {
    bookingId = bookingId ? bookingId : 0;
    if (!guestComment) {
      guestComment = "";
    }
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
      this.afs.doc<Order>('orders/' + id).set({
        userId: this.userId,
        address: address,
        tableOpeningId: tableOpeningId,
        items: items,
        takeAwayHour: takeAwayHour,
        orderType: orderType,
        guestComment: guestComment,
        bookingId: bookingId,
        madeAt: nowFormatted,
        userName: userName,
        userPhone: userPhone,
        updatedAt: incremental,
        orderDate: orderDate,
        orderNumber: orderNum,
        status: status,
        isReviewed: false,
        store: {
          id: storeId,
          name: storeName,
          logoImage: logoImage ? logoImage : ""
        },
        extras: extras
      });
    } else {
      throw "no order error";
    }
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

  getOrder(orderId){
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
      });
    }
  }

  updateDiscounts(tableOpeningId, discounts, total){
  return this.afs.collection<Order>('orders', ref => ref.where('tableOpeningId', '==', tableOpeningId)).get().take(1).subscribe((ord)=>{
      ord.forEach(o=>{
        return this.generalProvider.getServerIncremental().then(time=>{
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

  getBookingOrders(bookId){
    let order;
    let orders = [];
    const db = firebase.firestore();
    const collection = db.collection('orders');
    let query = collection.where('bookingId', '==', bookId);
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        if(snapshot.empty){
          reject(null);
        }else{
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
