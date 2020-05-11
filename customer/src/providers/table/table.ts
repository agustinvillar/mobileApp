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
import { BehaviorSubject, Subscription } from 'rxjs';

@Injectable()
export class TableProvider {
  private userId: string;
  private authUser: firebase.User;
  private currentTableOpening: TableOpening;
  private currentTableFamily: TableOpeningFamily;
  user: User;
  public tableOpeningFamilySubject: BehaviorSubject<TableOpeningFamily> = new BehaviorSubject(null);
  private subscriptionCurrentTableFamily: Subscription;
  private tableOpeningFamilyFirstTimeHeard: boolean = true;

  constructor(public afs: AngularFirestore, public storeProvider: StoreProvider,
    public events: Events, public orderProvider: OrderProvider,
    public commonCodeProvider: CommonCodeProvider,
    public generalProvider: GeneralProvider, public adminNotificationBadgesProvider: AdminNotificationBadgesProvider,
    public logProvider: LogProvider) {
  }

  //INITIALIZERS
  init(authData) {
    this.authUser = authData;
    this.userId = authData.uid;
  }

  InitializeSubscriptionToTableOpeningFamily(id) {
    this.subscriptionCurrentTableFamily = this.getTableFamilyFromId(id).subscribe(res => {
      this.currentTableFamily = res;
      this.currentTableOpening = this.getTableOpeningFromFamily();
      this.tableOpeningFamilySubject.next(res);
    });
  }

  stopSubscriptionToTableFamily() {
    if (this.subscriptionCurrentTableFamily) {
      this.subscriptionCurrentTableFamily.unsubscribe();
      this.subscriptionCurrentTableFamily = null;
      this.tableOpeningFamilyFirstTimeHeard = true;
      this.currentTableFamily= null;
      this.currentTableOpening = null;
    }
  }


  addCodeToFamily(code, qr) {
    return this.afs.doc('tableOpeningFamily/' + this.currentTableFamily.id).update({
      shortCode: code,
      qrCode: qr,
    });
  }

  destroy() {
    this.userId = "";
  }

  //GETS 

  getCurrent() {
    return this.afs.doc<User>('customers/' + this.authUser.uid).valueChanges();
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

  getCurrentTableOpeningFamily() {
    return this.currentTableFamily;
  }

  getCurrentTableOpening() {
    return this.currentTableOpening;
  }

  getFirstTimeHeard() {
    return this.tableOpeningFamilyFirstTimeHeard;
  }

  getTableByCode(numberId: number, storeId: string) {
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
    if (codeDecodedArray[2] == "true") {
      this.getTableFamilyFromIdQuery(codeDecodedArray[0]).then(res => {
        let fam: any = res;
        this.currentTableFamily = fam;
        this.getTableByCode(Number(codeDecodedArray[1]), fam.storeId);
      });
    } else {
      this.getTableByCode(Number(codeDecodedArray[1]), codeDecodedArray[0]);
    }
  }

  getTableByShortCode(code: string) {
    this.returnTableFamilyByCode(code).then(tFamilies => {
      let tableFamily: any = tFamilies[0];
      if (tableFamily) {
        this.currentTableFamily = tableFamily;
        this.getTableByCode(tableFamily.tableNumberId, tableFamily.storeId);
      } else {
        this.events.publish('foundTableToOpenQR', null);
      }
    });
  }

  getTableOpeningFromFamily() {
    let found: any = this.currentTableFamily.tableOpenings.find(to => {
      return to.userId == this.userId && !to.closed;
    });
    if (!found) {
      found = this.currentTableFamily.tableOpenings.filter(to => {
        return to.userId == this.userId;
      });
      found = found.sort(function(a, b) {
        return a.openedAt > b.openedAt
      })[0];
    }
    return found;
  }

  getUserId() {
    return this.userId;
  }
  istHost() {
    return this.currentTableFamily.hostUserId == this.userId;
  }

  initializeAndAddNotification() {
    this.adminNotificationBadgesProvider.addNotificationTableActivity(this.currentTableFamily.storeId);
    this.InitializeSubscriptionToTableOpeningFamily(this.currentTableFamily.id);
  }

  registerTableOpeningAndFamily(tableOpening, tableOpeningFamily, bookId?, bookingObservations?) {
    //If Family exists update it, if not create it
    if (tableOpeningFamily) {
      return this.generalProvider.getServerTime().then(time => {
        return this.generalProvider.getServerIncremental().then(incremental => {
          return this.transactionUpdateFamilyWithNewTableOpening(tableOpeningFamily, tableOpening, time, incremental).then(res => {
            this.initializeAndAddNotification();
          });
        });
      });
    } else {
      return this.transactionRegisterTableOpeningFamily(tableOpening).then(res => {
        return this.batchRegisterTableOpeningFamily(tableOpening, bookId ? bookId : null, bookingObservations ? bookingObservations : null).commit().then(suc => {
          this.initializeAndAddNotification();
        }, err => {
          this.transactionFreeTable(this.currentTableFamily);
          throw 'No se pudo completar el registro de la mesa'
        });
      });
    }
  }

  private returnTableFamilyByCode(code) {
    let tf;
    let tfs = [];
    const db = firebase.firestore();
    const collection = db.collection('tableOpeningFamily');
    let query = collection.where('closed', '==', false).where('shortCode', '==', code);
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

  //SETS 

  setFirsTimeHeard(value) {
    this.tableOpeningFamilyFirstTimeHeard = value;
  }

  setTableOpeningAddTotalToPay(tableOpening: TableOpening, totalToPay: number, itemMessage: string) {
    tableOpening.totalToPay += totalToPay;
    try {
      return this.transactionUpdateTableOpeningTotalAndMessage(totalToPay, itemMessage);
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


  //TRANSACTIONS

  transactionConfirmationCash() {
    const documentReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + this.currentTableFamily.id);
    // running the transaction
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          this.currentTableFamily = doc.data();
          this.getTableOpeningFromFamily();
          this.currentTableFamily.tableOpenings.forEach(to => {
            if (to.userId == this.currentTableOpening.userId) {
              to.confirmationCash = true;
              to.cashPaymentConfirmed = false;
            }
          });
          return t.update(documentReference.ref, {
            tableOpenings: this.currentTableFamily.tableOpenings
          });
        });
    });
  }

  addConfrimationCash(){
   return this.afs.collection('cashConfirmations').ref.doc().set({
      tableOpeningFamilyId: this.currentTableFamily.id,
      userId: this.currentTableOpening.userId,
      pending:true,
      storeId:this.currentTableFamily.storeId,
    })
  }

  transactionCloseTableOpening(closed) {
    const documentReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + this.currentTableFamily.id);
    // running the transaction
    return this.generalProvider.getServerIncremental().then(incre => {
      return this.generalProvider.getServerTime().then(time => {
        return firebase.firestore().runTransaction(t => {
          return t.get(documentReference.ref)
            .then(doc => {
              let mom = moment(time, 'YYYY-MM-DD HH:mm');
              let closedAt = mom.format("DD-MM-YYYY HH:mm");
              let name;
              this.currentTableFamily = doc.data();
              this.getCurrentTableOpening();
              this.currentTableOpening.closed = true;
              this.currentTableOpening.closedAt = closedAt;
              let changeHost = this.istHost();
              name = this.currentTableOpening.userName ? this.commonCodeProvider.capitalize(this.currentTableOpening.userName) : ' un usuario';
              this.currentTableFamily.activityLog.push({
                date: Date.now(),
                message: mom.format('HH:mm') + ' ' + name + ' ha cerrado su mesa.',
                type: "paidLeft"
              });
              for (let to of this.currentTableFamily.tableOpenings) {
                if (to.userId != this.currentTableOpening.userId && !to.closed && changeHost) {
                  this.currentTableFamily.hostUserId = to.userId;
                }
              }
              if (closed) {
                this.currentTableFamily.closedAt = closedAt;
                this.currentTableFamily.closed = closed;
              }
              this.currentTableFamily.tableOpenings = this.currentTableFamily.tableOpenings.filter(to => {
                return to.userId != this.currentTableOpening.userId;
              });
              this.currentTableFamily.tableOpenings.push(this.currentTableOpening);
              this.currentTableFamily.updatedAt = incre;
              let data = JSON.parse(JSON.stringify(this.currentTableFamily));
              return t.update(documentReference.ref, data);
            });
        }).then(() => {
          this.adminNotificationBadgesProvider.addNotificationTableActivity(this.currentTableFamily.storeId);
        });
      });
    });
  }

  rollBackTransactionCloseTableOpening() {
    const documentReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + this.currentTableFamily.id);
    // running the transaction
        return firebase.firestore().runTransaction(t => {
          return t.get(documentReference.ref)
            .then(doc => {
              let name;
              this.currentTableFamily = doc.data();
              this.getCurrentTableOpening();
              this.currentTableOpening.closed = false;
              this.currentTableOpening.closedAt = '';
              let changeHost = this.istHost();
              name = this.currentTableOpening.userName ? this.commonCodeProvider.capitalize(this.currentTableOpening.userName) : ' un usuario';
              for (let to of this.currentTableFamily.tableOpenings) {
                if (to.userId != this.currentTableOpening.userId && !to.closed && changeHost) {
                  this.currentTableFamily.hostUserId = to.userId;
                }
              }
              this.currentTableFamily.closedAt = '';
              this.currentTableFamily.closed = false;
              this.currentTableFamily.tableOpenings = this.currentTableFamily.tableOpenings.filter(to => {
                return to.userId != this.currentTableOpening.userId;
              });
              this.currentTableFamily.tableOpenings.push(this.currentTableOpening);
              let data = JSON.parse(JSON.stringify(this.currentTableFamily));
              return t.update(documentReference.ref, data);
            });
        });
  }

  evaluateIfClose(family, userId) {
    let closed = true;
    for (let to of family.tableOpenings) {
      closed =  closed && (to.userId == userId || to.closed) ;
    }
    return closed;
  }

  transactionFreeTable(family) {
    const storeReference = this.afs.doc<Store>('stores/' + family.storeId);
    return firebase.firestore().runTransaction(t => {
      return t.get(storeReference.ref).then(doc => {
        let storeT = doc.data();
        storeT.tables[family.tableNumberId - 1].isBusy = false;
        storeT.tables[family.tableNumberId - 1].hasMovement = false;
        storeT.tables[family.tableNumberId - 1].hasWaiter = false;
        return t.update(storeReference.ref, {
          tables: storeT.tables,
        });
      });
    });
  }


  transactionUpdateTableOpeningTotalAndMessage(totalToPay: number, itemMessage: string) {
    const documentReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + this.currentTableFamily.id);
    // running the transaction
    this.generalProvider.getServerIncremental().then(incre => {
      this.generalProvider.getServerTime().then(time => {
        return firebase.firestore().runTransaction(t => {
          return t.get(documentReference.ref)
            .then(doc => {
              this.currentTableFamily = doc.data();
              let mom = moment(time, 'YYYY-MM-DD HH:mm');
              let name;
              this.currentTableFamily.totalToPay = 0;
              this.getCurrentTableOpening();

              name = this.currentTableOpening.userName ? this.commonCodeProvider.capitalize(this.currentTableOpening.userName) : ' un usuario';
              if (itemMessage) {
                this.currentTableFamily.activityLog.push({
                  date: Date.now(),
                  message: mom.format('HH:mm') + ' ' + name + ' ha ordenado un/a ' + itemMessage,
                  type: "newOrder"
                });
              }
              for (let to of this.currentTableFamily.tableOpenings) {
                if (to.userId == this.currentTableOpening) {
                  to.totalToPay += totalToPay;
                }
                this.currentTableFamily.totalToPay += to.totalToPay;
              }
              this.currentTableFamily.updatedAt = incre;
              let data = JSON.parse(JSON.stringify(this.currentTableFamily));
              return t.update(documentReference.ref, data);
            })
        }).then(() => {
          this.adminNotificationBadgesProvider.addNotificationTableActivity(this.currentTableFamily.storeId);
        })
      });
    });
  }

  // Updates table family with new table opening
  // adds tableFamily reference to the user
  transactionUpdateFamilyWithNewTableOpening(tableOpeningFamily: TableOpeningFamily, tableOpening, time, incremental) {
    const documentReference = this.afs.doc<Store>('tableOpeningFamily/' + tableOpeningFamily.id);
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let tableOpeningFamily = doc.data();
          tableOpeningFamily.id = doc.id;
          //evaluate if user had already joined and left
          tableOpeningFamily.tableOpenings.push(tableOpening);
          tableOpeningFamily.guestQuantity++;
          tableOpeningFamily.newUser = true;
          tableOpeningFamily.activeGuestQuantity++;
          tableOpeningFamily.totalToPay = 0;
          let mom = moment(time, 'YYYY-MM-DD HH:mm');
          let name = tableOpening.userName ? this.commonCodeProvider.capitalize(tableOpening.userName) : ' un nuevo usuario'
          tableOpeningFamily.activityLog.push({
            date: Date.now(),
            message: mom.format('HH:mm') + ' ' + name + ' se ha unido a la mesa!',
            type: "newUser"
          });
          let docRef = this.afs.collection('tableOpeningFamily').doc(tableOpeningFamily.id);

          tableOpeningFamily.updatedAt = incremental;
          let data = JSON.parse(JSON.stringify(tableOpeningFamily));

          return t.update(docRef.ref, data)
        }).then(t => {
          let userRef = this.afs.doc<User>('customers/' + tableOpening.userId);
          return t.update(userRef.ref, {
            currentFamilyOpened: tableOpeningFamily.id,
          });
        });
    });
  }


  // registers table family with first table opening
  // adds tableFamily reference to the user
  // ocuppies table in the store
  // sets the booking to assisted if necessary
  transactionRegisterTableOpeningFamily(tableOpening: TableOpening) {

    tableOpening.totalToPay = 0;
    let data;

    const documentReference = this.afs.doc<Store>('stores/' + tableOpening.storeId);
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          if (store.tables[tableOpening.tableNumber - 1].isBusy) {
            throw 'busy'
          }
          store.tables[tableOpening.tableNumber - 1].isBusy = true;
          store.tables[tableOpening.tableNumber - 1].hasMovement = true;
          store.tables[tableOpening.tableNumber - 1].hasWaiter = false;
          return t.update(documentReference.ref, {
            tables: store.tables,
          })
        });
    });
  }

  batchRegisterTableOpeningFamily(tableOpening: TableOpening,
    bookId?, bookingObservations?) {
    let batch = this.afs.firestore.batch();
    let docRef = this.afs.collection('tableOpeningFamily').ref.doc();
    let userRef = this.afs.doc<User>('customers/' + tableOpening.userId);
    let tableOpenings = [];
    tableOpenings.push(tableOpening);
    let data = JSON.parse(JSON.stringify(tableOpenings));
    let tableOpeningFamily = new TableOpeningFamily();
    tableOpeningFamily.storeId = tableOpening.storeId;
    if (bookId) {
      tableOpeningFamily.bookingId = bookId;
    }
    if (bookingObservations) {
      tableOpeningFamily.bookingObservations = bookingObservations
    }
    tableOpeningFamily.closed = false;
    tableOpeningFamily.openedAt = tableOpening.openedAt;
    tableOpeningFamily.openedAtNumber = moment(tableOpening.openedAt, 'YYYY-MM-DD HH:mm').unix();
    tableOpeningFamily.hostUserId = tableOpening.userId;
    tableOpeningFamily.tableNumberId = tableOpening.tableNumber;
    tableOpeningFamily.totalToPay = 0;
    tableOpeningFamily.tableOpenings = data;
    tableOpeningFamily.activeGuestQuantity = 1;
    tableOpeningFamily.activityLog = new Array<ActivityLog>();
    tableOpeningFamily.id = docRef.id;
    tableOpeningFamily.waiterNeeded = false;
    let data2 = JSON.parse(JSON.stringify(tableOpeningFamily));
    this.currentTableFamily = tableOpeningFamily;
    batch.update(userRef.ref, {
      currentFamilyOpened: docRef.id,
    });
    if (bookId) {
      let bookDocRef = this.afs.collection('bookings').doc(bookId);
      batch.update(bookDocRef.ref, {
        bookingState: Enums.bookingStatus.asistida,
        tableOpened: docRef.id
      });
    }
    return batch.set(docRef, data2)
  }

  askForWaiter() {
    const documentReference = this.afs.doc<Store>('tableOpeningFamily/' + this.currentTableFamily.id);
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          this.currentTableFamily = doc.data();
          if (!this.currentTableFamily.waiterNeeded) {
            let mom = moment(this.generalProvider.getCalculatedTime(), 'YYYY-MM-DD HH:mm');
            this.currentTableFamily.activityLog.push({
              date: Date.now(),
              message: mom.format('HH:mm') + ' se solicitó mozo.',
              type: "waiter"
            });
            return t.update(documentReference.ref, {
              waiterNeeded: true,
              activityLog: this.currentTableFamily.activityLog,
            })
          }
        });
    }).then(() => {
      this.adminNotificationBadgesProvider.addNotificationTableActivity(this.currentTableFamily.storeId);
    });
  }

  updateTableOpeningFamilyNoNewUser() {
    return this.afs.doc('tableOpeningFamily/' + this.currentTableFamily.id).update({
      newUser: false
    });
  }

  updateTableOpeningFamily(tableOpeningFamily: TableOpeningFamily) {
    let data = JSON.parse(JSON.stringify(tableOpeningFamily));
    return this.afs.doc('tableOpeningFamily/' + tableOpeningFamily.id).update(data);
  }
}
