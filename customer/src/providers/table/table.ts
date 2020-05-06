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
import { BookingProvider } from '../booking/booking';
import { GeneralProvider } from '../API/general/general';
import { AdminNotificationBadgesProvider } from '../adminNotificationBadges/adminNotificationBadges';
import { LogProvider } from '../log/log';
import { ErrorLog } from '../../models/ErrorLog';
import * as Enums from '../../providers/enums';

@Injectable()
export class TableProvider {
  private userId: string;
  private userName: string;
  private authUser: firebase.User;
  private currentUser: User;
  private tableOpeningCollection: AngularFirestoreCollection<TableOpening>;
  private tableFamilyCollection: AngularFirestoreCollection<TableOpeningFamily>;
  private tableCollection: AngularFirestoreCollection<Table>;
  tables: Observable<Table>;
  tablesOpening: Observable<TableOpening>;
  currentTableOpening: TableOpening;
  currentTableFamily: TableOpeningFamily;
  id?: string;
  user: User;

  constructor(public afs: AngularFirestore, public storeProvider: StoreProvider,
    public events: Events, public orderProvider: OrderProvider,
    public commonCodeProvider: CommonCodeProvider,
    public generalProvider: GeneralProvider, public adminNotificationBadgesProvider: AdminNotificationBadgesProvider,
    public logProvider: LogProvider) {

  }

  init(authData) {
    this.authUser = authData;
    this.userId = authData.uid;
    this.userName = authData.displayName;
    this.tableOpeningCollection = this.afs.collection<TableOpening>('tableOpenings',
      ref => ref.where('userId', '==', this.userId));
    this.afs.doc<User>('customers/' + this.userId).valueChanges().take(1).subscribe(user => {
      this.user = user;
    })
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
    if (!tableOpeningFamily.waiterNeeded) {
      tableOpeningFamily.waiterNeeded = true;
      return this.generalProvider.getServerTime().then(time => {
        let mom = moment(time, 'YYYY-MM-DD HH:mm');
        tableOpeningFamily.activityLog.push({
          date: Date.now(),
          message: mom.format('HH:mm') + ' se solicitó mozo.',
          type: "waiter"
        });
        return this.generalProvider.getServerIncremental().then(incremental => {
          let data = JSON.parse(JSON.stringify(tableOpeningFamily));
          return this.afs.doc('tableOpeningFamily/' + tableOpeningFamily.id).update({
            waiterNeeded: true,
            activityLog: tableOpeningFamily.activityLog,
            updatedAt: incremental,
          })
            .then(() => {
              this.adminNotificationBadgesProvider.addNotificationTableActivity(tableOpeningFamily.storeId);
            });
        });
      });
    }
  }

  async closeTableOpening(tableOpening: TableOpening, store: Store) {
    //evaluate change time
    return this.generalProvider.getServerTime().then(async time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let closedAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
      tableOpening.closed = true;
      tableOpening.closedAt = closedAt;
      try {
        await this.updateTableFamilyWithTableOpening(tableOpening, store, 0, null);
        let data = JSON.parse(JSON.stringify(tableOpening));
        this.setCurrentTableOpeningFamily(null);
        this.setCurrentTableOpening(null);
        return this.afs.doc('tableOpenings/' + tableOpening.id).update(data);
      } catch (e) {
        const error: ErrorLog = {
          error: e,
          userId: this.user.email,
          page: "TableProvider",
          function: "closeTableOpening L140",
          module: "mobileApp"
        }
        this.logProvider.addError(error)
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
        throw e;
      }
    });
  }

  getCurrentTableOpening() {
    return this.currentTableOpening;
  }
  getCurrentUser() {
    return this.currentUser;
  }

  getCurrentTableOpeningById(id) {
    return this.afs.doc<TableOpening>('tableOpenings/' + id).valueChanges();
  }
  getCurrentTableOpeningByIdQuery(id: string) {
    let to;
    const db = firebase.firestore();
    const document = db.doc('tableOpenings/' + id);
    return new Promise((resolve, reject) => {
      document.get().then(doc => {
        to = doc.data();
        to.id = doc.id;
        resolve(to);
      });
    });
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
    let subs = this.storeProvider.get(storeId).subscribe(store => {
      subs.unsubscribe();
      this.storeProvider.setCurrentStore(store);
      this.events.publish('foundTableToOpenQR', this.storeProvider.findTableInStoreById(numberId, store));
    });
  }

  getTableByQRCode(code: string) {
    let removeLink = code.split("?")
    let codeDecoded = atob(removeLink[1]);
    let codeDecodedArray = codeDecoded.split("_");
    let storeId = "";
    if (codeDecodedArray[2] == "true") {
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
      let tablesFamily: any = tFamily;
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

  getThisUsersTableOpeningInFamily() {
    return new Promise<any>((resolve, reject) => {
      for (let tableOpening of this.currentTableFamily.tableOpenings) {
        if (tableOpening.userId == this.userId && !tableOpening.closed) {
          this.getCurrentTableOpeningByIdQuery(tableOpening.tableOpeningId).then(r=> {
            let tOpening:any = r;
            if (tOpening) {
              tOpening.orders = [];
              tOpening.id = tableOpening.tableOpeningId;
              this.orderProvider.getOrdersForTable(tOpening).then(to => {
                tOpening = to;
                this.currentTableOpening = tOpening;
                resolve(this.currentTableOpening);
              });
            } else {
              resolve(null);
            }
          });
        }
      }
    });
  }

  getTableFamilyFromId(id: string) {
    return this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + id).valueChanges();
  }

  getTableFamilyFromIdQuery(id: string) {
    let tf;
    const db = firebase.firestore();
    const document = db.doc('tableOpeningFamily/' + id);
    return new Promise((resolve, reject) => {
      document.get().then(doc => {
        tf = doc.data();
        tf.id = doc.id;
        resolve(tf);
      });
    });
  }

  getUserId() {
    return this.userId;
  }
  istHost() {
    return this.currentTableFamily.hostUserId == this.userId;
  }

  registerTableOpeningAndFamily(tableOpening, store, time, incremental, table, tableOpeningFamily, bookId?) {
    let batch = firebase.firestore().batch();
    batch = this.registerTableOpening(tableOpening, batch);
    if (bookId) {
      batch = this.registerTableOpeningFamily(store, tableOpening, tableOpeningFamily, time, incremental, batch, table, bookId);
    } else {
      batch = this.registerTableOpeningFamily(store, tableOpening, tableOpeningFamily, time, incremental, batch, table);
    }
    let ignoreBusy = false;
    if (tableOpeningFamily) {
      ignoreBusy = true;
    }
    return this.openTableTrasaction(store, tableOpening.tableNumber, false, incremental, ignoreBusy).then(t => {
      return batch.commit().then(suc => {
        this.setCurrentTableOpening(tableOpening);
        this.events.publish('FoundTableFamily', this.currentTableFamily);
      }, err => {
        throw "error"
      });
    }, err => {
      throw "La mesa ha sido ocupada."
    }).then(() => {
      this.adminNotificationBadgesProvider.addNotificationTableActivity(store.id);
    }, err => {
      throw "La mesa ha sido ocupada."
    });
  }

  registerTableOpening(tableOpening: TableOpening, batch) {
    tableOpening.totalToPay = 0;
    let data = JSON.parse(JSON.stringify(tableOpening));
    let docRef = this.afs.collection('tableOpenings').ref.doc();
    tableOpening.id = docRef.id;
    return batch.set(docRef, data);
  }

  registerTableOpeningFamily(store: Store, tableOpening: TableOpening,
    tableOpeningFamily: TableOpeningFamily, time, incremental, batch, table, bookId?) {
    tableOpening.totalToPay = 0;
    let data;
    this.storeProvider.currentStore = store;
    if (!table) {
      table = this.storeProvider.findTableInStoreById(tableOpening.tableNumber, store);
    }
    if (tableOpeningFamily != null) {
      tableOpeningFamily.waiterNeeded = false;
      tableOpeningFamily.tableOpenings[tableOpeningFamily.tableOpenings.length] =
        { tableOpeningId: tableOpening.id, closed: false, userId: tableOpening.userId, userName: tableOpening.userName, totalToPay: 0 };
      let alreadyInList = false;
      for (let to of tableOpeningFamily.tableOpenings) {
        if (to.userId == tableOpening.userId) { alreadyInList = true; }
      }
      if (!alreadyInList && tableOpeningFamily.guestQuantity < tableOpeningFamily.tableOpenings.length) {
        tableOpeningFamily.guestQuantity = tableOpeningFamily.tableOpenings.length;
      }
      tableOpeningFamily.newUser = true;
      tableOpeningFamily.activeGuestQuantity++;

      let mom = moment(time, 'YYYY-MM-DD HH:mm');
      let name = tableOpening.userName ? this.commonCodeProvider.capitalize(tableOpening.userName) : ' un nuevo usuario'
      tableOpeningFamily.activityLog.push({
        date: Date.now(),
        message: mom.format('HH:mm') + ' ' + name + ' se ha unido a la mesa!',
        type: "newUser"
      });
      let docRef = this.afs.collection('tableOpeningFamily').doc(tableOpeningFamily.id);

      tableOpeningFamily.updatedAt = incremental;
      this.setId(tableOpeningFamily.id);
      this.setCurrentTableOpeningFamily(tableOpeningFamily);
      let data = JSON.parse(JSON.stringify(tableOpeningFamily));
      batch.update(docRef.ref, data);
      return batch;
    } else {
      let docRef = this.afs.collection('tableOpeningFamily').ref.doc();
      let tableOpenings = [{ tableOpeningId: tableOpening.id, closed: false, userId: tableOpening.userId, totalToPay: 0, userName: tableOpening.userName }];
      data = JSON.parse(JSON.stringify(tableOpenings));
      let tableOpeningFamily = new TableOpeningFamily();
      tableOpeningFamily.storeId = store.id;
      tableOpeningFamily.closed = false;
      tableOpeningFamily.openedAt = tableOpening.openedAt;
      tableOpeningFamily.openedAtNumber = moment(tableOpening.openedAt, 'YYYY-MM-DD HH:mm').unix();
      tableOpeningFamily.hostUserId = tableOpening.userId;
      tableOpeningFamily.createdAt = incremental;
      tableOpeningFamily.updatedAt = incremental;
      tableOpeningFamily.tableNumberId = tableOpening.tableNumber;
      tableOpeningFamily.totalToPay = 0;
      tableOpeningFamily.tableOpenings = data;
      tableOpeningFamily.guestQuantity = tableOpening.guestQuantity;
      tableOpeningFamily.tableCapacity = tableOpening.tableCapacity;
      tableOpeningFamily.activeGuestQuantity = tableOpening.guestQuantity;
      tableOpeningFamily.activityLog = new Array<ActivityLog>();
      tableOpeningFamily.id = docRef.id;
      this.setCurrentTableOpeningFamily(tableOpeningFamily);
      let data2 = JSON.parse(JSON.stringify(tableOpeningFamily));
      this.setId(docRef.id);
      if (bookId) {
        let bookDocRef = this.afs.collection('bookings').doc(bookId);
        batch.update(bookDocRef.ref, {
          bookingState: Enums.bookingStatus.asistida,
          tableOpened: tableOpeningFamily.id
        });
      }
      return batch.set(docRef, data2);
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

  returnClosedTableFamByHost(userId) {
    this.tableFamilyCollection = this.afs.collection<TableOpeningFamily>('tableOpeningFamily',
      ref => ref.where('hostUserId', '==', userId).orderBy('createdAt', 'asc'));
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

  openTableTrasaction(store, numberId, hasWaiter, date, ignoreBusy) {
    const documentReference = this.afs.doc<Store>('stores/' + store.id);
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          if (ignoreBusy || !store.tables[numberId - 1].isBusy) {
            store.tables[numberId - 1].isBusy = true;
            store.tables[numberId - 1].hasMovement = true;
            store.tables[numberId - 1].hasWaiter = hasWaiter;
            t.update(documentReference.ref, {
              tables: store.tables,
            })
          } else {
            throw "Mesa ocupada para: " + date;
          }
        });
    });
  }

  setTableFree(store: Store, tableNumber: number) {
    const documentReference = this.afs.doc<Store>('stores/' + store.id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let storeT = doc.data();
          storeT.tables[tableNumber - 1].isBusy = false;
          storeT.tables[tableNumber - 1].hasMovement = false;
          storeT.tables[tableNumber - 1].hasWaiter = false;
          t.update(documentReference.ref, {
            tables: storeT.tables
          });
        });
    }).then(res => {
      this.storeProvider.setStoreAvailabilityFromTable(store);
    },
      err => {
        throw err;
      });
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
    try {
      this.updateTableFamilyWithTableOpening(tableOpening, null, totalToPay, itemMessage);
      let data = JSON.parse(JSON.stringify(tableOpening));
      return this.afs.doc('tableOpenings/' + tableOpening.id).update(data);
    } catch (e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        userId: this.user.email,
        page: "PaymentProvider",
        function: "setTableOpeningAddTotalToPay L485",
        module: "mobileApp"
      }
      this.logProvider.addError(error)
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
      throw e;
    }
  }

  setId(id) {
    this.id = id;
  }

  setTableOpeningFamilyConfirmationCash(tOpeningId, tableOpeningFamilyId) {
    let batch = firebase.firestore().batch();
    let docRefTOF = this.afs.collection('tableOpeningFamily').doc(tableOpeningFamilyId);
    let docRefTO = this.afs.collection('tableOpenings').doc(tOpeningId);
    batch.update(docRefTO.ref, {
      confirmationCash: true,
      cashPaymentConfirmed: false,
      tableOpeningFamilyId: tableOpeningFamilyId,
    });
    batch.commit()
  }


  updateTableFamilyWithTableOpening(tableOpening: TableOpening, store: Store, totalToPay: number, itemMessage: string) {
    this.getTableFamily(tableOpening.storeId, tableOpening.tableNumber).take(1).subscribe(res => {
      const documentReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + res[0].id);
      if (res != undefined || res != null) {
        // running the transaction
        this.generalProvider.getServerIncremental().then(incre => {
          this.generalProvider.getServerTime().then(time => {
            return firebase.firestore().runTransaction(t => {
              return t.get(documentReference.ref)
                .then(doc => {
                  let tableFamily = doc.data();
                  let closed = true;
                  let changeHost = false;
                  let mom = moment(time, 'YYYY-MM-DD HH:mm');
                  let name;
                  tableFamily.totalToPay = 0;
                  if (tableFamily.hostUserId == tableOpening.userId && tableFamily.tableOpenings.length > 1
                    && tableOpening.closed) {
                    changeHost = true;
                  }
                  name = tableOpening.userName ? this.commonCodeProvider.capitalize(tableOpening.userName) : ' un usuario';
                  if (tableOpening.closed) {
                    this.id = "";
                    this.updateCurrentFamily("");
                    this.setCurrentTableOpeningFamily(null);
                    this.setCurrentTableOpening(null);
                    tableFamily.activeGuestQuantity--;
                    if (!tableFamily.activityLog) {
                      tableFamily.activityLog = new Array<ActivityLog>();
                    }
                    tableFamily.activityLog.push({
                      date: Date.now(),
                      message: mom.format('HH:mm') + ' ' + name + ' ha cerrado su mesa.',
                      type: "paidLeft"
                    });
                  } else if (itemMessage) {
                    tableFamily.activityLog.push({
                      date: Date.now(),
                      message: mom.format('HH:mm') + ' ' + name + ' ha ordenado un/a ' + itemMessage,
                      type: "newOrder"
                    });
                  }
                  for (let to of tableFamily.tableOpenings) {

                    if (to.tableOpeningId == tableOpening.id) {
                      if (tableOpening.closed && !to.closed) {
                        to.closed = true;
                        tableFamily.newUser = false;
                      }
                      to.totalToPay += totalToPay;
                    }
                    if (changeHost) {
                      if (!to.closed) {
                        tableFamily.hostUserId = to.userId;
                        changeHost = false;
                      }
                    }
                    closed = closed && to.closed;
                    tableFamily.totalToPay += to.totalToPay;
                  }
                  if (closed) {
                    let closedAt = moment(mom.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
                    tableFamily.closedAt = closedAt;
                    tableFamily.closed = closed;
                    this.setTableFree(store, tableFamily.tableNumberId).then(res => {
                    },
                      err => {
                        throw "cant set table free " + err;
                      });
                  } else if (!tableOpening.closed) {
                    this.setCurrentTableOpeningFamily(tableFamily);
                  }
                  tableFamily.updatedAt = incre;
                  let data = JSON.parse(JSON.stringify(tableFamily));
                  t.update(documentReference.ref, data);
                });
            }).then(() => {
              this.adminNotificationBadgesProvider.addNotificationTableActivity(tableOpening.storeId);
            });

          }).then(res => {

          },
            err => {
              throw err;
            });
        });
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
}
