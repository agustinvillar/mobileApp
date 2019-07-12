import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Bookings } from "../../models/bookings";
import { CartStore } from '../../models/cart-store';
import { Store } from '../../models/store';
import moment from 'moment';
import { analyzeAndValidateNgModules } from '@angular/compiler';
import { BookingsCalendar } from '../../models/bookingsCalendar';


import { analyzeAndValidateNgModules } from '@angular/compiler';
import { BookingsCalendar } from '../../models/bookingsCalendar';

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
      ref => ref.where('userId', '==', this.userId).orderBy('bookingDate', 'asc'));

  }

  destroy(){
    this.userId = "";

    this.bookingCollection = null;
  }

  getBookingCalendarForDay(storeId,day,month,customerNumber){
    return this.afs.collection<BookingsCalendar>('bookingsCalendar',
    ref => ref.where('storeId', '==', storeId).where('day', '==', day).where('month', '==', month).where('guestQty', '==', customerNumber)).snapshotChanges().map(actions => {
      return actions.map(a =>  {
        const data = a.payload.doc.data() as BookingsCalendar;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }



  randomise(min, max) {
        return Math.floor(Math.random() * (max - min)) + min;
    }

  // mark order as reviewed
  cancelBooking(bookingId) {
    return this.afs.doc('bookings/' + bookingId).update({'bookingState': 'cancelada'});
  }

  caduceBooking(bookingId){
    return this.afs.doc('bookings/' + bookingId).update({'bookingState': 'caducada'});
  }

//TODO:: Esto no puede ser asi... tiene que ser un estado "eliminada", que filtre por eso... se ve luego
  deleteBooking(bookingId) {
    return this.afs.doc('bookings/' + bookingId).update({
      bookingState:"eliminada"
    });
  }

  getNewBookingNumber(){
    let orderSettingDocRef = this.afs.collection('settings').doc('order');
    orderSettingDocRef.ref.get().then(doc => {
      if (doc.exists) {
        return doc.data().orderNumber + 1;
      }
      else{
        return this.randomise(10000, 99999);
      }
    });
  }

  //create new booking
  add(store: Store, bookingDate: any, bookingHour: string, guestQuantity: number, observations: string) {
    let now = moment();
    let orders = [];
    let bookingDateFormatted =  moment(bookingDate.dateObj, moment.ISO_8601).format("YYYY-MM-DD HH:mm");
    let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
        return this.afs.collection<Bookings>('bookings').add({
          userId: this.userId,
          bookingDate: bookingDateFormatted,
          bookingHour: bookingHour,
          bookingNumber: this.randomise(10000, 99999),
          guestQuantity: Number(guestQuantity),
          bookingObservations: observations,
          bookingState: 'creada',
          updatedAt: Date.now(),
          createdAt : createdAt,
          store: {
            id: store.id,
            name: store.name,
            city: store.city,
            address: store.address,
            closes: store.closes,
            hasAvailability : store.hasAvailability,
            lat: store.lat,
            long: store.long,
            open: store.open,
            photo: store.photo,
            rating: store.rating
          },
          orders: orders
        });
    }

    async getStoreAsync(id : string){
      let store = await this.afs.collection("stores")
        .doc(id).ref.get()
      return store;
    }

    async getBooking(bookingRef : string) {
      let booking = await this.afs.collection("bookings")
        .doc(bookingRef).ref.get()
      return booking.data();
    }

    async getBookingNumber(bookingRef : string ) {
      let booking = await this.afs.collection("bookings")
      .doc(bookingRef).ref.get()
      return booking.get("bookingNumber");
    }

    async addOrderToBooking(stores: Array<CartStore>, bookingRef: string) {
      let booking = await this.getBooking(bookingRef);
      for (let i in stores) {
        if (stores[i] && stores[i].items && stores[i].items.length) {
          booking.orders.push({
            userId: this.userId,
            address: 'Null',
            items: stores[i].items,
            store: {
              id: stores[i].id,
              name: stores[i].name
            }
          });
        }
      }
      this.afs.collection("bookings")
        .doc(bookingRef).ref.update(booking);
    }

  all() {
    return this.bookingCollection.snapshotChanges().map(actions => {
      return actions.map(a =>  {
        const data = a.payload.doc.data() as Bookings;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

}
