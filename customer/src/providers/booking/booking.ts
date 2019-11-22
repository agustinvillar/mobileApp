import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Bookings } from "../../models/bookings";
import { CartStore } from '../../models/cart-store';
import { Store } from '../../models/store';
import moment from 'moment';
import { Calendar } from 'ionic-native';
import { Events, Tab } from 'ionic-angular';
import firebase from 'firebase';
import { Table } from '../../models/table';
import { GeneralProvider } from '../API/general/general';
import { AdminNotificationBadgesProvider } from '../../providers/adminNotificationBadges/adminNotificationBadges';
/*
 Generated class for the OrderProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class BookingProvider {
  private userId: string;
  private bookingCollection: AngularFirestoreCollection<Bookings>;
  private tableBook: Table;


  constructor(public afs: AngularFirestore, private events: Events,
    public generalProvider: GeneralProvider, public adminNotificationBadgesProvider: AdminNotificationBadgesProvider) {

  }

  // find orders by userId, sort by created time
  init(userId) {
    this.userId = userId;

    this.bookingCollection = this.afs.collection<Bookings>('bookings',
      ref => ref.where('userId', '==', this.userId).orderBy('bookingDate', 'asc'));

  }

  destroy() {
    this.userId = "";

    this.bookingCollection = null;
  }
  randomise(min, max) {
    return Math.floor(Math.random() * (max - min)) + min;
  }

  // mark order as reviewed
  cancelBooking(bookingId) {
    return this.afs.doc('bookings/' + bookingId).update({ 'bookingState': 'cancelada' });
  }

  caduceBooking(bookingId) {
    return this.afs.doc('bookings/' + bookingId).update({ 'bookingState': 'caducada' });
  }

  //TODO:: Esto no puede ser asi... tiene que ser un estado "eliminada", que filtre por eso... se ve luego
  deleteBooking(bookingId) {
    return this.afs.doc('bookings/' + bookingId).update({
      bookingState: "eliminada"
    });
  }

  getNewBookingNumber() {
    let orderSettingDocRef = this.afs.collection('settings').doc('order');
    orderSettingDocRef.ref.get().then(doc => {
      if (doc.exists) {
        return doc.data().orderNumber + 1;
      }
      else {
        return this.randomise(10000, 99999);
      }
    });
  }

  //create new booking
  add(store: Store, bookingDate: any, bookingHour: string, guestQuantity: number, observations: string, time) {
    let now = moment(time, 'YYYY-MM-DD HH:mm');
    let orders = [];
    let bookingDateFormatted = moment(bookingDate.dateObj, "YYYY-MM-DD").format("YYYY-MM-DD");
    let bookingDateHour = moment(bookingDateFormatted + " " + bookingHour, "YYYY-MM-DD HH:mm").format("YYYY-MM-DD HH:mm");
    let status = 'creada';
    return new Promise<any>((resolve, reject) => {
      return this.generalProvider.getServerIncremental().then(incremental => {
        this.generalProvider.getServerTime().then(time => {
          if (store.softIntegration) {
            status = 'aceptada';
          }
          resolve(this.addBook(store, bookingDate, bookingHour, guestQuantity, observations, status, time, incremental));
        });
      });
    });
  }

  addBook(store: Store, bookingDate: any, bookingHour: string, guestQuantity: number, observations: string, status: string, time, interval) {
    let now = moment(time, 'YYYY-MM-DD HH:mm');
    let orders = [];
    let tableNumber = 0;
    let tableCapacity = 0;
    let bookingDateFormatted = moment(bookingDate.dateObj, "YYYY-MM-DD").format("YYYY-MM-DD");
    let bookingDateHour = moment(bookingDateFormatted + " " + bookingHour, "YYYY-MM-DD HH:mm").format("YYYY-MM-DD HH:mm");
    let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
    if (this.tableBook) {
      tableNumber = this.tableBook.numberId;
      tableCapacity = this.tableBook.capacity;
    }
    return this.afs.collection<Bookings>('bookings').add({
      userId: this.userId,
      bookingDate: bookingDateHour,
      bookingHour: bookingHour,
      bookingNumber: this.randomise(10000, 99999),
      guestQuantity: Number(guestQuantity),
      bookingObservations: observations,
      bookingState: status,
      updatedAt: interval,
      createdAt: createdAt,
      tableNumber: tableNumber,
      tableCapacity: tableCapacity,
      store: {
        id: store.id,
        name: store.name,
        city: store.city,
        address: store.address,
        closes: store.closes,
        hasAvailability: store.hasAvailability,
        lat: store.lat,
        long: store.long,
        open: store.open,
        photo: store.photo,
        rating: store.rating
      },
      orders: orders
    }).then(() => {
      this.adminNotificationBadgesProvider.addNotificationBooking(store.id, status)
    });
  }

  async getStoreAsync(id: string) {
    let store = await this.afs.collection("stores")
      .doc(id).ref.get()
    return store;
  }

  async getBooking(bookingRef: string) {
    let booking = await this.afs.collection("bookings")
      .doc(bookingRef).ref.get()
    return booking.data();
  }

  async getBookingNumber(bookingRef: string) {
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
      return actions.map(a => {
        const data = a.payload.doc.data() as Bookings;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  allCreatedBookingsFromUser(userId) {
    let book;
    let books = [];
    const db = firebase.firestore();
    const collection = db.collection('bookings');
    let query = collection.where('userId', '==', userId).where('bookingState', '==', 'aceptada');
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          book = doc.data();
          book.id = doc.id;
          books.push(book);
        });
        resolve(this.sortUpcomingBookings(books));
      });
    });
  }
  checkForCloseBooking(userId,time){
    return new Promise((resolve, reject) => {
    this.allCreatedBookingsFromUser(userId).then(list => {
      let books:any = list;
      for(let book of books){
        console.log(moment(book.bookingDate).diff(time, 'minutes'));
        if(moment(book.bookingDate).diff(time, 'minutes')>-15 && moment(book.bookingDate).diff(time, 'minutes')<30){
          resolve(book);
         }
        resolve(null);
      }
    })
  })
  }
  update(booking: Bookings) {
    return this.afs.doc<Bookings>('bookings/' + booking.id).update(booking);
  }

  returnArrayPos(hourStart, minuteStart, hourEnd, minuteEnd) {
    if (hourStart > hourEnd) {
      hourEnd = hourEnd + 24;
    }
    let arrayPos = (hourEnd - hourStart) * 4;
    if (hourStart != 0) {
      arrayPos -= minuteStart / 15;
    }
    if (minuteEnd != 0) {
      arrayPos += minuteEnd / 15;
    }
    return arrayPos;
  }

  // Returns bookings array sorted in ascending order
  sortUpcomingBookings(bookings) {
    return bookings.sort(function(a, b) {
      if (a.bookingDate > b.bookingDate) { return 1 }
      if (a.bookingDate < b.bookingDate) { return -1 }
      return 0;
    });
  }

}




