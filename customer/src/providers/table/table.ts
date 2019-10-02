import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { TableOpening } from "../../models/tableOpening";
import { Table } from "../../models/table";
import { Store } from '../../models/store';
import { StoreProvider } from "../store/store";
import { Observable } from "rxjs/Observable";
import { Events } from 'ionic-angular';
import moment from 'moment';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { OrderProvider } from '../order/order';
import { ActivityLog } from '../../models/activityLog';
import { CommonCodeProvider } from '../commonCode/commonCode';
import { User } from '../../models/user';
import * as firebase from 'firebase/app';

@Injectable()
export class TableProvider {
  private userId: string;
  private userName: string;
  private authUser: firebase.User;
  private tableOpeningCollection: AngularFirestoreCollection<TableOpening>;
  private tableFamilyCollection: AngularFirestoreCollection<TableOpeningFamily>;
  private tableCollection: AngularFirestoreCollection<Table>;
  tables: Observable<Table>;
  tablesOpening: Observable<TableOpening>;
  currentTableOpening: TableOpening;
  currentTableFamily: TableOpeningFamily;
  id?: string;



  constructor(public afs: AngularFirestore, public storeProvider: StoreProvider,
    public events: Events, public orderProvider: OrderProvider,
    public commonCodeProvider: CommonCodeProvider) {

  }

  // find orders by userId, sort by created time
  init(authData) {
    this.authUser = authData;
    this.userId = authData.uid;
    this.userName = authData.displayName;
    this.tableOpeningCollection = this.afs.collection<TableOpening>('tableOpenings',
      ref => ref.where('userId', '==', this.userId));
  }

  getCurrentFamilyOpenedId() {
    return this.id;
  }

  getCurrent() {
    return this.afs.doc<User>('customers/' + this.authUser.uid).valueChanges();
  }


  updateCurrentFamily(id) {
    return this.afs.doc<User>('customers/' + this.authUser.uid).update({
      currentFamilyOpened: id,
    });
  }

  all() {
    return this.tableCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Table;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  destroy() {
    this.userId = "";
    this.tableOpeningCollection = null;
  }


  allTheOpenings() {
    return this.tableOpeningCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as TableOpening;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }


  askForWaiter(tableOpeningFamily: TableOpeningFamily) {
    tableOpeningFamily.waiterNeeded = true;
    let mom = moment();
    tableOpeningFamily.activityLog.push({
      date: Date.now(),
      message: mom.format('HH:mm') + ' se solicito mozo',
      type: "waiter"
    });
    let data = JSON.parse(JSON.stringify(tableOpeningFamily));
    return this.afs.doc('tableOpeningFamily/' + tableOpeningFamily.id).update(data);
  }


  async closeTableOpening(tableOpening: TableOpening, store: Store) {
    let now = moment();
    let closedAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
    tableOpening.closed = true;
    tableOpening.closedAt = closedAt;
    await this.updateTableFamilyWithTableOpening(tableOpening, store, 0, null);
    let data = JSON.parse(JSON.stringify(tableOpening));
    this.setCurrentTableOpeningFamily(null);
    this.setCurrentTableOpening(null);
    return this.afs.doc('tableOpenings/' + tableOpening.id).update(data);
  }

  getCurrentTableOpening() {
    return this.currentTableOpening;
  }

  getCurrentTableOpeningById(id) {
    return this.afs.doc<TableOpening>('tableOpenings/' + id).valueChanges();
  }
  getCurrentTableOpeningFireBase(tableOpening) {
    return this.afs.doc<TableOpening>('tableOpenings/' + tableOpening.id).valueChanges();
  }

  getCurrentTableOpeningFamily() {
    return this.currentTableFamily;
  }

  getTfId() {
    return this.id;
  }

  getFields(input, field1, field2) {
    var output = [];
    for (var i = 0; i < input.length; ++i)
      output.push(input[i][field1]);
    output.push(input[i][field2]);
    return output;
  }

  getTableByCode(numberId: number, storeId: string, tableOpeningFamily: TableOpeningFamily) {
    this.setCurrentTableOpeningFamily(tableOpeningFamily);
    let subs=this.storeProvider.get(storeId).subscribe(store => {
      subs.unsubscribe();
      this.storeProvider.setCurrentStore(store);
      this.events.publish('foundTableToOpenQR', this.storeProvider.findTableInStoreById(numberId));
    });
  }

  getTableByQRCode(code: string) {
    let codeDecoded = atob(code);
    let codeDecodedArray = codeDecoded.split("_");
    let storeId = "";
    if (codeDecodedArray[2]=="true") {
      this.id = codeDecodedArray[0];
      this.getTableFamilyFromId(codeDecodedArray[0]).take(1).subscribe(res => {
        this.getTableByCode(Number(codeDecodedArray[1]), res.storeId, res);
      });
    } else {
      this.getTableByCode(Number(codeDecodedArray[1]), codeDecodedArray[0], null);
    }
  }

  getTableByShortCode(code: string) {
    let foundMyTable = false;
    this.returnAllOpenedTableFamily().then(tFamily => {
      let tablesFamily:any = tFamily;
      let length = tablesFamily.length;
      if (tablesFamily && tablesFamily != null) {
        for (let i = 0; i < length; i++) {
          if (tablesFamily[i].shortCode == code) {
            foundMyTable = true;
            this.id = tablesFamily[i].id;
            this.getTableByCode(tablesFamily[i].tableNumberId, tablesFamily[i].storeId, tablesFamily[i]);
          }
          if (i == length - 1 && !foundMyTable) {
            this.events.publish('foundTableToOpenQR', null);
          }
        }
      } else {
        this.events.publish('foundTableToOpenQR', null);
      }

    });
  }

  getTableFamily(storeId: string, tableId: Number) {
    return this.afs.collection<TableOpeningFamily>('tableOpeningFamily', ref => ref.where('storeId', '==', storeId)
      .where('tableNumberId', '==', tableId).where('closed', '==', false)).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as TableOpeningFamily;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  getTableFamilyFromId(id: string) {
    return this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + id).valueChanges();
  }

  getUserId() {
    return this.userId;
  }
  istHost() {
    return this.currentTableFamily.hostUserId == this.userId;
  }
  //create new booking
  registerTableOpening(store: Store, tableOpening: TableOpening) {
    tableOpening.totalToPay = 0;
    let data = JSON.parse(JSON.stringify(tableOpening));

    return this.afs.collection<TableOpening>('tableOpenings').add(data)
      .then(docRef => {
        tableOpening.id = docRef.id;
        this.currentTableOpening = tableOpening;
        data = JSON.parse(JSON.stringify(tableOpening));
        this.afs.doc('tableOpenings/' + docRef.id).update(data);
      });
  }

  registerTableOpeningFamily(store: Store, tableOpening: TableOpening, tableOpeningFamily: TableOpeningFamily) {
    tableOpening.totalToPay = 0;
    let data;
    this.storeProvider.currentStore = store;

    let table = this.storeProvider.findTableInStoreById(tableOpening.tableNumber);
    if (table) {
      if (tableOpeningFamily != null) {
        tableOpeningFamily.waiterNeeded = false;
        tableOpeningFamily.tableOpenings[tableOpeningFamily.tableOpenings.length] =
          { tableOpeningId: this.currentTableOpening.id, closed: false, userId: tableOpening.userId, userName: tableOpening.userName, totalToPay: 0 };
        let alreadyInList = false;
        for (let to of tableOpeningFamily.tableOpenings) {
          if (to.userId == tableOpening.userId) { alreadyInList = true; }
        }
        if (!alreadyInList && tableOpeningFamily.guestQuantity < tableOpeningFamily.tableOpenings.length) {
          tableOpeningFamily.guestQuantity = tableOpeningFamily.tableOpenings.length;
        }
        tableOpeningFamily.newUser = true;
        tableOpeningFamily.activeGuestQuantity++;
        let mom = moment();
        let name = tableOpening.userName ? this.commonCodeProvider.capitalize(tableOpening.userName) : ' un nuevo usuario'
        tableOpeningFamily.activityLog.push({
          date: Date.now(),
          message: mom.format('HH:mm') + ' ' + name + ' se ha unido a la mesa',
          type: "newUser"
        });
        tableOpeningFamily.updatedAt = Date.now();
        this.setId(tableOpeningFamily.id);
        this.setCurrentTableOpeningFamily(tableOpeningFamily);
        this.updateTableOpeningFamily(tableOpeningFamily);
      } else {
        let tableOpenings = [{ tableOpeningId: this.currentTableOpening.id, closed: false, userId: tableOpening.userId, totalToPay: 0, userName: tableOpening.userName }];
        data = JSON.parse(JSON.stringify(tableOpenings));
        return new Promise((resolve, reject) => {
          this.afs.collection<TableOpeningFamily>('tableOpeningFamily').add({
            storeId: store.id,
            closed: false,
            openedAt: tableOpening.openedAt,
            hostUserId: tableOpening.userId,
            createdAt: Date.now(),
            updatedAt: Date.now(),
            tableNumberId: tableOpening.tableNumber,
            totalToPay: 0,
            tableOpenings: data,
            guestQuantity: tableOpening.guestQuantity,
            tableCapacity:tableOpening.tableCapacity,
            activeGuestQuantity: tableOpening.guestQuantity,
            activityLog: new Array<ActivityLog>(),
          });
          resolve();
        });
      }
    }
  }

  returnTableFamByHost(userId) {
    this.tableFamilyCollection = this.afs.collection<TableOpeningFamily>('tableOpeningFamily',
      ref => ref.where('closed', '==', false).where('hostUserId', '==', userId).orderBy('createdAt', 'desc'));
    return this.tableFamilyCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as TableOpeningFamily;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }


  private returnAllOpenedTableFamily() {
    let tf;
    let tfs = [];
    const db = firebase.firestore();
    const collection = db.collection('tableOpeningFamily');
    let query = collection.where('closed', '==', false);
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          tf = doc.data();
          tf.id = doc.id;
          tfs.push(tf);
        });
        resolve(tfs);
      });
    });
  }

  setCurrentTableOpening(tableOpening: TableOpening) {
    this.currentTableOpening = tableOpening;
    return true;
  }
  setCurrentTableOpeningFamily(tableOpeningFamily: TableOpeningFamily) {
    this.currentTableFamily = tableOpeningFamily;
  }

  setTableFree(store: Store, tableNumber: number) {
    store.tables[tableNumber - 1].isBusy = false;
    store.tables[tableNumber - 1].hasMovement = false;
    store.tables[tableNumber - 1].hasWaiter = false;
    return this.afs.doc('stores/' + store.id).update(store).
      then((x) => this.storeProvider.setStoreAvailabilityFromTable(store));
  }


  //TODO: ESTO HAY QUE CORREGIRLO URGENTE. HAY QUE NOTIFICAR A LA APP ADMIN Y MANDARLE EL NUMERO DE MESA A ABRIR!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
  setTableinUse(store: Store, tableNumber: number) {
    store.tables[tableNumber - 1].isBusy = true;
    this.afs.doc('stores/' + store.id).update(store).
      then((x) => this.storeProvider.setStoreAvailabilityFromTable(store));
  }

  setTableOpeningTotalToPay(tableOpening: TableOpening, totalToPay: number) {
    tableOpening.totalToPay = totalToPay;
    let data = JSON.parse(JSON.stringify(tableOpening));
    return this.afs.doc('tableOpenings/' + tableOpening.id).update(data);
  }

  setTableOpeningAddTotalToPay(tableOpening: TableOpening, totalToPay: number, itemMessage: string, guestComment: string) {
    tableOpening.totalToPay += totalToPay;
    tableOpening.bookingObservations = guestComment;
    this.updateTableFamilyWithTableOpening(tableOpening, null, totalToPay, itemMessage);
    let data = JSON.parse(JSON.stringify(tableOpening));
    return this.afs.doc('tableOpenings/' + tableOpening.id).update(data);
  }

  setId(id) {
    this.id = id;
  }

  updateTableFamilyWithTableOpening(tableOpening: TableOpening, store: Store, totalToPay: number, itemMessage: string) {
    this.getTableFamily(tableOpening.storeId, tableOpening.tableNumber).take(1).subscribe(res => {
      if (res != undefined || res != null) {
        let tableFamiliArray = res;
        let closed = true;
        let changeHost = false;
        let mom = moment();
        let name;
        tableFamiliArray[0].totalToPay = 0;
        if (tableFamiliArray.length == 1) {
          if (tableFamiliArray[0].hostUserId == tableOpening.userId && tableFamiliArray[0].tableOpenings.length > 1
            && tableOpening.closed) {
            changeHost = true;
          }
          name = tableOpening.userName ? this.commonCodeProvider.capitalize(tableOpening.userName) : ' un usuario';
          if (tableOpening.closed) {
            this.id = "";
            this.updateCurrentFamily("");
            this.setCurrentTableOpeningFamily(null);
            tableFamiliArray[0].activeGuestQuantity--;
            if (!tableFamiliArray[0].activityLog) {
              tableFamiliArray[0].activityLog = new Array<ActivityLog>();
            }
            tableFamiliArray[0].activityLog.push({
              date: Date.now(),
              message: mom.format('HH:mm') + ' ' + name + ' ha cerrado su mesa',
              type: "paidLeft"
            });
          } else if (itemMessage) {
            tableFamiliArray[0].activityLog.push({
              date: Date.now(),
              message: mom.format('HH:mm') + ' ' + name + ' ha ordenado un/a ' + itemMessage,
              type: "newOrder"
            });
          }
          for (let to of tableFamiliArray[0].tableOpenings) {

            if (to.tableOpeningId == tableOpening.id) {
              if (tableOpening.closed && !to.closed) {
                to.closed = true;
                tableFamiliArray[0].newUser = false;
              }
              to.totalToPay += totalToPay;
            }
            if (changeHost) {
              if (!to.closed) {
                tableFamiliArray[0].hostUserId = to.userId;
                changeHost = false;
              }
            }
            closed = closed && to.closed;
            tableFamiliArray[0].totalToPay += to.totalToPay;
          }
          if (closed) {
            let now = moment();
            let closedAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
            tableFamiliArray[0].closedAt = closedAt;
            tableFamiliArray[0].closed = closed;
            this.setTableFree(store, tableFamiliArray[0].tableNumberId);
          } else if(!tableOpening.closed) {
            this.setCurrentTableOpeningFamily(tableFamiliArray[0]);
          }
          tableFamiliArray[0].updatedAt = Date.now();
          let data = JSON.parse(JSON.stringify(tableFamiliArray[0]));
          return this.afs.doc('tableOpeningFamily/' + tableFamiliArray[0].id).update(data);
        }
      }
    });
  }

  updateTableOpeningFamily(tableOpeningFamily: TableOpeningFamily) {
    let data = JSON.parse(JSON.stringify(tableOpeningFamily));
    return this.afs.doc('tableOpeningFamily/' + tableOpeningFamily.id).update(data);
  }
  updateTableOpeningFamilyNoNewUser() {
    return this.afs.doc('tableOpeningFamily/' + this.id).update({
      newUser: false
    });
  }

  addCodeToFamily(code, qr) {
    return this.afs.doc('tableOpeningFamily/' + this.id).update({
      shortCode: code,
      qrCode: qr,
    });
  }


  getThisUsersTableOpeningInFamily() {
    for (let tableOpening of this.currentTableFamily.tableOpenings) {
      if (tableOpening.userId == this.userId && !tableOpening.closed) {
        this.getCurrentTableOpeningById(tableOpening.tableOpeningId).take(1).subscribe(tOpening => {
          tOpening.orders = [];
          this.orderProvider.getOrdersForTable(tOpening).then(to => {
            tOpening = to;
            this.currentTableOpening = tOpening;
            this.events.publish("FoundCurrentTableOpening", this.currentTableOpening);
          });
        });
      }
    }
  }
}
