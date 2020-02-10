import { UserProvider } from './../user/user';
import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import { Store } from "../../models/store";
import { Events } from 'ionic-angular';
import firebase from 'firebase';
import { CommonCodeProvider } from '../commonCode/commonCode';
import { GeneralProvider } from '../API/general/general';
import { SettingsProvider } from '../../providers/settings/settings';
import moment from 'moment';
import { DaySchedule } from '../../models/daySchedule';


/*
 Generated class for the StoreProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class StoreProvider {
  items: any;
  storeInUse: any;

  storeCollection: Array<Store>;
  currentStore: Store;
  allStores: Array<Store>;
  testingEnvironment: boolean;

  constructor(public afs: AngularFirestore, private events: Events, public commonCodeProvider: CommonCodeProvider,
    public generalProvider: GeneralProvider, public settingsProvider: SettingsProvider) {

    this.items = [
      { title: 'Panta Rei' },
      { title: 'Bar Rodo' }
    ]
    this.events.subscribe("gotTestingQuestion", () => {
      this.testingEnvironment = this.settingsProvider.getTestingEnvironment();
      this.all().then(stor => {
        let res: any = stor;
        this.storeCollection = res;
        if (this.testingEnvironment) {
          this.allStores = res.filter(s => !s.isBlocked && !s.isEditing && s.inProduction && s.testingResto);
        } else {
          this.allStores = res.filter(s => !s.isBlocked && !s.isEditing && s.inProduction && !s.testingResto);
        }
        this.events.publish("loadedRestos");
        this.subscribeToLastUpdated().subscribe(snapshot => {
          let restoToAdd = snapshot[0];
          this.addUpdateStoreToMemory(restoToAdd);
          this.events.publish("restoLastUpdate", restoToAdd);
        });
      });
    });
  }

  setCurrentStore(store: Store) {
    console.log("setting current store", store);
    this.currentStore = store;
  }

  setStoresMemory(stores) {
    this.allStores = stores;
  }

  addUpdateStoreToMemory(storeUpdate) {
    this.allStores = this.allStores.filter((store) => {
      return store.id != storeUpdate.id;
    });
    if (!storeUpdate.isEditing && !storeUpdate.isBlocked && storeUpdate.inProduction) {
      if ((!this.testingEnvironment && !storeUpdate.testingResto) || (this.testingEnvironment && storeUpdate.testingResto)) {
        this.allStores.push(storeUpdate);
      }
    }
  }

  getStoresFromMemory() {
    return this.allStores;
  }

  getFreeTables(store: Store) {
    let tables = [];
    for (let i = 0; i < store.tables.length; i++) {
      if (!store.tables[i].isBusy) {
        tables.push(store.tables[i].numberId);
      }
    }
    return tables;
  }
  getFreeTablesComplete(store: Store) {
    let tables = [];
    for (let i = 0; i < store.tables.length; i++) {
      if (!store.tables[i].isBusy) {
        tables.push(store.tables[i]);
      }
    }
    return tables;
  }

  all() {
    let store;
    let stores = [];
    const db = firebase.firestore();
    const collection = db.collection('stores');
    return new Promise((resolve, reject) => {
      collection.get().then(snapshot => {
        snapshot.forEach(doc => {
          store = doc.data();
          store.id = doc.id;
          stores.push(store);
        });
        resolve(stores);
      });
    });
  }

  subscribeToLastUpdated() {
    return this.afs.collection<Store>('stores', ref => ref.orderBy("updatedAt", "desc").limit(1)).snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Store;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  setStoreAvailability(storeId: string, available: boolean) {
    return this.afs.doc('stores/' + storeId).update({ 'hasAvailability': available });
  }

  setStoreAvailabilityFromTable(store: Store) {
    let hasAvailability = false;
    for (let i = 0; i < store.tables.length; i++) {
      if (!store.tables[i].isBusy) {
        hasAvailability = true;
      }
    }
    return this.afs.doc('stores/' + store.id).update({ 'hasAvailability': hasAvailability });
  }

  getDisabledBookings(store: Store) {
    let disableBookings = false;
    return this.afs.doc('stores/' + store.id).update({ 'disableBookings': disableBookings })
  }

  filterItems(searchTerm) {
    return this.items.filter((item) => {
      return item.title.toLowerCase().indexOf(searchTerm.toLowerCase()) > -1;
    });
  }

  get(id: string) {
    return this.afs.doc<Store>('stores/' + id).valueChanges();
  }

  getStoreById(id) {
    let store;
    const db = firebase.firestore();
    const collection = db.doc('stores/' + id);

    return new Promise((resolve, reject) => {
      collection.get().then(doc => {
        store = doc.data();
        store.id = doc.id;
        resolve(store);
      });
    });
  }


  getStore(id: string) {
    this.afs.collection("stores")
      .doc(id)
      .ref
      .get().then((x) => this.storeInUse = x.data());
  }

  getStoreInUse() {
    return this.storeInUse;
  }

  async getStoreAsync(id: string) {
    let store = await this.afs.collection("stores")
      .doc(id).ref.get()
    return store;
  }

  updateTableNotification(store: Store, tableNum: number) {
    const documentReference = this.afs.doc<Store>('stores/' + store.id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          store.tables[tableNum - 1].notification = true;
          return this.generalProvider.getServerIncremental().then(time => {
            t.update(documentReference.ref, {
              updatedAt: time,
              tables: store.tables,
            });
          });
        });
    }).then(res => {

    },
      err => {
        throw err;
      });
  }

  findTableInStoreById(id: Number, store) {
    for (let table of store.tables) {
      if (table.numberId == id) {
        return table;
      }
    }
    return null;
  }

  update(store: Store) {
    return this.afs.doc('stores/' + store.id).update(store);
  }

  //NEW BOOKING MODULE 
  createBookingTransaction(date, guestQuantity, storeId) {
    const documentReference = this.afs.doc<Store>('stores/' + storeId);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          let dateOnly = date.format('YYYY-MM-DD');
          let tomorroDateOnly = moment(date).add(1, 'day').format('YYYY-MM-DD');
          let hourStart = date.format('HH:mm');
          let dayOFweek = date.day();
          dayOFweek = this.commonCodeProvider.getDayOfWeek(dayOFweek);
          let dateEnd = moment(date).add(store.stay, 'minutes');
          let hourEnd = dateEnd.format('HH:mm');
          let dayTomorrow = this.commonCodeProvider.getDayOfWeek(dayOFweek + 1);
          let interval = store.intervalsArray[dayOFweek]
          let intervalTom = store.intervalsArray[dayTomorrow];
          let res2;
          if (interval) {
            interval = interval.day
          } else {
            throw "booked";
          }
          if (intervalTom) {
            intervalTom = intervalTom.day;
          }
          if (hourEnd < hourStart) {
            if (intervalTom && interval[interval.length - 1].hour == "23:45" && intervalTom[0].hour == "00:00") {
              res2 = this.searchInIntervals(intervalTom, tomorroDateOnly, '00:00', hourEnd, store, guestQuantity,dayOFweek)
              hourEnd = '24:00';
            } else {
              throw "booked";
            }
          }
          if (interval) {
            let res = this.searchInIntervals(interval, dateOnly, hourStart, hourEnd, store, guestQuantity,dayOFweek);
            if (res) {
              store.intervalsArray[dayOFweek].day = JSON.parse(JSON.stringify(res));
              if (res2) {
                store.intervalsArray[dayTomorrow].day = JSON.parse(JSON.stringify(res2));
              }
              t.update(documentReference.ref, {
                intervalsArray: store.intervalsArray,
              });
            } else {
              throw "booked";
            }
          } else {
            throw "booked";
          }
        });
    });
  }

  cancelBookingTransaction(date, guestQuantity, storeId) {
    const documentReference = this.afs.doc<Store>('stores/' + storeId);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          let dateOnly = date.format('YYYY-MM-DD');
          let tomorroDateOnly = moment(date).add(1, 'day').format('YYYY-MM-DD');
          let hourStart = date.format('HH:mm');
          let dayOFweek = date.day();
          dayOFweek = this.commonCodeProvider.getDayOfWeek(dayOFweek);
          let dateEnd = moment(date).add(store.stay, 'minutes');
          let hourEnd = dateEnd.format('HH:mm');
          let dayTomorrow = this.commonCodeProvider.getDayOfWeek(dayOFweek + 1);
          let interval = store.intervalsArray[dayOFweek]
          let intervalTom = store.intervalsArray[dayTomorrow];
          let res2;
          if (interval) {
            interval = interval.day
          } else {
            return;
          }
          if (intervalTom) {
            intervalTom = intervalTom.day;
          }
          if (hourEnd < hourStart) {
            if (intervalTom && interval[interval.length - 1].hour == "23:45" && intervalTom[0].hour == "00:00") {
              res2 = this.getCancelIntervals(intervalTom, tomorroDateOnly, '00:00', hourEnd, store, guestQuantity)
              hourEnd = '24:00';
            }
          }
          if (interval) {
            let res = this.getCancelIntervals(interval, dateOnly, hourStart, hourEnd, store, guestQuantity)
            store.intervalsArray[dayOFweek].day = JSON.parse(JSON.stringify(res));
            if (res2) {
              store.intervalsArray[dayTomorrow].day = JSON.parse(JSON.stringify(res2));
            }
            t.update(documentReference.ref, {
              intervalsArray: store.intervalsArray,
            });
          }
        });
    })
  }

  searchInIntervals(intervalsArray, dateToCheck, hourStart, hourEnd, store, qty, pos) {
      let startInterval;
      //makes sure the algorithm found the time

      startInterval = false;
      let length = intervalsArray.length;
      let qtyTwo = 0;
      let qtyFour = 0;
      let storeTableOfTwo;
      let storeTableOfFour;
      for (let i = 0; i < length; i++) {
        if ((intervalsArray[i].hour >= hourStart && intervalsArray[i].hour < hourEnd && hourEnd > hourStart) || (intervalsArray[i].hour >= hourStart && hourEnd < hourStart)) {
          startInterval = true;
          if (qty > 2) {
            if (qty == 3) {
              qtyFour = 1;
            } else {
              qtyFour = qty / 4;
              qtyTwo = qty % 4;
            }
          } else {
            qtyTwo = 1;
          }
          if (store.daysSchedule[pos].tableOfTwoQty) {
            storeTableOfTwo = Number(store.daysSchedule[pos].tableOfTwoQty);
          } else {
            storeTableOfTwo = Number(store.tableOfTwoQty);
          }
          if (store.daysSchedule[pos].tableOfFourQty) {
            storeTableOfFour = Number(store.daysSchedule[pos].tableOfFourQty);
          } else {
            storeTableOfFour = Number(store.tableOfFourQty);
          }
          if (intervalsArray[i].dateBooks && intervalsArray[i].dateBooks.length > 0) {
            if (!this.checkDatesOfDateBooks(storeTableOfTwo, storeTableOfFour, intervalsArray[i].dateBooks, dateToCheck, qtyTwo, qtyFour)) {
              return false;
            }
          } else {
            intervalsArray[i].dateBooks = [];
            if(storeTableOfTwo - qtyTwo>=0 && storeTableOfFour - qtyFour>=0){
              intervalsArray[i].dateBooks.push({ date: dateToCheck, qtyTwo: storeTableOfTwo - qtyTwo, qtyFour: storeTableOfFour - qtyFour })
            }else{
              return false;
            }
          }
          //if the for loop continues but already checked all my hours and found them, return array
        } else if (startInterval && intervalsArray[i].hour >= hourEnd && hourEnd > hourStart) {
          return intervalsArray;
        }
      }
      //if the algorithm found the time once and the loop ended without toruble, it returns the arrray
      if (startInterval) {
        return intervalsArray;
      } else {
        return false;
      }
  }

  getCancelIntervals(intervalsArray, dateToCheck, hourStart, hourEnd, store, qty) {
    let qtyTwo;
    let qtyFour;
    qtyTwo = 0;
    qtyFour = 0;
    if (qty > 2) {
      if (qty == 3) {
        qtyFour = 1;
      } else {
        qtyFour = qty / 4;
        qtyTwo = qty % 4;
      }
    } else {
      qtyTwo = 1;
    }
    for (let int of intervalsArray) {
      if (int.hour >= hourStart && int.hour < hourEnd) {
        if (int.dateBooks && int.dateBooks.length > 0) {
          this.addToDateBooks(int.dateBooks, dateToCheck, store, qtyTwo, qtyFour);
        } else {
          int.dateBooks = [];
        }
      } else if (int.hour >= hourEnd) {
        return intervalsArray;
      }
    }
    return intervalsArray;
  }

  getAvailableIntervals(intervalsArray, dateToCheck, hourStart, hourEnd, store, qty) {
    for (let int of intervalsArray) {
      if (int.hour >= hourStart && int.hour < hourEnd) {
        if (int.dateBooks && int.dateBooks.length > 0) {
          if (!this.checkIfItFits(int.dateBooks, dateToCheck, qty, store)) {
            return false;
          }
        }
      } else if (int.hour >= hourEnd) {
        return true;
      }
    }
    return true;
  }

  checkIfItFits(date, dateToCheck, qty, store) {
    let storeTableOfTwo;
    let storeTableOfFour;
     let dayPos = moment(dateToCheck).day() - 1;
    let qtyTwo = 0;
    let qtyFour = 0;
    if (qty > 2) {
      if (qty == 3) {
        qtyFour = 1;
      } else {
        qtyFour = qty / 4;
        qtyTwo = qty % 4;
      }
    } else {
      qtyTwo = 1;
    }
    for (let i = 0; i < date.length; i++) {
      if (date[i].date == dateToCheck) {
        if (store.daysSchedule[dayPos].tableOfTwoQty) {
          storeTableOfTwo = Number(store.daysSchedule[dayPos].tableOfTwoQty);
        } else {
          storeTableOfTwo = Number(store.tableOfTwoQty);
        }
        if (store.daysSchedule[dayPos].tableOfFourQty) {
          storeTableOfFour = Number(store.daysSchedule[dayPos].tableOfFourQty);
        } else {
          storeTableOfFour = Number(store.tableOfFourQty);
        }
        return storeTableOfTwo - qtyTwo >= 0 && storeTableOfFour - qtyFour >= 0;
      } else if (date[i].date > dateToCheck) {
        return true;
      }
    }
    return true;
  }


  addToDateBooks(date, dateToCheck, store, qtyTwo, qtyFour) {
    let i = (moment(dateToCheck).day() - 1);
    for (let i = 0; i < date.length; i++) {
      if (date[i].date == dateToCheck) {
        date[i].qtyTwo = date[i].qtyTwo + qtyTwo;
        date[i].qtyFour = date[i].qtyFour + qtyFour;
        return true;
      } else if (date[i].date > dateToCheck) {
        date.splice(i, 0, { date: dateToCheck, qtyTwo: Number(store.daysSchedule[i].tableOfTwoQty) - qtyTwo, qtyFour: Number(store.daysSchedule[i].tableOfFourQty) - qtyFour })
        return true;
      }
    }
    date.push({ date: dateToCheck, qtyTwo: Number(store.daysSchedule[i].tableOfTwoQty) - qtyTwo, qtyFour: Number(store.daysSchedule[i].tableOfFourQty) - qtyFour })
    return true;
  }

  checkDatesOfDateBooks(storeTableOfTwo, storeTableOfFour, date, dateToCheck, qtyTwo, qtyFour) {
    let i = (moment(dateToCheck).day() - 1);
    for (let i = 0; i < date.length; i++) {
      if (date[i].date == dateToCheck) {
        date[i].qtyTwo = storeTableOfTwo - qtyTwo;
        date[i].qtyFour = storeTableOfFour - qtyFour;
        return date[i].qtyTwo > 0 && date[i].qtyFour > 0;
      } else if (date[i].date > dateToCheck) {
        date.splice(i, 0, { date: dateToCheck, qtyTwo: Number(storeTableOfTwo) - qtyTwo, qtyFour: Number(storeTableOfFour) - qtyFour })
        return true;
      }
    }
    date.push({ date: dateToCheck, qtyTwo: Number(storeTableOfTwo) - qtyTwo, qtyFour: Number(storeTableOfFour) - qtyFour })
    return true;
  }

  getCurrentShift(day: DaySchedule) {
    let now = moment(moment(), 'YYYY-MM-DD');
    let nowFormat = now.format('YYYY-MM-DD');
    let nowFormatWithHour = now.format('YYYY-MM-DD HH:mm');
    let storeOpen;
    let storeCloses;
    let openFormatted;
    let closesFormatted;
    let zeroHourFormatted;
    if (day.open24Hours) {
      storeOpen = moment(nowFormat + " 00:00", 'YYYY-MM-DD HH:mm').add(-2, 'hours');
      openFormatted = storeOpen.format('YYYY-MM-DD HH:mm');
      storeCloses = now.add(1, 'day');
      closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm');
      return { open: openFormatted, closes: closesFormatted }
    } else if (day.secondShift) {
      storeOpen = moment(nowFormat + " " + day.secondOpen, 'YYYY-MM-DD HH:mm').add(-2, 'hours');
      storeCloses = moment(nowFormat + " " + day.secondCloses, 'YYYY-MM-DD HH:mm');
      if (day.firstCloses < day.firstOpen) {
        storeCloses.add(1, 'day');
      }
      openFormatted = storeOpen.format('YYYY-MM-DD HH:mm');
      closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm');
      if (nowFormatWithHour > openFormatted && nowFormatWithHour < closesFormatted) {
        return { open: openFormatted, closes: closesFormatted }
      }
    }
    storeOpen = moment(nowFormat + " " + day.firstOpen, 'YYYY-MM-DD HH:mm').add(-2, 'hours');
    storeCloses = moment(nowFormat + " " + day.firstCloses, 'YYYY-MM-DD HH:mm');
    zeroHourFormatted = moment(nowFormat + " " + '00:00', 'YYYY-MM-DD HH:mm').format('YYYY-MM-DD HH:mm');
    if (day.firstCloses < day.firstOpen) {
      storeCloses.add(1, 'day');
    }
    openFormatted = storeOpen.format('YYYY-MM-DD HH:mm');
    closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm');
    if (nowFormatWithHour > openFormatted && nowFormatWithHour < closesFormatted) {
      return { open: openFormatted, closes: closesFormatted }
    } else if (nowFormatWithHour > zeroHourFormatted && nowFormatWithHour < closesFormatted) {
      return { open: zeroHourFormatted, closes: closesFormatted }
    }
    return { open: now.format('YYYY-MM-DD HH:mm'), closes: now.add(1, 'day').format('YYYY-MM-DD HH:mm') }
  }

  checkClosedDaysAndGeneratArray(store) {
    let closedDaysArray = new Array<Number>();
    if (store.daysSchedule && store.daysSchedule != "") {
      for (let i = 0; i < store.daysSchedule.length; i++) {
        this.evaluateAndPush(store.daysSchedule[i], closedDaysArray, i);
      }
    }
    return closedDaysArray;
  }

  evaluateAndPush(day, closedDaysArray, num) {
    if (!day.open || day.disableBookings) {
      num++;
      if (num == 7) num = 0;
      closedDaysArray.push(num);
    }
  }
  getDaysArrayPos(day) {
    let i;
    switch (day) {
      case "Lunes": {
        i = 0;
        break;
      }
      case "Martes": {
        i = 1;
        break;
      }
      case "Miercoles": {
        i = 2;
        break;
      }
      case "Jueves": {
        i = 3;
        break;
      }
      case "Viernes": {
        i = 4;
        break;
      }
      case "Sabado": {
        i = 5;
        break;
      }
      case "Domingo": {
        i = 6;
        break;
      }
    }
    return i;
  }
  checkIfIntrvalsContinueToNextDayAndConcatArray(intervalsToday, intervalsTomorrow) {
    let todayLength = intervalsToday.length;
    let lastToday = intervalsToday[todayLength - 1].hour;
    if(intervalsTomorrow && intervalsTomorrow.length>0){
      let firstTomorrow = intervalsTomorrow[0].hour;
      if (lastToday >= '23:45' && firstTomorrow == "OO:00") {
        return this.commonCodeProvider.concatArray(intervalsToday, intervalsTomorrow);
      }
    }
    return intervalsToday;
  }

}


