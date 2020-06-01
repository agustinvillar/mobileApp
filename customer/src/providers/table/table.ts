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
import { Order } from '../../models/order';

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
      this.currentTableFamily = null;
      this.currentTableOpening = null;
    }
  }


  addCodeToFamily(code, qr) {
    return this.afs.doc('tableOpeningFamily/' + this.currentTableFamily.id).update({
      shortCode: code,
      qrCode: qr,
    });
  }

  calculateTotalToPay(tableOpening: TableOpening) {
    let totalToPay = 0;
    for (let i = 0; i < tableOpening.orders.length; i++) {
      if (tableOpening.orders[i].items.length > 0 && this.orderTaken(tableOpening.orders[i])) {
        totalToPay = totalToPay + tableOpening.orders[i].items[0].subTotal;
      }
    }
    if (tableOpening.culteryPrice) {
      totalToPay +=  Number(tableOpening.culteryPrice);
    }
    if (tableOpening.promotionalCode) {
      let discountAmmount = 0;
      if (tableOpening.promotionalCode.discountNumber) {
        discountAmmount = tableOpening.promotionalCode.discountNumber;
      } else if (tableOpening.promotionalCode.discountPercent) {
        discountAmmount = totalToPay * (tableOpening.promotionalCode.discountPercent / 100);
      }
      totalToPay = totalToPay - discountAmmount;
      if (totalToPay < 0) {
        totalToPay = 0;
      }
    }
    if(tableOpening.tipAmount){
      tableOpening.propina = Number(((tableOpening.tipAmount) / 100).toFixed(2));
      tableOpening.totalToPayWithPropina = tableOpening.totalToPay + tableOpening.tipAmount;
    }else if(tableOpening.tipPercentage){
      tableOpening.propina =  Number((tableOpening.totalToPay * (tableOpening.tipPercentage/100)).toFixed(2));
      tableOpening.totalToPayWithPropina = tableOpening.totalToPay + tableOpening.propina;
    }
    tableOpening.totalToPay = totalToPay;
    return totalToPay;
  }

  calculateTotalToPayFamily(family: TableOpeningFamily) {
    let totalToPay = 0;
    let totalToPayWithPropina = 0;
    for (let tableOpening of family.tableOpenings) {
      totalToPay += this.calculateTotalToPay(tableOpening);
      tableOpening.propina?totalToPayWithPropina += tableOpening.totalToPayWithPropina:totalToPayWithPropina+=tableOpening.totalToPay;
    }
    family.totalToPayWithPropina = totalToPayWithPropina;
    family.totalToPay = totalToPay;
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
    let found = null;
    if(this.currentTableFamily){
     found = this.currentTableFamily.tableOpenings.find(to => {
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
    }
    return found;
  }

  getUserId() {
    return this.userId;
  }
  istHost() {
    return this.currentTableFamily.hostUserId == this.userId;
  }

  orderTaken(order: Order) {
    return order.status == Enums.orderStatus.Servido || order.status == Enums.orderStatus.Preparando;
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
      return this.transactionRegisterTableOpeningFamily(tableOpening, bookId ? bookId : null, bookingObservations ? bookingObservations : null).then(res => {
        this.initializeAndAddNotification();
      })
    }
  }

  initializeAndAddNotification() {
    this.adminNotificationBadgesProvider.addNotificationTableActivity(this.currentTableFamily.storeId);
    this.InitializeSubscriptionToTableOpeningFamily(this.currentTableFamily.id);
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

  setFirsTimeHeard(value) {
    this.tableOpeningFamilyFirstTimeHeard = value;
  }

  setTableOpeningAddTotalToPay(tableOpening: TableOpening,totalToPay:number, itemMessage: string) {
    return this.transactionUpdateTableOpeningTotalAndMessage(tableOpening,totalToPay,itemMessage);
  }


  //TRANSACTIONS

  transactionConfirmationCash(paymentId, tableOpening) {
    return firebase.firestore().runTransaction(t => {
      const documentReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + this.currentTableFamily.id);
      return t.get(documentReference.ref)
        .then(doc => {
          this.currentTableFamily = doc.data();
          this.currentTableFamily.tableOpenings = this.currentTableFamily.tableOpenings.filter(to => {
            return to.id != this.currentTableOpening.id;
          });
          this.calculateTotalToPay(tableOpening);
        
          tableOpening.confirmationCash = true;
          tableOpening.cashPaymentConfirmed = false;
          tableOpening.paymentId = paymentId;
          this.currentTableFamily.tableOpenings.push(tableOpening);
          this.calculateTotalToPayFamily(this.currentTableFamily);
          return t.update(documentReference.ref, {
            tableOpenings: this.currentTableFamily.tableOpenings,
            totalToPay:this.currentTableFamily.totalToPay,
            totalToPayWithPropina:this.currentTableFamily.totalToPayWithPropina,
          })
        }).then(t => {
          let confirmReference = this.afs.collection('cashConfirmations/' + this.currentTableFamily.storeId + '/cashConfirmations').ref.doc();
          return t.set(confirmReference, {
            tableOpeningFamilyId: this.currentTableFamily.id,
            userId: this.currentTableOpening.userId,
            pending: true,
            storeId: this.currentTableFamily.storeId,
          })
        })
    });
  }

  transactionCloseTableOpening(closed, paymentId,tableOpening) {
    // running the transaction
    return this.generalProvider.getServerIncremental().then(incre => {
      const documentReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + this.currentTableFamily.id);
      return this.generalProvider.getServerTime().then(time => {
        return firebase.firestore().runTransaction(t => {
          return t.get(documentReference.ref)
            .then(doc => {
              let mom = moment(time, 'YYYY-MM-DD HH:mm');
              let closedAt = mom.format("DD-MM-YYYY HH:mm");
              let name;
              this.currentTableFamily = doc.data();
              this.currentTableOpening = tableOpening;
              this.currentTableOpening.closed = true;
              this.currentTableOpening.closedAt = closedAt;
              this.currentTableOpening.paymentId = paymentId;
              this.currentTableOpening.totalToPay = this.calculateTotalToPay(this.currentTableOpening);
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
                return to.id != this.currentTableOpening.id;
              });
              this.currentTableFamily.tableOpenings.push(this.currentTableOpening);
              this.calculateTotalToPayFamily(this.currentTableFamily);
              this.currentTableFamily.updatedAt = incre;
              if (closed) {
                const storeReference = this.afs.doc<Store>('stores/' + this.currentTableFamily.storeId);
                return t.get(storeReference.ref).then(doc => {
                  let storeT = doc.data();
                  storeT.tables[this.currentTableFamily.tableNumberId - 1].isBusy = false;
                  storeT.tables[this.currentTableFamily.tableNumberId - 1].hasMovement = false;
                  storeT.tables[this.currentTableFamily.tableNumberId - 1].hasWaiter = false;
                  return t.update(storeReference.ref, {
                    tables: storeT.tables,
                  });
                }).then(t => {
                  let data = JSON.parse(JSON.stringify(this.currentTableFamily));
                  return t.update(documentReference.ref, data);
                })
              } else {
                return t;
              }
            }).then(t => {
              if (!closed) {
                let data = JSON.parse(JSON.stringify(this.currentTableFamily));
                return t.update(documentReference.ref, data);
              }
            })
        });
      });
    });
  }

  evaluateIfClose(family, userId) {
    let closed = true;
    for (let to of family.tableOpenings) {
      closed = closed && (to.userId == userId || to.closed);
    }
    return closed;
  }

  transactionUpdateTableOpeningTotalAndMessage(tableOpening:TableOpening,totalToPay,itemMessage: string) {
    // running the transaction
    return this.generalProvider.getServerIncremental().then(incre => {
      const documentReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + this.currentTableFamily.id);
      return this.generalProvider.getServerTime().then(time => {
        return firebase.firestore().runTransaction(t => {
          return t.get(documentReference.ref)
            .then(doc => {
              this.currentTableFamily = doc.data();
              let mom = moment(time, 'YYYY-MM-DD HH:mm');
              let name;
              name = this.currentTableOpening.userName ? this.commonCodeProvider.capitalize(this.currentTableOpening.userName) : ' un usuario';
              if (itemMessage) {
                this.currentTableFamily.activityLog.push({
                  date: Date.now(),
                  message: mom.format('HH:mm') + ' ' + name + ' ha ordenado un/a ' + itemMessage,
                  type: "newOrder"
                });
              }
              tableOpening.totalToPay += totalToPay;
              this.currentTableFamily.tableOpenings = this.currentTableFamily.tableOpenings.filter(to => {
                return to.id != this.currentTableOpening.id;
              });
              this.currentTableFamily.tableOpenings.push(tableOpening);
              this.calculateTotalToPayFamily(this.currentTableFamily);
              this.currentTableFamily.updatedAt = incre;
              let data = JSON.parse(JSON.stringify(this.currentTableFamily));
              return t.update(documentReference.ref, data);
            })
        });
      });
    });
  }

  // Updates table family with new table opening
  // adds tableFamily reference to the user
  transactionUpdateFamilyWithNewTableOpening(tableOpeningFamily: TableOpeningFamily, tableOpening, time, incremental) {
    return firebase.firestore().runTransaction(t => {
      const documentReference = this.afs.doc<Store>('tableOpeningFamily/' + tableOpeningFamily.id);
      return t.get(documentReference.ref)
        .then(doc => {
          let tableOpeningFamily = doc.data();
          tableOpeningFamily.id = doc.id;
          tableOpeningFamily.tableOpenings.filter(to=>{
            to.userId != tableOpening.userId && !tableOpening.closed;
          });
          tableOpeningFamily.tableOpenings.push(tableOpening);
          tableOpeningFamily.guestQuantity++;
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
  transactionRegisterTableOpeningFamily(tableOpening: TableOpening, bookId?: string, bookingObservations?: string) {

    tableOpening.totalToPay = 0;
    let data;
    return firebase.firestore().runTransaction(t => {
      const documentReference = this.afs.doc<Store>('stores/' + tableOpening.storeId);
      let docRef = this.afs.collection('tableOpeningFamily').ref.doc();
      let userRef = this.afs.doc<User>('customers/' + tableOpening.userId);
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
        }).then(t => {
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
          return t.set(docRef, data2);
        }).then(t => {
          return t.update(userRef.ref, {
            currentFamilyOpened: docRef.id,
          });
        }).then(t => {
          if (bookId) {
            let bookDocRef = this.afs.collection('bookings').doc(bookId);
            return t.update(bookDocRef.ref, {
              bookingState: Enums.bookingStatus.asistida,
              tableOpened: docRef.id
            });
          } else {
            return t;
          }
        })
    });
  }

  askForWaiter() {
    return firebase.firestore().runTransaction(t => {
      const documentReference = this.afs.doc<Store>('tableOpeningFamily/' + this.currentTableFamily.id);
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
