import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Bookings } from "../../models/bookings";
import { CartStore } from '../../models/cart-store';
import { Store } from '../../models/store';
import moment from 'moment';
import { BookingsCalendar } from '../../models/bookingsCalendar';
import { BookingIntervals } from '../../models/bookingIntervals';
import { Calendar } from 'ionic-native';
import { Events, Tab } from 'ionic-angular';
import firebase from 'firebase';
import { Table } from '../../models/table';
import { GeneralProvider } from '../API/general/general';
/*
 Generated class for the OrderProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class BookingProvider {
  private userId: string;
  private storeId: string;
  private currentBooking: Bookings;
  private bookingCollection: AngularFirestoreCollection<Bookings>;
  private firstArrayLenght: number;
  private intervals: Array<BookingIntervals>;
  private timeFitsSplit: boolean;
  private missing: number;
  private tableBook: Table;


  constructor(public afs: AngularFirestore, private events: Events,
    public generalProvider: GeneralProvider) {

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

  occuppyTableTransaction(date, guestQuantity, store: Store) {
    const documentReference = this.afs.doc<Store>('stores/' + store.id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          let table = this.bookTableForDate(date, guestQuantity, guestQuantity, store);
          if (table) {
            this.tableBook = table;
            store.tables[table.numberId - 1] = table;
            t.update(documentReference.ref, {
              updatedAt: Date.now(),
              tables: store.tables,
            });
          } else {
            console.log("tables already booked for: " + date);
            throw "tables already booked for: " + date;
          }
        });
    });
  }

  //create new booking
  add(store: Store, bookingDate: any, bookingHour: string, guestQuantity: number, observations: string, time) {
    let now = moment(time, 'YYYY-MM-DD HH:mm');
    let orders = [];
    let bookingDateFormatted = moment(bookingDate.dateObj, "YYYY-MM-DD").format("YYYY-MM-DD");
    let bookingDateHour = moment(bookingDateFormatted + " " + bookingHour, "YYYY-MM-DD HH:mm").format("YYYY-MM-DD HH:mm");
    let status = 'creada';
    this.tableBook = null;
    return new Promise<any>((resolve, reject) => {
      return this.generalProvider.getServerIncremental().then(incremental => {
        this.generalProvider.getServerTime().then(time => {
          if (store.softIntegration) {
            status = 'aceptada';
            try {
              this.occuppyTableTransaction(bookingDateHour, guestQuantity, store).then(res => {
                if (this.tableBook) {
                  resolve(this.addBook(store, bookingDate, bookingHour, guestQuantity, observations, status, time, incremental));
                }
              });
            } catch (err) {
              reject(err);
            }
          } else {
            resolve(this.addBook(store, bookingDate, bookingHour, guestQuantity, observations, status, time, incremental));
          }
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
    });
  }

  bookTableForDate(date, guestQuantity, quantity, store: Store) {
    let flag;
    let diff;
    let dateBook;
    let dateTable;
    for (let table of store.tables) {
      flag = true;
      if (table.capacity == quantity) {
        if (table.bookingDates && table.bookingDates.length > 0) {
          dateBook = moment(date);
          for (let time of table.bookingDates) {
            dateTable = moment(time);
            diff = Math.abs(dateTable.diff(dateBook, 'minutes', true));
            if (diff < store.stay) {
              flag = false;
            }
          }
        } else {
          table.bookingDates = [];
        }
        if (flag) {
          table.bookingDates.push(date);
          return table;
        }
      }
    }
    if (quantity <= guestQuantity + 2) {
      return this.bookTableForDate(date, guestQuantity, quantity + 1, store);
    } else {
      return false;
    }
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

  update(booking: Bookings) {
    this.currentBooking = booking;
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
