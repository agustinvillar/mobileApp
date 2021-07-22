import { GeneralProvider } from './../API/general/general';
import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Bookings } from "../../models/bookings";
import { Store } from '../../models/store';
import moment from 'moment';
import firebase from 'firebase';
import { Table } from '../../models/table';
import * as Enums from '../enums';
import { DEFAULT_STORE_LOGO } from '../constants';
import { BehaviorSubject } from 'rxjs';
import { Cart } from '../../models/cart';
import { NotificationProvider } from '../notification/notification';
import { BOOKING_ALREADY_IN_BOOKING, BOOKING_CODE_NOT_EXISTS } from '../errors';
import { PrintProvider } from '../print/print';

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
  public bookingsSubject: BehaviorSubject<Array<Bookings>> = new BehaviorSubject<Array<Bookings>>([]);
  private bookings: Array<Bookings>
  public bookingCloseToNow: Bookings;



  constructor(public afs: AngularFirestore, private generalProvider: GeneralProvider, private notificationProvider: NotificationProvider,
    private printProvider: PrintProvider) {

  }

  // find orders by userId, sort by created time
  init(userId) {
    this.userId = userId;
    this.bookingCollection = this.afs.collection<Bookings>('bookings',
      ref => ref.where('userId', '==', this.userId).orderBy('bookingState', 'asc').orderBy('bookingDate', 'asc'));
    this.all().subscribe(res => {
      let books = res;
      this.bookings = books;
      this.bookingsSubject.next(books);
    });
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
    this.generalProvider.getServerTime().then(time => {
      return this.afs.doc('bookings/' + bookingId).update({ bookingState: 'cancelada', cancellationDate: moment(time).format('DD-MM-YYYY HH:mm').toString() });
      return this.printProvider.addPrintingEvent(Enums.PrintEvents.NEW_BOOKING, bookingId);
    });
  }

  caduceBooking(bookingId) {
    return this.afs.doc('bookings/' + bookingId).update({ 'bookingState': 'caducada' });
    return this.printProvider.addPrintingEvent(Enums.PrintEvents.NEW_BOOKING, bookingId);
  }

  //TODO:: Esto no puede ser asi... tiene que ser un estado "eliminada", que filtre por eso... se ve luego
  async deleteBooking(bookingId) {
    const time = await this.generalProvider.getServerTime();
    return this.afs.doc('bookings/' + bookingId).update({
      deleted: true,
      cancellationDate: moment(time).format('DD-MM-YYYY HH:mm').toString()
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

  addBookinShareCode(id, code) {
    return this.afs.doc<Bookings>('bookings/' + id).update({
      shareCode: code,
    })
  }

  findShareBookingCode(code) {
    let book;
    const db = firebase.firestore();
    const collection = db.collection('bookings');
    let query = collection.where('shareCode', '==', code)
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        if (snapshot && !snapshot.empty) {
          snapshot.forEach(doc => {
            book = doc.data();
            book.id = doc.id;
            resolve(book);
          });
        } else {
          reject(BOOKING_CODE_NOT_EXISTS);
        }
      });
    });
  }

  replaceUserShareCode(code, userId, userName, userEmail) {
    return this.findShareBookingCode(code.trim()).then(aux => {
      let book: any = aux;
      if (book.userId != userId) {
        return this.afs.doc('bookings/' + book.id).update({
          userId: userId,
          userName: userName,
          userEmail: userEmail,
          shareCode: null
        });
      } else {
        throw BOOKING_ALREADY_IN_BOOKING
      }
    }, err => {
      throw err;
    });
  }

  //create new booking
  add(store: Store, bookingDate: any, bookingHour: string, guestQuantity: number, observations: string, time, userName, userEmail, userPhone) {
    let now = moment(time, 'YYYY-MM-DD HH:mm');
    let orders = [];
    let bookingDateFormatted = moment(bookingDate.dateObj, "YYYY-MM-DD").format("YYYY-MM-DD");
    let bookingDateHour = moment(bookingDateFormatted + " " + bookingHour, "YYYY-MM-DD HH:mm").format("YYYY-MM-DD HH:mm");
    let status = Enums.bookingStatus.Aceptada;
    return new Promise<any>((resolve, reject) => {
      return this.generalProvider.getServerIncremental().then(incremental => {
        this.generalProvider.getServerTime().then(time => {
          resolve(this.addBook(store, bookingDate, bookingHour, guestQuantity, observations, status, time, incremental, store.logoImage, userName, userEmail, userPhone));
        });
      });
    });
  }

  addBook(store: Store, bookingDate: any, bookingHour: string, guestQuantity: number, observations: string, status: string, time, interval, logo: string, userName: string, userEmail: string, userPhone: string) {
    let now = moment(time, 'YYYY-MM-DD HH:mm');
    let orders = [];
    let bookingDateFormatted = moment(bookingDate.dateObj, "YYYY-MM-DD").format("YYYY-MM-DD");
    let bookingDateHour = moment(bookingDateFormatted + " " + bookingHour, "YYYY-MM-DD HH:mm").format("YYYY-MM-DD HH:mm");
    let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
    if (!store.logoImage) {
      store.logoImage = DEFAULT_STORE_LOGO;
    }
    let bookRef = this.afs.collection<Bookings>('bookings').ref.doc();
    this.notificationProvider.addSoundNotification(store.id, Enums.SoundNotificationType.NEW_BOOKING, bookingDateHour, null);
    this.afs.doc<Bookings>('bookings/' + bookRef.id).set({
      userId: this.userId,
      userName: userName,
      userEmail: userEmail,
      userPhone: userPhone,
      bookingDate: bookingDateHour,
      bookingHour: bookingHour,
      bookingNumber: this.randomise(10000, 99999),
      guestQuantity: Number(guestQuantity),
      observations: observations,
      bookingObservations: observations,
      bookingState: status,
      updatedAt: interval,
      cancellationDate: "",
      createdAt: createdAt,
      storeThumbnail: logo,
      store: {
        id: store.id,
        name: store.name,
        city: store.city,
        address: store.address,
        hasAvailability: store.hasAvailability,
        lat: store.lat,
        long: store.long,
        photo: store.logoImage,
        rating: store.rating,
        isLoaded: store.isLoaded
      },
      orders: orders
    });
    return this.printProvider.addPrintingEvent(Enums.PrintEvents.NEW_BOOKING, bookRef.id);
  }

  async getStoreAsync(id: string) {
    let store = await this.afs.collection("stores")
      .doc(id).ref.get()
    return store;
  }
  getBookings() {
    return this.bookings;
  }

  async getBooking(bookingRef: string) {
    let booking = await this.afs.collection("bookings")
      .doc(bookingRef).ref.get()
    return booking.data();
  }

  async addOrderToBooking(cart: Cart, bookingRef: string) {
    let booking = await this.getBooking(bookingRef);
    booking.orders.push({
      userId: this.userId,
      address: 'Null',
      items: cart.items,
      store: cart.store,
    });
    if (booking) {
      this.afs.collection("bookings")
        .doc(bookingRef).ref.update({
          orders: booking.orders,
        });
    }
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
    return this.afs.doc<Bookings>('bookings/' + booking.id).update(booking);
  }

  updateStayConfirmed(bookingId: string) {
    return this.afs.doc<Bookings>('bookings/' + bookingId).update({
      bookingState: Enums.bookingStatus.asistida,
      stayConfirmed: true
    });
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
    return bookings.sort(function (a, b) {
      if (a.bookingDate > b.bookingDate) { return 1 }
      if (a.bookingDate < b.bookingDate) { return -1 }
      return 0;
    });
  }

}
