import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Order } from "../../models/order";
import { CartStore } from '../../models/cart-store';
import { TableOpening } from "../../models/tableOpening";
import moment from 'moment';
import { Events } from 'ionic-angular';


@Injectable()
export class OrderProvider {
  private userId: string;
  currentOrder: any;
  private orderCollection: AngularFirestoreCollection<Order>;

  constructor(public afs: AngularFirestore, public events: Events) {

  }

  // find orders by userId, sort by created time
  init(userId) {
    this.userId = userId;
    this.orderCollection = this.afs.collection<Order>('orders',
      ref => ref.where('userId', '==', this.userId).orderBy('createdAt', 'desc'));
  }

  destroy(){
    this.userId = "";
    this.orderCollection = null;
  }

  // create new order
  add(stores: Array<CartStore>, address: string, tableOpeningId: string, takeAwayHour: string, isBooking?: boolean, bookingId?: any) {
    bookingId = bookingId ? bookingId : 0;
    isBooking = isBooking ? isBooking : false;
    let now = moment();
    let nowFormatted =   JSON.parse(JSON.stringify(now));
    for (let i in stores) {
      if (stores[i] && stores[i].items && stores[i].items.length) {
        if (takeAwayHour == undefined){
          takeAwayHour = "Resto";
        }
        this.afs.collection<Order>('orders').add({
          userId: this.userId,
          address: address,
          tableOpeningId: tableOpeningId,
          items: stores[i].items,
          takeAwayHour: takeAwayHour,
          isBooking: isBooking,
          bookingId: bookingId,
          madeAt: nowFormatted,
          updatedAt:  Date.now(),
          store: {
            id: stores[i].id,
            name: stores[i].name
          }
        });
      }
    }
  }

  getOrdersForTable(tableOpening: TableOpening){
    console.log("la orden me llega asi ", tableOpening.id);
    return this.afs.collection<Order>('orders', ref => ref.where('tableOpeningId', '==', tableOpening.id))
      .snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as Order;
          const id = a.payload.doc.id;
          console.log(data);
          return {id, ...data};
        });
      });
  }
  getOrdersForTableById(id){
    console.log("la orden me llega asi ", id);
    return this.afs.collection<Order>('orders', ref => ref.where('tableOpeningId', '==', id))
      .snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as Order;
          const id = a.payload.doc.id;
          console.log(data);
          return {id, ...data};
        });
      });
  }

  // mark order as reviewed
  review(orderId) {
    return this.afs.doc('orders/' + orderId).update({'isReviewed': true});
  }

  //change order status
  async updateStatus(orderId: string, status: string) {
    if (status == "cancelado"){
      await this.afs.doc<Order>('orders/' + orderId).update({
        total: 0,
        status: status
      });
    }  
  }

  all() {
    return this.orderCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Order;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

  getCurrentTA(userId){
    return  this.afs.collection<Order>('orders',
    ref => ref.where('userId', '==', userId).where('address', '==', 'Take Away')).snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Order;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

}
