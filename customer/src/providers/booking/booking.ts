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

  checkBookingCalendars() {
    return new Promise((resolve, reject) => {
      this.allCreatedBookingsFromUser(this.userId).then((books) => {
        let bookings: any = books;
        bookings.sort(function(a, b) {
          if (a.bookingDate > b.bookingDate || a.bookingHour > b.bookingHour) {
            return 1
          }
          if (a.bookingDate < b.bookingDate || a.bookingHour < b.bookingHour) {
            return -1
          }
          return 0;
        });
        for (let book of bookings) {
          this.generalProvider.getServerTime().then(time => {
            let now = moment(time, 'YYYY-MM-DD HH:mm');
            let currentTimeString = moment(now.format(), moment.ISO_8601).format("HH:mm");
            let currentTime = moment(currentTimeString, "HH:mm");
            let bookingHourAdded = moment((book.bookingHour), 'HH:mm').add(30, 'minutes');
            let bookingHourSubstracted = moment((book.bookingHour), 'HH:mm').subtract(15, 'minutes');
            if (!book.stayConfirmed && currentTime.isAfter(bookingHourSubstracted) && currentTime.isBefore(bookingHourAdded)) {
              resolve(book);
            }
          });
        }
        resolve(null);
      });
    });
  }

  destroy() {
    this.userId = "";

    this.bookingCollection = null;
  }

  getBookingCalendarForDay(storeId, day, month, customerNumber) {
    let book;
    let books = [];
    const db = firebase.firestore();
    const collection = db.collection('bookingsCalendar');
    let query = collection.where('storeId', '==', storeId).where('day', '==', day).where('month', '==', month).where('guestQty', '==', customerNumber);
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          book = doc.data();
          book.id = doc.id;
          books.push(book);
        });
        resolve(books);
      });
    });
  }
  getBookingCalendarById(id) {
    return this.afs.doc('bookingsCalendar/' + id).valueChanges();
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
  add(store: Store, bookingDate: any, bookingHour: string, guestQuantity: number, observations: string) {
    return this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let orders = [];
      let bookingDateFormatted = moment(bookingDate.dateObj, "YYYY-MM-DD").format("YYYY-MM-DD");
      let bookingDateHour = moment(bookingDateFormatted + " " + bookingHour, "YYYY-MM-DD HH:mm").format("YYYY-MM-DD HH:mm");
      let status = 'creada';
      this.tableBook = null;
      return new Promise<any>((resolve, reject) => {
        if (store.softIntegration) {
          status = 'aceptada';
          try {
            this.occuppyTableTransaction(bookingDateHour, guestQuantity, store).then(res => {
              if (this.tableBook) {
                resolve(this.addBook(store, bookingDate, bookingHour, guestQuantity, observations, status));
              }
            });
          } catch (err) {
            reject(err);
          }
        } else {
          resolve(this.addBook(store, bookingDate, bookingHour, guestQuantity, observations, status));
        }
      });
    });
  }

  addBook(store: Store, bookingDate: any, bookingHour: string, guestQuantity: number, observations: string, status: string) {
    this.generalProvider.getServerTime().then(time => {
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
      return this.generalProvider.getServerIncremental().then(time => {
        return this.afs.collection<Bookings>('bookings').add({
          userId: this.userId,
          bookingDate: bookingDateHour,
          bookingHour: bookingHour,
          bookingNumber: this.randomise(10000, 99999),
          guestQuantity: Number(guestQuantity),
          bookingObservations: observations,
          bookingState: 'creada',
          updatedAt: time,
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
      });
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
    let query = collection.where('userId', '==', userId).where('bookingState', '==', 'creada');
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          book = doc.data();
          book.id = doc.id;
          books.push(book);
        });
        resolve(books);
      });
    });
  }

  update(booking: Bookings) {
    this.currentBooking = booking;
    return this.afs.doc<Bookings>('bookings/' + booking.id).update(booking);
  }

  calculateIntervals(store) {
    this.intervals = new Array<BookingIntervals>();
    if (store.open24Hours) {
      return this.generateIntervalArray("00:00", "23:59", 15);
    } else {
      var endTime = moment(store.closes, "HH:mm");
      var maxTime = endTime.subtract(store.openTableMargin, 'minutes');
      this.generateIntervalArray(store.open, maxTime.format("HH:mm"), 15);
      this.firstArrayLenght = this.intervals.length;
      if (store.secondShift) {
        endTime = moment(store.secondCloses, "HH:mm");
        maxTime = endTime.subtract(store.openTableMargin, 'minutes');
        this.generateIntervalArray(store.secondOpen, store.secondCloses, 15);
      }
    }
    return this.intervals;
  }
  generateIntervalArray(startTime: string, endTime: string, intervalLengthMinutes: number) {
    let startSt = startTime.split(":");
    let start = Number(startSt[0]);
    let endSt = endTime.split(":");
    let end = Number(endSt[0]);

    let dateStartTime = moment(startTime, "HH:mm");
    let dateEndTime = moment(endTime, "HH:mm");
    let currentTime = dateStartTime;

    if (end < start) {
      dateEndTime.add(1, 'day');
    }
    this.intervals.push({
      time: currentTime.format("HH:mm"),
    });
    while (dateEndTime.diff(currentTime, 'minutes', true) > intervalLengthMinutes) {
      let nextTime = currentTime.add(intervalLengthMinutes, "minutes");
      this.intervals.push({
        time: currentTime.format("HH:mm"),
      });
      currentTime = nextTime;
    }
    return this.intervals;
  }

  getIntervalsToUpdate(store, time, cal, updateOrCancel, full) {
    this.calculateIntervals(store);
    if (!store.stay || store.stay <= 0) {
      store.stay = 30;
    }
    let posStart = Math.ceil(this.evaluateIntervalCaseReturnPos(store, time));
    let amountOfIntervals;
    if (!full) {
      amountOfIntervals = (store.stay / 15);
    } else {
      amountOfIntervals = full;
      posStart = 0;
    }
    let posEnd = Math.ceil(posStart + amountOfIntervals);
    if (posEnd > cal.intervals.length) {
      posEnd = cal.intervals.length;
    }
    //If the intervals are split by a day, notify that the next day has to be updated too

    if ((this.firstArrayLenght && (posEnd < this.firstArrayLenght || posStart > this.firstArrayLenght)) || !this.firstArrayLenght) {
      for (let i = posStart; i < posEnd; i++) {
        if (updateOrCancel) {
          if (!cal.intervals[i] || cal.intervals[i].qty < 0) {
            return false;
          } else {
            cal.intervals[i].qty--;
          }
        } else {
          cal.intervals[i].qty++;
        }
      }
      return cal.intervals;
    } else {
      return false;
    }
  }

  getMissing() {
    return this.missing;
  }

  getTimeFitsSplit() {
    return this.timeFitsSplit;
  }

  getIfTimeFits(store, time, cal, cal2, full, updateOrCancel) {
    this.calculateIntervals(store);
    if (!store.stay || store.stay <= 0) {
      store.stay = 30;
    }
    this.timeFitsSplit = false;
    let amountOfIntervals;
    let posStart;
    if (!full) {
      posStart = Math.ceil(this.evaluateIntervalCaseReturnPos(store, time));
      amountOfIntervals = (store.stay / 15);
    } else {
      this.timeFitsSplit = true;
      posStart = 0;
      amountOfIntervals = full;
    }
    if (posStart != undefined && posStart >= 0) {
      let posEnd = Math.ceil(posStart + amountOfIntervals);
      let flag = true;
      if ((this.firstArrayLenght && (posEnd < this.firstArrayLenght || posStart > this.firstArrayLenght)) || !this.firstArrayLenght) {
        for (let i = posStart; i < posEnd; i++) {
          if (posStart > (cal.intervals.length - 1) || (cal2 && i == (cal.intervals.length - 1) && i < (cal.intervals.length))) {
            this.missing = posEnd - cal.intervals.length;
            return this.getIfTimeFits(store, "00:00", cal2, null, this.missing, updateOrCancel);
          } else if (updateOrCancel && (cal.intervals[i] == undefined || cal.intervals[i].qty <= 0)) {
            return false;
          }
        }
        return true;
      }
      return false;
    }
    return false;
  }

  getNextDayCalendar(cal: BookingsCalendar) {
    let month = cal.month;
    let day = cal.day;
    return this.generalProvider.getServerTime().then(time => {
      let today = moment(time, 'YYYY-MM-DD HH:mm');
      let currentYear = today.year();
      let currentMonth = today.month();
      if (month < currentMonth) currentYear++;
      let firstDayOfMonth = moment(currentYear + "-" + month + "-" + 1);
      let daysLength = firstDayOfMonth.daysInMonth();
      if (day == daysLength) {
        if (month == 12) {
          currentYear++;
          month = 1;
        } else {
          month++;
        }
      } else {
        day++;
      }
      return this.getBookingCalendarForDay(cal.storeId, day, month, cal.guestQty);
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

  evaluateIntervalCaseReturnPos(store, time) {
    let timeArray = time.split(":");
    let timehour = Number(timeArray[0]);
    let timeMinutes = Number(timeArray[1]);
    if (timeMinutes == 0 && timehour == 24) {
      timeMinutes = 45;
      timehour--;
    } else if (timeMinutes == 0 && timehour != 0) {
      timeMinutes = 45;
      timehour--;
    } else if (timeMinutes > 15) {
      timeMinutes -= 15;
    }
    if (store.open24Hours) {
      return this.returnArrayPos(0, 0, timehour, timeMinutes);
    } else {
      let ret = this.evaluateIfHourIsContainedInShift(store.open, store.closes, timehour, timeMinutes, false);
      if (ret >= 0) {
        return ret;
      }
      if (store.secondShift) {
        return this.evaluateIfHourIsContainedInShift(store.secondOpen, store.secondCloses, timehour, timeMinutes, true);
      }
    }
  }

  evaluateIfHourIsContainedInShift(open, close, timehour, timeMinutes, secondShift) {
    let startTimeArray;
    let endTimeArray;
    let startHour;
    let startMinute;
    let endHour;
    let endMinute;
    startTimeArray = open.split(":");
    endTimeArray = close.split(":");
    startHour = Number(startTimeArray[0]);
    startMinute = Number(startTimeArray[1]);
    endHour = Number(endTimeArray[0]);
    endMinute = Number(endTimeArray[1]);
    if (endHour < startHour) {
      endHour += 24;
    }
    let evaluate = timehour >= startHour && timehour <= endHour;
    if (evaluate && timehour == startHour) {
      evaluate = timeMinutes >= startMinute;
    }
    if (evaluate && timehour == endHour) {
      evaluate = timeMinutes < endMinute;
    }
    if (evaluate) {
      if (secondShift) {
        return this.firstArrayLenght - 1 + this.returnArrayPos(startHour, startMinute, timehour, timeMinutes);
      }
      return this.returnArrayPos(startHour, startMinute, timehour, timeMinutes);
    }
    return -1;
  }

  updateCalendarIntervals(calendar, intervals) {
    if (intervals) {
      return this.afs.doc<BookingsCalendar>('bookingsCalendar/' + calendar.id).update({
        intervals: intervals,
      })
    }
  }

  bookingTransactionSingle(store, time, calId, cal1, cal2, miss, updateOrCancel) {
    const documentReference = this.afs.doc<BookingsCalendar>('bookingsCalendar/' + calId);
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          const calendar = doc.data();
          let firstCal = true;
          if (miss) {
            firstCal = false;
          }
          if (firstCal && updateOrCancel && !this.getIfTimeFits(store, time, calendar, cal2, false, updateOrCancel)) {
            throw "reservado";
          } else if (updateOrCancel && !this.getIfTimeFits(store, time, cal1, calendar, false, updateOrCancel)) {
            throw "reservado";
          }
          let ints = this.getIntervalsToUpdate(store, time, calendar, updateOrCancel, miss);
          if (ints) {
            t.update(documentReference.ref, {
              intervals: ints
            });
          }
        });
    });
  }
}
