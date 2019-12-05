import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import { Store } from "../../models/store";
import { Events } from 'ionic-angular';
import firebase from 'firebase';
import { Table } from '../../models/table';
import { CommonCodeProvider } from '../commonCode/commonCode';
import { GeneralProvider } from '../API/general/general';
import { SettingsProvider } from '../../providers/settings/settings';
import moment from 'moment';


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

  constructor(public afs: AngularFirestore, private events: Events,
    public commonCodeProvider: CommonCodeProvider, public generalProvider: GeneralProvider, public settingsProvider: SettingsProvider) {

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
          let hourStart = date.format('HH:mm');
          let dateEnd = date.add(store.stay, 'minutes');
          let hourEnd = dateEnd.format('HH:mm');
          let res = this.searchInIntervals(dateOnly, hourStart, hourEnd, store, guestQuantity);
          if (res) {
            t.update(documentReference.ref, {
              intervalsArray: res,
            });
          } else {
            throw "booked";
          }
        });
    })
  }
  cancelBookingTransaction(date, guestQuantity, storeId) {
    const documentReference = this.afs.doc<Store>('stores/' + storeId);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          let dateOnly = date.format('YYYY-MM-DD');
          let hourStart = date.format('HH:mm');
          let dateEnd = date.add(store.stay, 'minutes');
          let hourEnd = dateEnd.format('HH:mm');
          let res = this.getCancelIntervals(dateOnly, hourStart, hourEnd, store, guestQuantity);
          t.update(documentReference.ref, {
            intervalsArray: res,
          });
        });
    })
  }

  searchInIntervals(dateToCheck, hourStart, hourEnd, store, qty) {
    if (Number(store.bookingQty) - qty >= 0) {
      let startInterval;
      startInterval = false;
      let length = store.intervalsArray.length;
      for (let i = 0; i< length; i++) {
        if (( store.intervalsArray[i].hour >= hourStart && store.intervalsArray[i].hour < hourEnd  && hourEnd>hourStart) || (store.intervalsArray[i].hour >= hourStart && hourEnd<hourStart) ) {
          startInterval = true;
          if ( store.intervalsArray[i].dateBooks && store.intervalsArray[i].dateBooks.length > 0) {
            if (!this.checkDatesOfDateBooks( store.intervalsArray[i].dateBooks, dateToCheck, store, qty)) {
              return false;
            }
          } else {
            store.intervalsArray[i].dateBooks = [];
            store.intervalsArray[i].dateBooks.push({ date: dateToCheck, qty: Number(store.bookingQty) - qty })
          }
        } else if (store.intervalsArray[i].hour >= hourEnd && hourEnd > hourStart) {
          return store.intervalsArray;
        }
        if(hourEnd<hourStart && i==length-1 && store.intervalsArray[i].hour=='23:45' && store.intervalsArray[0].hour=="00:00"){
          i = 0;
          hourStart = '00:00'
          dateToCheck = moment(dateToCheck, 'YYYY-MM-DD').add(1,'day').format('YYYY-MM-DD');
        }else if((store.intervalsArray[i].hour < hourEnd && startInterval) && (!store.intervalsArray[i+1] || moment(store.intervalsArray[i].hour, 'HH:mm').add(15, 'minutes').format('HH:mm')!=store.intervalsArray[i+1].hour)){
          return false;
        }
      }
      return store.intervalsArray;
    } else {
      return false;
    }
  }

  getCancelIntervals(dateToCheck, hourStart, hourEnd, store, qty) {
    for (let int of store.intervalsArray) {
      if (int.hour >= hourStart && int.hour < hourEnd) {
        if (int.dateBooks && int.dateBooks.length > 0) {
          this.addToDateBooks(int.dateBooks, dateToCheck, store, qty);
        } else {
          int.dateBooks = [];
        }
      } else if (int.hour >= hourEnd) {
        return store.intervalsArray;
      }
    }
    return store.intervalsArray;
  }

  getAvailableIntervals(dateToCheck, hourStart, hourEnd, store, qty) {
    if (Number(store.bookingQty) - qty >= 0) {
      for (let int of store.intervalsArray) {
        if (int.hour >= hourStart && int.hour < hourEnd) {
          if (int.dateBooks && int.dateBooks.length > 0) {
            if (!this.checkIfItFits(int.dateBooks, dateToCheck, qty)) {
              return false;
            }
          }
        } else if (int.hour >= hourEnd) {
          return true;
        }
      }
      return true;
    } else {
      return false;
    }
  }

  checkIfItFits(date, dateToCheck, qty) {
    for (let i = 0; i < date.length; i++) {
      if (date[i].date == dateToCheck) {
        return date[i].qty - qty >= 0;
      } else if (date[i].date > dateToCheck) {
        return true;
      }
    }
    return true;
  }


  addToDateBooks(date, dateToCheck, store, qty) {
    for (let i = 0; i < date.length; i++) {
      if (date[i].date == dateToCheck) {
        date[i].qty = date[i].qty + qty;
        return true;
      } else if (date[i].date > dateToCheck) {
        date.splice(i, 0, { date: dateToCheck, qty: store.bookingQty })
        return true;
      }
    }
    date.push({ date: dateToCheck, qty: Number(store.bookingQty) })
    return true;
  }

  checkDatesOfDateBooks(date, dateToCheck, store, qty) {
    for (let i = 0; i < date.length; i++) {
      if (date[i].date == dateToCheck) {
        date[i].qty = date[i].qty - qty;
        return date[i].qty > 0;
      } else if (date[i].date > dateToCheck) {
        date.splice(i, 0, { date: dateToCheck, qty: store.bookingQty - qty })
        return true;
      }
    }
    date.push({ date: dateToCheck, qty: Number(store.bookingQty) - qty })
    return true;
  }

  getCurrentShift(store: Store){
    let now = moment(moment(), 'YYYY-MM-DD');
    let nowFormat = now.format('YYYY-MM-DD');
    let nowFormatWithHour = now.format('YYYY-MM-DD HH:mm');
    let storeOpen;
    let storeCloses;
    let openFormatted; 
    let closesFormatted;
    let zeroHourFormatted;
    if(store.open24Hours){
      storeOpen = moment(nowFormat+" 00:00", 'YYYY-MM-DD HH:mm').add(-2,'hours');
      openFormatted = storeOpen.format('YYYY-MM-DD HH:mm'); 
      storeCloses = now.add(1, 'day');
      closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm'); 
      return {open: openFormatted, closes:closesFormatted}
    }else if(store.secondShift){
      storeOpen = moment(nowFormat+" "+store.secondOpen, 'YYYY-MM-DD HH:mm').add(-2,'hours');
      storeCloses = moment(nowFormat+" "+store.secondCloses, 'YYYY-MM-DD HH:mm');
      if(store.closes < store.open){
        storeCloses.add(1, 'day');
      }
      openFormatted = storeOpen.format('YYYY-MM-DD HH:mm'); 
      closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm'); 
      if(nowFormatWithHour>openFormatted && nowFormatWithHour<closesFormatted){
        return {open: openFormatted, closes:closesFormatted}
      }
    }
    storeOpen = moment(nowFormat+" "+store.open, 'YYYY-MM-DD HH:mm').add(-2,'hours');
    storeCloses = moment(nowFormat+" "+store.closes, 'YYYY-MM-DD HH:mm');
    zeroHourFormatted = moment(nowFormat+" "+'00:00', 'YYYY-MM-DD HH:mm').format('YYYY-MM-DD HH:mm'); 
    if(store.closes < store.open){
      storeCloses.add(1, 'day');
    }
    openFormatted = storeOpen.format('YYYY-MM-DD HH:mm'); 
    closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm'); 
    if(nowFormatWithHour>openFormatted &&nowFormatWithHour<closesFormatted){
      return {open: openFormatted, closes:closesFormatted}
    }else if(nowFormatWithHour>zeroHourFormatted &&nowFormatWithHour<closesFormatted){
      return{open: zeroHourFormatted, closes:closesFormatted}
    }
    return {open: now.format('YYYY-MM-DD HH:mm'), closes: now.add(1, 'day').format('YYYY-MM-DD HH:mm')}
  }

  checkClosedDaysAndGeneratArray(store) {
    let closedDaysArray = new Array<Number>();
    if (store.closedDay && store.closedDay != "") {
      for (let day of store.closedDay) {
        switch (day) {
          case "Lunes": {
           closedDaysArray.push(1);
            break;
          }
          case "Martes": {
            closedDaysArray.push(2);
            break;
          }
          case "Miercoles": {
           closedDaysArray.push(3);
            break;
          }
          case "Jueves": {
           closedDaysArray.push(4);
            break;
          }
          case "Viernes": {
           closedDaysArray.push(5);
            break;
          }
          case "Sabado": {
            closedDaysArray.push(6);
            break;
          }
          case "Domingo": {
            closedDaysArray.push(0);
            break;
          }
        }
      }
    }
    return closedDaysArray;
  }
}


