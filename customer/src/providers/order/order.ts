import { GeneralProvider } from './../API/general/general';
import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Order } from "../../models/order";
import moment from 'moment';
import { orderType, orderStatus, cancelSource, SoundNotificationType } from '../enums';
import * as firebase from 'firebase/app';
import { OrderFamily } from '../../models/orderFamily';
import { CartItem } from '../../models/cart-item';
import { AdminNotificationBadgesProvider } from '../../providers/adminNotificationBadges/adminNotificationBadges';
import { StoreProvider } from '../store/store';
import { BehaviorSubject } from 'rxjs';
import { CommonCodeProvider } from '../commonCode/commonCode';
import { NotificationProvider } from '../notification/notification';
import { ErrorLog } from '../../models/ErrorLog';
import { LogProvider } from '../log/log';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { Store } from '../../models/store';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { DeliveryOpening } from '../../models/deliveryOpening';
import { UserAddress } from '../../models/user';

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
    for (let to of family.tableOpenings) {
      to.orders = familyOrders.filter(o => {
        return o.tableOpeningId == to.id && o.status != orderStatus.Cancelado;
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
        return o.tableOpeningId == to.id && !to.closed && (tableOpening.id == to.id || (!to.isPayingFlow && !to.confirmationCash)) && o.status != orderStatus.Cancelado;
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

  async addOrderFamily(data : {
    items: Array<CartItem>, 
    store: Store,
    address?: string | UserAddress, 
    openingId: string, 
    orderType: orderType, 
    orderHour?: string, 
    bookingId?: any, 
    bookingDate?: string, 
    userName: string
  }) {
    try {       
      const increDate = await this.generalProvider.getServerIncrementalAndDate();
      const now = moment(increDate.Date, 'YYYY-MM-DD HH:mm');
      const nowStringHours = now.format("YYYY-MM-DD HH:mm");
        
      let orderDate;
      if (data.orderType === orderType.Mesa) {
        orderDate = nowStringHours;
      } else {
        let nowString = moment(data.bookingDate).format("YYYY-MM-DD");
        let orderMoment = moment(nowString + " " + data.orderHour, "YYYY-MM-DD HH:mm");
        orderDate = orderMoment.format("YYYY-MM-DD HH:mm");
      }
      
      let orderData: OrderFamily = {
        userId: this.userId,
        address: data.address || '',
        tableOpeningFamilyId: data.openingId,        
        orderType: data.orderType,
        bookingId: data.bookingId || 0,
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
      };

      switch (data.orderType) {
        case orderType.Delivery:
          orderData.deliveryHour = data.orderHour; break;
        case orderType.Mesa:
          orderData.takeAwayHour = this.TABLE_TA_HOUR_STRING; break;
        default:
          orderData.takeAwayHour = data.orderHour; break;
      }
      
      await this.afs.collection<OrderFamily>('orderFamily').add(orderData);

      //no notificar ordenes de reservas para turnos posteriores al actual
      const i = now.day();
      this.storeProvider.get(data.store.id).take(1).subscribe(store => {
        let day = store.daysSchedule[i];
        let shift = this.storeProvider.getCurrentShift(day);
        if (data.orderType !== orderType.Reserva || orderDate <= shift.closes) {
          const type = data.orderType === orderType.Delivery ? orderType.TakeAway : data.orderType;
          this.adminNotificationBadgesProvider.addNotificationOrder(store.id, type);
          this.notificationProvider.addSoundNotification(store.id, SoundNotificationType.NEW_ORDER, null, null);
        }
      });
    } catch (e) {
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
    for (let i of data.items) {
      orderRef = this.afs.collection<Order>('orders').ref.doc();
      const order: Order = {
        id: orderRef.id,
        userId: this.userId,
        address: this.commonCodeProvider.cloneObject(data.address),
        tableOpeningFamilyId: data.tableOpeningFamilyId,
        tableOpeningId: data.tableOpeningId,
        items: [i],
        takeAwayHour: this.TABLE_TA_HOUR_STRING,
        orderType: orderType.Mesa,
        bookingId: 0,
        guestComment: data.guestComment,
        madeAt: nowStringHours,
        userName: data.userName,
        updatedAt: data.incremental,
        orderDate: nowStringHours,
        orderNumber: data.orderNum,
        status: orderStatus.Preparando,
        total: i.total,
        store: {
          id: data.store.id,
          name: data.store.name,
          logoImage: data.logoImage ? data.logoImage : "",
        }
      };
      orders.push(order);
      batch.set(orderRef, order);
    }
    await batch.commit();
    return Promise.resolve(orders);
  }

  async addOrderTa(data: {
    orderId: string, 
    opening: TakeAwayOpening | DeliveryOpening, 
    bookingId: string, 
    bookingDate: string, 
    guestComment: string, 
    incremental: number, 
    time: string, 
    orderHour: string,
    orderNum: string,
    tableNumber?:string,
    isMarket?,
    discountsTotal: number
  }) {
    let order = data.opening.orders[0];
    order.id = data.orderId;
    if (!order || !order.items) throw "no order error";

    const now = moment(data.time, 'YYYY-MM-DD HH:mm');
    const nowFormatted = JSON.parse(JSON.stringify(now.format("YYYY-MM-DD HH:mm")));    
    
    let orderData: Order = {
      id: order.id,
      userId: this.userId,
      tableOpeningId: data.opening.id,
      orderType: data.opening.type,      
      items: order.items,      
      bookingId: data.bookingId || 0,
      madeAt: nowFormatted,
      userName: data.opening.userName,
      userPhone: data.opening.userPhone || null,
      updatedAt: data.incremental,
      orderNumber: data.orderNum,
      status: data.opening.type === orderType.Reserva ? orderStatus.Preparando : orderStatus.Pendiente,
      isReviewed: false,
      store: {
        id: order.store.id,
        name: order.store.name,
        logoImage: order.store.logoImage || ''
      },
      extras: data.opening.extras,
      isMarket: Boolean(data.isMarket),
      discountsTotal: data.discountsTotal
    }

    switch (data.opening.type) {
      case orderType.Delivery:
        const deliveryOpening = data.opening as DeliveryOpening;
        orderData.deliveryHour = deliveryOpening.deliveryHour;
        orderData.address = this.commonCodeProvider.cloneObject(deliveryOpening.address);
        orderData.orderDate = moment(now.format("YYYY-MM-DD") + " " + data.orderHour, 'YYYY-MM-DD HH:mm').format("YYYY-MM-DD HH:mm");
        break;
    
      case orderType.TakeAway:
        orderData.orderDate = moment(now.format("YYYY-MM-DD") + " " + data.opening.takeAwayHour, 'YYYY-MM-DD HH:mm').format("YYYY-MM-DD HH:mm");
        orderData.takeAwayHour = data.orderHour;
        break;
        
      default:
        orderData.orderDate = moment(data.bookingDate).format("YYYY-MM-DD HH:mm");
        orderData.takeAwayHour = data.orderHour;
        if (data.tableNumber) orderData.guestComment = `Servir en mesa ${data.tableNumber}`;        
        break;
    }
    
    await this.afs.doc<Order>('orders/' + data.orderId).set(orderData);
    return Promise.resolve(data.opening);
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
      if (order.status == orderStatus.Servido || order.status == orderStatus.Preparando) {
        if (order.status == orderStatus.Preparando) {
          order.status = orderStatus.Servido;
          order.cancelSource = cancelSource.pending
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
  async updateStatus(orderId: string, status: string, cancelSource?: cancelSource) {
    if (status === orderStatus.Cancelado) {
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
          status: orderStatus.Cancelado,
          cancelSource: cancelSource.customer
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
          resolve(null);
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
