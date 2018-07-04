import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Bookings } from "../../models/bookings";
import { CartStore } from '../../models/cart-store';

/*
 Generated class for the OrderProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class BookingProvider {
  private userId: string;
  private storeId: string;
  private bookingCollection: AngularFirestoreCollection<Bookings>;

  constructor(public afs: AngularFirestore) {

  }

  // find orders by userId, sort by created time
  init(userId) {
    this.userId = userId;

    this.bookingCollection = this.afs.collection<Bookings>('bookings',
      ref => ref.where('userId', '==', this.userId).orderBy('createdAt', 'desc'));
  }

  // mark order as reviewed
  cancelBooking(bookingId) {
    return this.afs.doc('bookings/' + bookingId).update({'bookingState': 'cancelada'});
  }

  // create new order
  // add(stores: Array<CartStore>, address: string) {
  //   for (let i in stores) {
  //     if (stores[i] && stores[i].items && stores[i].items.length) {
  //       this.afs.collection<Bookings>('bookings').add({
  //         userId: this.userId,
  //         address: address,
  //         items: stores[i].items,
  //         store: {
  //           id: stores[i].id,
  //           name: stores[i].name
  //         }
  //       });
  //     }
  //   }
  // }

  // mark order as reviewed
  // review(orderId) {
  //   return this.afs.doc('orders/' + orderId).update({'isReviewed': true});
  // }

  all() {
    return this.bookingCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Bookings;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

}
