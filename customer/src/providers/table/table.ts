import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import { TableOpening } from "../../models/tableOpening";
import { Store } from '../../models/store';
import { StoreProvider } from "../store/store";
import { Events } from 'ionic-angular';
import moment from 'moment';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { OrderProvider } from '../order/order';
import { ActivityLog } from '../../models/activityLog';
import { CommonCodeProvider } from '../commonCode/commonCode';
import { User } from '../../models/user';
import * as firebase from 'firebase/app';
import { GeneralProvider } from '../API/general/general';
import { AdminNotificationBadgesProvider } from '../adminNotificationBadges/adminNotificationBadges';
import { LogProvider } from '../log/log';
import * as Enums from '../../providers/enums';
import { SRIntegrationProvider } from '../SRIntegration/SRIntegration';
import { BehaviorSubject, Subscription } from 'rxjs';
import { Order } from '../../models/order';
import {
  ERROR_TRANSACTION_CANT_READ_FAMILY, ERROR_TRANSACTION_TABLE_BUSY,
  ERROR_PAY_FOR_ALL_ALREADY_PAYING, ERROR_INVALID_CODE_NOT_EXISTS
} from '../errors';
import { CloseTableConfirmation } from '../../models/closeTableConfirmation';
import { NotificationProvider } from '../notification/notification';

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
    public logProvider: LogProvider, public srIntegrationProvider: SRIntegrationProvider,
    public notificationProvider: NotificationProvider
  ) { }

  //INITIALIZERS
  init(authData) {
    this.authUser = authData;
    this.userId = authData.uid;
  }

  InitializeSubscriptionToTableOpeningFamily(id) {
    this.subscriptionCurrentTableFamily = this.getTableFamilyFromId(id).subscribe(res => {
      this.currentTableFamily = res;
      this.currentTableOpening = this.getTableOpeningFromFamily();
      this.storeProvider.getStoreById(this.currentTableFamily.storeId).then(res => {
        let aux: any = res;
        if (aux.cutlery && aux.culteryPrice) {
          this.currentTableFamily.culteryPricePerHead = Number(aux.culteryPrice);
        } else {
          this.currentTableFamily.culteryPricePerHead = 0;
        }
      })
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

  checkIfActiveBookingOrders(bookOrders) {
    for (let order of bookOrders) {
      if (order.status != Enums.orderStatus.Cancelado) return true;
    }
    return false;
  }

  calculatestoreDiscount(tableOpening, totalToPay) {
    if (tableOpening.storeDiscountAmount > 0) {
      tableOpening.storeDiscountAmountCalculated = Number((totalToPay * (tableOpening.storeDiscountAmount / 100)).toFixed(2))
      totalToPay -= tableOpening.storeDiscountAmountCalculated;
    } else {
      tableOpening.storeDiscountAmountCalculated = 0;
    }
    if (totalToPay < 0) totalToPay = 0;
    return this.commonCodeProvider.roundNumberTwoDecimals(totalToPay);
  }

  calculateCupon(tableOpening, totalToPay){
    if (tableOpening.offerCupon.discountNumber) {
      tableOpening.discountAmmount = Math.min(totalToPay, tableOpening.offerCupon.discountNumber);
    } else if (tableOpening.offerCupon.discountPercent && tableOpening.offerCupon.discountPercent > 0 && tableOpening.offerCupon.discountPercent < 100) {
      tableOpening.discountAmmount = totalToPay * tableOpening.offerCupon.discountPercent / 100;
    }
  }

  calculateTip(tableOpening, totalToPay) {
    if (totalToPay > 0) {
      tableOpening.propina = 0;
      tableOpening.totalToPayWithPropina = totalToPay;
      if (tableOpening.tipAmount) {
        tableOpening.propina = Number(tableOpening.tipAmount);
        tableOpening.totalToPayWithPropina = totalToPay + tableOpening.propina;
      } else if (tableOpening.tipPercentage) {
        tableOpening.propina = Number((totalToPay * (tableOpening.tipPercentage / 100)).toFixed(2));
        tableOpening.totalToPayWithPropina = totalToPay + tableOpening.propina;
      }
      tableOpening.totalToPayWithPropina = this.commonCodeProvider.roundNumberTwoDecimals(tableOpening.totalToPayWithPropina)
      tableOpening.totalToPay = this.commonCodeProvider.roundNumberTwoDecimals(totalToPay);
    } else {
      tableOpening.totalToPayWithPropina = 0;
    }
  }

  calculateTotalToPay(tableOpening: TableOpening) {
    let totalToPay = 0;
    for (let i = 0; i < tableOpening.orders.length; i++) {
      if (tableOpening.orders[i].items.length > 0 && this.orderTaken(tableOpening.orders[i])) {
        totalToPay = totalToPay + tableOpening.orders[i].items[0].total;
      }
    }
    if (totalToPay > 0 || this.currentTableFamily.hasActiveBookOrders) {
      if (tableOpening.culteryPriceAmount && tableOpening.culteryPriceAmount > 0) {
        tableOpening.cutleryPriceTotal = Number((this.currentTableFamily.culteryPricePerHead * tableOpening.culteryPriceAmount).toFixed(2));
        totalToPay += tableOpening.cutleryPriceTotal;
      } else {
        tableOpening.cutleryPriceTotal = 0;
      }
      if (tableOpening.artisticCutleryNumber && tableOpening.artisticCutleryNumber > 0) {
        tableOpening.artisticCutleryTotal = this.currentTableFamily.artisticCutlery && tableOpening.artisticCutleryNumber ? Number((this.currentTableFamily.artisticCutlery * tableOpening.artisticCutleryNumber).toFixed(2)) : 0;
        totalToPay += tableOpening.artisticCutleryTotal;
      } else {
        tableOpening.artisticCutleryTotal = 0;
      }
      if (tableOpening.storeDiscountAmount) totalToPay = this.calculatestoreDiscount(tableOpening, totalToPay);
      if (!tableOpening.offerCupon) {
        tableOpening.discountAmmount = 0;
      } else {
        if(!tableOpening.payingForAll && tableOpening.offerCupon){
          this.calculateCupon(tableOpening, totalToPay);
          if(tableOpening.discountAmmount) totalToPay = (totalToPay - tableOpening.discountAmmount);
        }
      }
    }
    this.calculateTip(tableOpening, totalToPay);
    if (totalToPay <= 0) {
      tableOpening.surcharge = 0;
      tableOpening.tipAmount = 0;
      tableOpening.tipPercentage = 0;
      totalToPay = 0;
    }
    tableOpening.totalPaidByClient = tableOpening.totalToPayWithPropina;
    tableOpening.totalToPayWithSurcharge = totalToPay
    if (tableOpening.surcharge && totalToPay > 0) {
      tableOpening.totalPaidByClient += tableOpening.surcharge;
      tableOpening.totalToPayWithSurcharge += tableOpening.surcharge;
    }
    if (tableOpening.discounts) {
      for (let discount of tableOpening.discounts) {
        tableOpening.totalPaidByClient -= discount.Amount;
        if (discount.Type == 1) tableOpening.totalToPayWithSurcharge -= discount.Amount;
      }
    }
    tableOpening.totalToPay = this.commonCodeProvider.setToPositiveIfNegaviteAndRound(tableOpening.totalToPay);
    tableOpening.totalToPayWithSurcharge = this.commonCodeProvider.setToPositiveIfNegaviteAndRound(tableOpening.totalToPayWithSurcharge);
    tableOpening.totalPaidByClient = this.commonCodeProvider.setToPositiveIfNegaviteAndRound(tableOpening.totalPaidByClient);
    return totalToPay;
  }

  async calculateTotalToPayFamily(family: TableOpeningFamily, tableOpeningPaying: TableOpening) {
    let totalToPay = 0;
    let totalToPayWithPropina = 0;
    let totalPaidByClient = 0;
    let cutleryAmount = 0;
    let artisticCutleryNumber = 0;
    let totalToPayWithSurcharge = 0;
    let storeDiscountAmountCalculated = 0;
    let propina = 0;
    if (!tableOpeningPaying) {
      tableOpeningPaying = family.tableOpenings.find(to => {
        return to.payingForAll;
      });
    }
    let culteryPriceArtistic = family.artisticCutlery && family.artisticCutleryNumber && family.artisticCutleryNumber > 0 ? family.artisticCutlery : null;
    this.evaluateCulteryInFamily(family);
    family.totalToPayWithSurcharge = 0;
    if (tableOpeningPaying) {
      for (let tableOpening of family.tableOpenings) {
        if (tableOpening.id == tableOpeningPaying.id || (!tableOpening.isPayingFlow && !tableOpening.confirmationCash && !tableOpening.paymentId)) {
          totalToPay += this.calculateTotalToPay(tableOpening);
          storeDiscountAmountCalculated += tableOpening.storeDiscountAmountCalculated?tableOpening.storeDiscountAmountCalculated:0;
          if (this.currentTableFamily.culteryPricePerHead > 0) {
            cutleryAmount += tableOpening.culteryPriceAmount;
          }
          if (tableOpening.artisticCutleryNumber) artisticCutleryNumber += tableOpening.artisticCutleryNumber;
        }
      }
      tableOpeningPaying.culteryPriceAmount = cutleryAmount;
      tableOpeningPaying.cutleryPriceTotal = this.currentTableFamily.culteryPricePerHead * cutleryAmount;
      if (culteryPriceArtistic) {
        tableOpeningPaying.artisticCutleryTotal = culteryPriceArtistic * artisticCutleryNumber;
        tableOpeningPaying.artisticCutleryNumber = artisticCutleryNumber;
      }
      tableOpeningPaying.storeDiscountAmountCalculated = storeDiscountAmountCalculated;
      if(tableOpeningPaying.offerCupon) this.calculateCupon(tableOpeningPaying, totalToPay);
      if(tableOpeningPaying.discountAmmount) totalToPay = (totalToPay - tableOpeningPaying.discountAmmount);
      tableOpeningPaying.totalToPay = totalToPay;
      tableOpeningPaying.totalToPayWithSurcharge = totalToPay;
      this.calculateTip(tableOpeningPaying, totalToPay);
      tableOpeningPaying.totalPaidByClient = tableOpeningPaying.totalToPayWithPropina;
      propina += tableOpeningPaying.propina;
      if (tableOpeningPaying.surcharge && totalToPay > 0) {
        tableOpeningPaying.totalPaidByClient += tableOpeningPaying.surcharge;
        tableOpeningPaying.totalToPayWithSurcharge += tableOpeningPaying.surcharge;
      }
      if (tableOpeningPaying.discounts) {
        for (let discount of tableOpeningPaying.discounts) {
          tableOpeningPaying.totalPaidByClient -= discount.Amount;
          if (discount.Type == 1) {
            tableOpeningPaying.totalToPayWithSurcharge -= discount.Amount;
          }
        }
      }
      tableOpeningPaying.totalPaidByClient = this.commonCodeProvider.roundNumberTwoDecimals(tableOpeningPaying.totalPaidByClient);
      totalPaidByClient += tableOpeningPaying.totalPaidByClient;
    }
    family.discountAmmount = 0;
    for (let tableOpening of family.tableOpenings) {
      if (!tableOpening.paidByOther && !tableOpening.payingForAll) {
        totalToPay += this.calculateTotalToPay(tableOpening);
        tableOpening.propina ? totalToPayWithPropina += tableOpening.totalToPayWithPropina : totalToPayWithPropina += tableOpening.totalToPay;
        totalPaidByClient += tableOpening.totalPaidByClient ? tableOpening.totalPaidByClient : tableOpening.totalToPayWithPropina;
        totalToPayWithSurcharge += tableOpening.totalToPayWithSurcharge;
        propina += tableOpening.propina;
      }
      if (tableOpening.discountAmmount > 0) { family.discountAmmount = tableOpening.discountAmmount; }
    }
    family.totalToPayWithPropina = totalToPayWithPropina;
    family.totalToPay = totalToPay;
    family.totalPaidByClient = this.commonCodeProvider.roundNumberTwoDecimals(totalPaidByClient);
    family.totalToPayWithSurcharge = this.commonCodeProvider.roundNumberTwoDecimals(totalToPayWithSurcharge);
    family.propina = this.commonCodeProvider.roundNumberTwoDecimals(propina);
  }

  evaluateCulteryInFamily(family: TableOpeningFamily, tableOpening?) {
    let tablesPaid = 0;
    let tablesPaidArtisticCount = 0;
    let remainingToPay = family.tableOpenings.length;
    family.tableOpenings.forEach(to => {
      if (to.id != this.currentTableOpening.id && (to.closed || to.isPayingFlow || to.confirmationCash || to.paymentId)) {
        tablesPaid += this.commonCodeProvider.numExists(to.culteryPriceAmount) ? to.culteryPriceAmount : 1;
        remainingToPay--;
        if (this.commonCodeProvider.numExists(family.artisticCutleryNumber) && family.artisticCutleryNumber > 0) tablesPaidArtisticCount += to.artisticCutleryNumber;
      } else if (to.id != this.currentTableOpening.id && (!to.orders || to.orders.length <= 0)) {
        remainingToPay--;
      }
    });
    for (let to of family.tableOpenings) {
      if ((to.id == this.currentTableOpening.id || (!to.closed && !to.isPayingFlow && !to.confirmationCash && !to.paymentId) && to.orders && to.orders.length > 0)) {
        if (family.storeDiscountAmount) to.storeDiscountAmount = family.storeDiscountAmount;
        if ((family.cutlery - tablesPaid) > 0) {
          to.culteryPriceAmount = (family.cutlery && family.cutlery > 0) ? this.commonCodeProvider.roundNumberTwoDecimals((family.cutlery - tablesPaid) / remainingToPay) : 0;
          if (tableOpening && to.id == tableOpening.id) {
            tableOpening.culteryPriceAmount = to.culteryPriceAmount;
          }
        } else {
          to.culteryPriceAmount = 0;
        }
        if ((family.artisticCutleryNumber - tablesPaidArtisticCount) > 0) {
          to.artisticCutleryNumber = (family.artisticCutleryNumber && family.artisticCutleryNumber > 0) ? this.commonCodeProvider.roundNumberTwoDecimals((family.artisticCutleryNumber - tablesPaidArtisticCount) / remainingToPay) : 0;
          if (tableOpening && to.id == tableOpening.id) {
            tableOpening.artisticCutleryNumber = to.artisticCutleryNumber;
          }
        } else {
          to.artisticCutleryNumber = 0;
        }
      } else if (!to.closed && to.orders && to.orders.length == 0) {
        to.artisticCutleryNumber = 0;
        to.culteryPriceAmount = 0;
      }
    }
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

  getMultipleTableFamilyFromIdQuery(ids) {
    let tfs = [];
    let tf;
    const db = firebase.firestore();
    const collection = db.collection('tableOpeningFamily');
    let query = collection.where('id', 'in', ids);
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          tf = doc.data()
          tf.id = doc.id;
          tfs.push(tf)
        });
        resolve(tfs);
      })
    })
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

  findTableByCode(numberId: number, storeId: string) {
    return new Promise<any>((resolve, reject) => {
      this.storeProvider.getStoreById(storeId).then(store => {
        this.storeProvider.setCurrentStore(store);
        this.events.publish('foundTableToOpenQR', this.storeProvider.findTableInStoreById(numberId, store));
        resolve(null);
      }, err => {
        reject(err);
      });
    });
  }

  getTableByQRCode(code: string, storeId) {
    return new Promise<any>((resolve, reject) => {
      this.findTableByCode(Number(code), storeId).then(res => {
        resolve(null);
      }, err => {
        reject(err);
      })
    });
  }

  getJoinTableByCode(tableFamilyCode, tableCode) {
    return new Promise<any>((resolve, reject) => {
      this.getTableFamilyFromIdQuery(tableFamilyCode).then(res => {
        let fam: any = res;
        this.currentTableFamily = fam;
        this.findTableByCode(Number(tableCode), fam.storeId).then(res => {
          resolve(null);
        }, err => {
          reject(err);
        });
      }, err => {
        reject(err);
      });
    });
  }

  getTableByShortCode(code: string) {
    return this.returnTableFamilyByCode(code).then(tFamilies => {
      let tableFamily: any = tFamilies[0];
      if (tableFamily) {
        this.currentTableFamily = tableFamily;
        this.findTableByCode(tableFamily.tableNumberId, tableFamily.storeId);
      } else {
        this.events.publish('foundTableToOpenQR', null);
      }
    }).catch(err => {
      throw err;
    })
  }

  getTableOpeningFromFamily() {
    let found = null;
    if (this.currentTableFamily) {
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

  registerTableOpeningAndFamily(tableOpening, tableOpeningFamily, bookId?, openingObservations?) {
    //If Family exists update it, if not create it
    if (tableOpeningFamily) {
      return this.generalProvider.getServerTime().then(time => {
        return this.generalProvider.getServerIncremental().then(incremental => {
          return this.transactionUpdateFamilyWithNewTableOpening(tableOpeningFamily, tableOpening, time, incremental, openingObservations, bookId ? bookId : null).then(() => {
            this.initializeAndAddNotification();
          });
        });
      });
    } else {
      if (bookId) {
        return this.orderProvider.getBookingOrders(bookId).then(res => {
          return this.registerNewFamily(tableOpening, bookId, openingObservations, res ? this.checkIfActiveBookingOrders(res) : false);
        });
      } else {
        return this.registerNewFamily(tableOpening, bookId, openingObservations, false);
      }
    }
  }

  registerNewFamily(tableOpening, bookId, openingObservations, hasActiveBookOrders) {
    return this.transactionRegisterTableOpeningFamily(tableOpening, bookId ? bookId : null, openingObservations ? openingObservations : null, hasActiveBookOrders).then(res => {
      this.initializeAndAddNotification();
      this.notificationProvider.addSoundNotification(tableOpening.storeId, Enums.SoundNotificationType.TABLE_OPENED, null, tableOpening.tableNumber);
      try {
        this.checkSoft(tableOpening)
      } catch (err) {
        throw err;
      }
    })
  }

  initializeAndAddNotification() {
    this.adminNotificationBadgesProvider.addNotificationTableActivity(this.currentTableFamily.storeId);
    this.InitializeSubscriptionToTableOpeningFamily(this.currentTableFamily.id);
  }

  checkSoft(tableOpening) {
    this.storeProvider.getStoreById(tableOpening.storeId).then((store: Store) => {
      this.srIntegrationProvider.openTable(store, tableOpening);
    }, err => {
      throw err;
    });
  }

  private returnTableFamilyByCode(code) {
    let tf;
    let tfs = [];
    const db = firebase.firestore();
    const collection = db.collection('tableOpeningFamily');
    let query = collection.where('closed', '==', false).where('shortCode', '==', code);
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        if (snapshot && !snapshot.empty) {
          snapshot.forEach(doc => {
            tf = doc.data();
            tf.id = doc.id;
            tfs.push(tf);
          });
          resolve(tfs);
        } else {
          reject(ERROR_INVALID_CODE_NOT_EXISTS)
        }
      });
    });
  }

  setFirsTimeHeard(value) {
    this.tableOpeningFamilyFirstTimeHeard = value;
  }

  async setTableOpeningAddTotalToPay(tableOpening: TableOpening, totalToPay: number, itemMessage: string, culteryPrice, orders) {
    return this.transactionUpdateTableOpeningTotalAndMessage(tableOpening, totalToPay, itemMessage, orders);
  }
  //TRANSACTIONS

  transactionPayAll(tableOpening, paid) {
    return firebase.firestore().runTransaction(t => {
      const documentReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + this.currentTableFamily.id);
      return t.get(documentReference.ref)
        .then(doc => {
          let family = doc.data();
          family.tableOpenings.forEach(to => {
            if (to.id != tableOpening.id && to.payingForAll) {
              throw to.userName + ERROR_PAY_FOR_ALL_ALREADY_PAYING;
            }
            to.paidByOther = to.id != tableOpening.id && !to.isPayingFlow && !to.confirmationCash && !to.paymentId && paid;
            to.payingForAll = to.id == tableOpening.id && paid;
          });
          return t.update(documentReference.ref, {
            tableOpenings: family.tableOpenings,
          })
        });
    });
  }

  transactionIsOnPayPage(tableOpening, paying, fam?) {
    return firebase.firestore().runTransaction(t => {
      let id;
      if (this.currentTableFamily) {
        id = this.currentTableFamily.id;
      } else if (fam) {
        id = fam.id;
      }
      const documentReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + id);
      return t.get(documentReference.ref)
        .then(async doc => {
          let family = doc.data();
          let someonePayingForAll = false;
          let tToChange;

          family.tableOpenings.forEach(t => {
            if (t.id != tableOpening.id && t.payingForAll && !t.closed) someonePayingForAll = true;
            if (t.id == tableOpening.id) {
              tToChange = t;
              t.isPayingFlow = paying;
              t.paidByOther = false;
              this.calculateTotalToPayFamily(family, null);
            }
          });
          if (!paying && !tToChange.closed && someonePayingForAll) {
            tToChange.paidByOther = true;
          }
          return t.update(documentReference.ref, {
            discountAmmount: family.discountAmmount,
            tableOpenings: family.tableOpenings
          })
        });
    });
  }

  transactionConfirmationCash(tableOpening, orders, isPOS?: boolean) {
    return firebase.firestore().runTransaction(t => {
      const documentReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + this.currentTableFamily.id);
      return t.get(documentReference.ref)
        .then(doc => {
          let family = doc.data();
          let posPay = false;
          if (isPOS) { posPay = true; }
          family.tableOpenings = family.tableOpenings.filter(to => {
            return to.id != tableOpening.id;
          });
          family.tableOpenings.push(tableOpening);
          this.orderProvider.loadOrdersFamily(family, orders);
          family.tableOpenings.forEach(to => {
            if (to.id == tableOpening.id) {
              to.confirmationCash = true;
              to.cashPaymentConfirmed = false;
              to.payWithPOS = posPay;
              to.paidByOther = false;
              this.calculateTotalToPayFamily(family, null)
            }
          });
          return t.update(documentReference.ref, {
            discountAmmount: family.discountAmmount,
            tableOpenings: family.tableOpenings,
            totalToPay: family.totalToPay,
            totalToPayWithPropina: family.totalToPayWithPropina,
            totalPaidByClient: family.totalPaidByClient,
            propina: family.propina
          });
        }).then(t => {
          let confirmReference = this.afs.collection('cashConfirmations/' + this.currentTableFamily.storeId + '/cashConfirmations').ref.doc();
          let posPay = false;
          if (isPOS) { posPay = true; }
          return t.set(confirmReference, {
            tableOpeningFamilyId: this.currentTableFamily.id,
            userId: this.currentTableOpening.userId,
            pending: true,
            storeId: this.currentTableFamily.storeId,
            tableNumber: this.currentTableFamily.tableNumberId,
            tableNumberToShow: this.currentTableFamily.tableNumberToShow ? this.currentTableFamily.tableNumberToShow : this.currentTableFamily.tableNumberId,
            isPOS: posPay
          })
        })
    });
  }

  async transactionCloseTableOpening(paymentId, tableOpening, orders, allPaid?) {
    // running the transaction
    const incre = await this.generalProvider.getServerIncremental();
    const time = await this.generalProvider.getServerTime();
    const documentReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + this.currentTableFamily.id);

    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref).then(doc => {
        let mom = moment(time, 'YYYY-MM-DD HH:mm');
        let closedAt = mom.format("DD-MM-YYYY HH:mm");
        let name;
        let family = doc.data();
        this.orderProvider.loadOrdersFamily(family, orders);
        let changeHost = this.istHost();
        name = tableOpening.userName ? this.commonCodeProvider.capitalize(tableOpening.userName) : ' un usuario';
        let message;
        allPaid ? message = mom.format('HH:mm') + ' ' + name + ' ha pagado por todos.' : message = mom.format('HH:mm') + ' ' + name + ' ha cerrado su mesa.';
        this.currentTableFamily.activityLog.push({
          date: Date.now(),
          message: message,
          type: "paidLeft"
        });
        family.tableOpenings = family.tableOpenings.filter(to => {
          return to.id != tableOpening.id;
        })
        family.tableOpenings.push(tableOpening);
        this.calculateTotalToPayFamily(family, null);
        let closed = this.evaluateIfClose(family, tableOpening.userId, tableOpening.payingForAll);
        for (let to of family.tableOpenings) {
          if (to.userId == tableOpening.userId) {
            to.closed = true;
            to.closedAt = closedAt;
            to.paymentId = paymentId;
          } else if (to.userId != tableOpening.userId) {
            if (allPaid) {
              to.closed = to.closed || to.paidByOther;
              to.closedAt = closedAt;
              to.paymentId = paymentId;
            }
            if (changeHost && !to.closed) family.hostUserId = to.userId;
          }
        }
        if (closed) {
          family.closedAt = closedAt;
          family.closed = closed;
        }
        family.updatedAt = incre;
        let data = JSON.parse(JSON.stringify(family));
        if (closed) {
          const storeReference = this.afs.doc<Store>('stores/' + family.storeId);
          return t.get(storeReference.ref).then(doc => {
            let storeT = doc.data();
            let table = storeT.tables.find(t => {
              return t.numberId == family.tableNumberId;
            });
            table.isBusy = false;
            table.hasMovement = false;
            table.hasWaiter = false;
            return t.update(storeReference.ref, {
              tables: storeT.tables,
            });
          }).then(t => {
            t.update(documentReference.ref, data);
            return family;
          })
        } else {
          t.update(documentReference.ref, data);
          return family;
        }
      });
    });
  }

  evaluateIfClose(family, userId, paidForAll) {
    let closed = true;
    for (let to of family.tableOpenings) {
      closed = closed && (to.userId == userId || to.closed || (paidForAll && to.paidByOther) || !to.orders || to.orders.length == 0);
    }
    return closed;
  }

  transactionUpdateTableOpeningTotalAndMessage(tableOpening: TableOpening, totalToPay, itemMessage: string, orders) {
    // running the transaction
    return this.generalProvider.getServerIncremental().then(incre => {
      const documentReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + this.currentTableFamily.id);
      return this.generalProvider.getServerTime().then(time => {
        return firebase.firestore().runTransaction(t => {
          return t.get(documentReference.ref)
            .then(doc => {
              let family = doc.data();
              let mom = moment(time, 'YYYY-MM-DD HH:mm');
              let name;
              name = tableOpening.userName ? this.commonCodeProvider.capitalize(tableOpening.userName) : ' un usuario';
              if (itemMessage) {
                family.activityLog.push({
                  date: Date.now(),
                  message: mom.format('HH:mm') + ' ' + name + ' ha ordenado un/a ' + itemMessage,
                  type: "newOrder"
                });
              }
              tableOpening.totalToPay += totalToPay;
              family.tableOpenings = family.tableOpenings.filter(to => {
                return to.id != tableOpening.id;
              });
              family.tableOpenings.push(tableOpening);
              this.orderProvider.loadOrdersFamily(family, orders);
              this.calculateTotalToPayFamily(family, null);
              family.updatedAt = incre;
              let data = JSON.parse(JSON.stringify(family));
              return t.update(documentReference.ref, data);
            })
        });
      });
    });
  }

  closedTablePush(tableOpening: TableOpening) {
    this.afs.collection<CloseTableConfirmation>('closeTableConfirmations').add({
      tableId: tableOpening.id,
      tableNumber: tableOpening.tableNumber,
      tableNumberToShow: tableOpening.tableNumberToShow ? tableOpening.tableNumberToShow : tableOpening.tableNumber,
      closedAt: tableOpening.closedAt,
      userName: tableOpening.userName,
      dismissed: false,
      storeId: tableOpening.storeId
    });
  }

  // Updates table family with new table opening
  // adds tableFamily reference to the user
  transactionUpdateFamilyWithNewTableOpening(tableOpeningFamily: TableOpeningFamily, tableOpening, time, incremental, openingObservations?, bookId?) {
    return firebase.firestore().runTransaction(t => {
      const documentReference = this.afs.doc<Store>('tableOpeningFamily/' + tableOpeningFamily.id);
      return t.get(documentReference.ref)
        .then(doc => {
          let tableOpeningFamily = doc.data();
          tableOpeningFamily.id = doc.id;
          tableOpeningFamily.tableOpenings = tableOpeningFamily.tableOpenings.filter(to => {
            return (to.userId != tableOpening.userId || to.closed == true);
          });
          if (bookId) tableOpeningFamily.bookingId = bookId;
          tableOpeningFamily.closed = false;
          tableOpening.tableFamilyId = tableOpeningFamily.id;
          tableOpeningFamily.tableOpenings.push(tableOpening);
          tableOpeningFamily.guestQuantity++;
          tableOpeningFamily.newUser = true;
          tableOpeningFamily.activeGuestQuantity++;
          let mom = moment(time, 'YYYY-MM-DD HH:mm');
          let name = tableOpening.userName ? this.commonCodeProvider.capitalize(tableOpening.userName) : ' un nuevo usuario'
          tableOpeningFamily.activityLog.push({
            date: Date.now(),
            message: mom.format('HH:mm') + ' ¡' + name + ' se ha unido a la mesa!',
            type: "newUser"
          });
          if (openingObservations && openingObservations != "") {
            tableOpeningFamily.activityLog.push({
              date: Date.now(),
              message: openingObservations,
              type: "openingObservation"
            });
          }
          let docRef = this.afs.collection('tableOpeningFamily').doc(tableOpeningFamily.id);
          tableOpeningFamily.updatedAt = incremental;
          let data = JSON.parse(JSON.stringify(tableOpeningFamily));
          return t.update(docRef.ref, data)
        }).then(t => {
          let userRef = this.afs.doc<User>('customers/' + tableOpening.userId);
          return t.update(userRef.ref, {
            currentFamilyOpened: tableOpeningFamily.id
          })
        }).then(t => {
          if (bookId) {
            let bookDocRef = this.afs.collection('bookings').doc(bookId);
            return t.update(bookDocRef.ref, {
              bookingState: Enums.bookingStatus.asistida,
              stayConfirmed: true,
              tableFamilyId: tableOpeningFamily.id,
            });
          }
        }).catch(err => {
          throw ERROR_TRANSACTION_CANT_READ_FAMILY;
        });
    }).catch(err => {
      throw err;
    });
  }

  // registers table family with first table opening
  // adds tableFamily reference to the user
  // ocuppies table in the store
  // sets the booking to assisted if necessary
  transactionRegisterTableOpeningFamily(tableOpening: TableOpening, bookId?: string, openingObservations?: string, hasActiveBookOrders?) {
    tableOpening.totalToPay = 0;
    return firebase.firestore().runTransaction(t => {
      const documentReference = this.afs.doc<Store>('stores/' + tableOpening.storeId);
      let docRef = this.afs.collection('tableOpeningFamily').ref.doc();
      let userRef = this.afs.doc<User>('customers/' + tableOpening.userId);
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          let table = store.tables.find(t => {
            return t.numberId == tableOpening.tableNumber;
          });
          if (table.isBusy) {
            throw ERROR_TRANSACTION_TABLE_BUSY
          }
          table.isBusy = true;
          table.hasMovement = true;
          table.hasWaiter = false;
          return t.update(documentReference.ref, {
            tables: store.tables,
          })
        }).then(t => {
          tableOpening.tableFamilyId = docRef.id;
          let tableOpenings = [];
          tableOpenings.push(tableOpening);
          let tableOpeningFamily = new TableOpeningFamily();
          let data = JSON.parse(JSON.stringify(tableOpenings));
          tableOpeningFamily.storeId = tableOpening.storeId;
          if (bookId) {
            tableOpeningFamily.bookingId = bookId;
          }
          tableOpeningFamily.hasActiveBookOrders = hasActiveBookOrders
          tableOpeningFamily.activityLog = new Array<ActivityLog>();
          let mom = this.generalProvider.getCalculatedTime();
          let name = tableOpening.userName ? this.commonCodeProvider.capitalize(tableOpening.userName) : ' un nuevo usuario'
          tableOpeningFamily.activityLog.push({
            date: Date.now(),
            message: mom.format('HH:mm') + ' ¡' + name + ' ha abierto la mesa!',
            type: "newUser"
          });
          if (openingObservations && openingObservations != "") {
            tableOpeningFamily.bookingObservations = openingObservations;
            tableOpeningFamily.activityLog.push({
              date: moment(tableOpening.openedAt, 'YYYY-MM-DD HH:mm').unix(),
              message: openingObservations,
              type: "openingObservation"
            });
          }
          tableOpeningFamily.closed = false;
          tableOpeningFamily.openedAt = tableOpening.openedAt;
          tableOpeningFamily.openedAtNumber = moment(tableOpening.openedAt, 'YYYY-MM-DD HH:mm').unix();
          tableOpeningFamily.hostUserId = tableOpening.userId;
          tableOpeningFamily.tableNumberId = tableOpening.tableNumber;
          tableOpeningFamily.tableNumberToShow = tableOpening.tableNumberToShow;
          tableOpeningFamily.totalToPay = 0;
          tableOpeningFamily.tableOpenings = data;
          tableOpeningFamily.activeGuestQuantity = 1;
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
              stayConfirmed: true,
              tableFamilyId: docRef.id,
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
      if (!this.currentTableFamily.waiterNeeded) this.notificationProvider.addSoundNotification(this.currentTableFamily.storeId, Enums.SoundNotificationType.WAITER_CALLED, null, this.currentTableFamily.tableNumberId);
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

  isSomeonePaying() {
    for (const tableOpening of this.currentTableFamily.tableOpenings) {
      if (tableOpening.paidByOther || tableOpening.payingForAll) return true;
    }
    return false;
  }

  hasConsumption(table: TableOpening) {
    const orders = table.orders;
    if (orders) {
      for (let i = 0; i < orders.length; i++) {
        if (orders[i].status !== Enums.orderStatus.Cancelado) return true;
      }
    }
    return false;
  }
}
