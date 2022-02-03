import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import { TableOpening } from "../../models/tableOpening";
import { PAYMENT_PROVIDER, Store } from '../../models/store';
import { StoreProvider } from "../store/store";
import { Events } from 'ionic-angular';
import moment from 'moment';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { OrderProvider } from '../order/order';
import { ActivityLog } from '../../models/activityLog';
import { CommonCodeProvider } from '../commonCode/commonCode';
import { User } from '../../models/user';
import firebase from 'firebase/app';
import 'firebase/firestore';
import { GeneralProvider } from '../API/general/general';
import { AdminNotificationBadgesProvider } from '../adminNotificationBadges/adminNotificationBadges';
import { LogProvider } from '../log/log';
import * as Enums from '../../providers/enums';
import { SRIntegrationProvider } from '../SRIntegration/SRIntegration';
import { BehaviorSubject, Subscription } from 'rxjs';
import { Order } from '../../models/order';
import {
  ERROR_TRANSACTION_CANT_READ_FAMILY, ERROR_TRANSACTION_TABLE_BUSY,
  ERROR_PAY_FOR_ALL_ALREADY_PAYING, ERROR_INVALID_CODE_NOT_EXISTS, ERROR_TABLE_NOT_EXISTS
} from '../errors';
import { CloseTableConfirmation } from '../../models/closeTableConfirmation';
import { NotificationProvider } from '../notification/notification';
import { Card } from '../../models/card';
import { PaymentProvider } from '../payment/payment';
import { ErrorLog } from '../../models/ErrorLog';
import { OfferCupon } from '../../models/offerCupon';
import { AnalyticsProvider } from '../analytics/analytics';
import { PrintProvider } from '../print/print';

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
  constructor(
      public afs: AngularFirestore, public storeProvider: StoreProvider, public events: Events,
      public orderProvider: OrderProvider, public commonCodeProvider: CommonCodeProvider,
      private paymentProvider: PaymentProvider, public generalProvider: GeneralProvider,
      public notificationProvider: NotificationProvider, public srIntegrationProvider: SRIntegrationProvider,
      public logProvider: LogProvider, public adminNotificationBadgesProvider: AdminNotificationBadgesProvider,
      private analyticsProvider: AnalyticsProvider,
      private printProvider: PrintProvider
  ) {}
  //INITIALIZERS
  init(authData) {
      this.authUser = authData;
      this.userId = authData.uid;
  }
  InitializeSubscriptionToTableOpeningFamily(id) {
      this.subscriptionCurrentTableFamily = this.getTableFamilyFromId(id).subscribe(res => {
          if(res){
            this.currentTableFamily = res;
            this.currentTableOpening = this.getTableOpeningFromFamily();
            this.storeProvider.getStoreById(this.currentTableFamily.storeId).then(res => {
                let aux: any = res;
                if (aux.cutlery && aux.culteryPrice) {
                    this.currentTableFamily.culteryPricePerHead = Number(aux.culteryPrice) || 0;
                } else {
                    this.currentTableFamily.culteryPricePerHead = 0;
                }
            })
        }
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
          if (order.status != Enums.orderStatus.Cancelado && order.status != Enums.orderStatus.Reembolsado) return true;
      }
      return false;
  }
  isBeingPaid(tableOpening: TableOpening, payingTableId: string) {
      return !this.tablePaidOrPaying(tableOpening) || tableOpening.id == payingTableId;
  }
  /**
   * calcultate total order  pay my bill
   * @param data 
   * @returns 
   */
  async calculateTableTotal(data: {
      tableFamily: TableOpeningFamily,
      tableOpening: TableOpening,
      store ? : Store,
      payMethod ? : Enums.PaymentType,
      selectedCard ? : Card,
      cutleryCalculated ? : boolean
  }): Promise<number> {
      try {
          let totalDiscounts=0;
          let [tableFamily, tableOpening] = [data.tableFamily, data.tableOpening];
          //items amounts and cutlery
          let totalToPay: number = this.getItemsAmount(tableOpening);
          if (!data.cutleryCalculated) this.calculateFamilyCutlery(tableFamily);
          totalToPay += this.getTableCutleryTotal(tableOpening);
          
          //order discounts
          if (!tableOpening.payingForAll && !tableOpening.paidByOther) {
              tableOpening.discountByCouponAmount = this.getCouponDiscount(tableOpening.offerCupon, totalToPay);
              if ( tableOpening.discountByCouponAmount) {
                  tableFamily.discountByCouponAmount = tableOpening.discountByCouponAmount;
                  tableFamily.offerCupon = tableOpening.offerCupon;
                  totalDiscounts += tableOpening.discountByCouponAmount;
              }
              if ( tableOpening.discountByCreditAmount) {
                  tableFamily.discountByCreditAmount = tableOpening.discountByCreditAmount;
                  totalDiscounts += tableOpening.discountByCreditAmount;
              }
          }

          /**
           * set total discount order
           */
           tableFamily.discountAmmount = totalDiscounts;
           tableOpening.discountAmmount = totalDiscounts;

           /**
            * subtract discounts from the total
            */
           totalToPay -= totalDiscounts;

          //set totalToPay without tip, fee or discounts
          tableOpening.totalToPay = this.commonCodeProvider.roundNumberTwoDecimals(totalToPay);
          //card discounts
          const discounts = await this.getCardDiscounts(data, totalToPay);
          //check if fee and tip apply
          if (!tableOpening.payingForAll) this.checkFeeAndTip(tableOpening, totalToPay - discounts.clientDiscount);
          //tip
          totalToPay += this.getTip(tableOpening, totalToPay + tableOpening.discountAmmount);
          tableOpening.totalToPayWithPropina = this.commonCodeProvider.roundNumberTwoDecimals(totalToPay);
          //fee
          totalToPay += this.getFee(tableOpening);
          tableOpening.totalPaidByClient = this.commonCodeProvider.roundNumberTwoDecimals(totalToPay - discounts.clientDiscount);
          tableOpening.totalToPayWithSurcharge = this.commonCodeProvider.roundNumberTwoDecimals(totalToPay - discounts.surchargeDiscount);
          return tableOpening.totalPaidByClient;
      } catch (e) {
          this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_CALCULATE_TOTAL);
          if (e) this.logError(e, 'calculateTableTotal CTT123', data.tableOpening);
          throw (null);
      }
  }
  /**
   * calculate total order (Pay for all )
   * @param data 
   * @returns 
   */
  async calculatePayingForAllTotal(data: {
      tableFamily: TableOpeningFamily,
      tableOpening: TableOpening,
      store ? : Store,
      payMethod ? : Enums.PaymentType,
      selectedCard ? : Card
  }): Promise<number> {
      try {
          let totalDiscounts=0;
          let [family, payingTable] = [data.tableFamily, data.tableOpening || data.tableFamily.tableOpenings.find(to => to.payingForAll)];
          let [totalToPay, offerCoupon, credit ] = [0, null, null];
          this.calculateFamilyCutlery(family);
          for (let tableOpening of family.tableOpenings) {
              if (this.isBeingPaid(tableOpening, payingTable.id)) {
                  //items amounts
                  totalToPay += this.getItemsAmount(tableOpening);
                  if (tableOpening.offerCupon) offerCoupon = tableOpening.offerCupon;
                  if (tableOpening.discountByCreditAmount) credit = tableOpening.discountByCreditAmount;
              }
          }
          //cutlery
          totalToPay += this.getTableCutleryTotal(payingTable);
          
          //coupon discount
          if (offerCoupon) {
            family.offerCupon = offerCoupon;
            family.discountByCouponAmount = this.getCouponDiscount(offerCoupon, totalToPay);
            totalDiscounts += family.discountByCouponAmount;
          }
          //credit discount
          if (credit) {
            family.discountByCreditAmount= credit;
            totalDiscounts += family.discountByCreditAmount;
          }
          /**
           * set total discount order
           */
          family.discountAmmount = totalDiscounts;

          /**
           * subtract discounts from the total
           */
          totalToPay -= family.discountAmmount;

          payingTable.discountAmmount = family.discountAmmount;
          //set totalToPay without tip, fee or discounts
          payingTable.totalToPay = this.commonCodeProvider.roundNumberTwoDecimals(totalToPay);
          //card discounts
          const discounts = await this.getCardDiscounts(data, totalToPay);
          //check if fee and tip apply
          this.checkFeeAndTip(payingTable, totalToPay - discounts.clientDiscount);
          //tip
          payingTable.propina = this.getTip(payingTable, totalToPay + family.discountAmmount);
          totalToPay += payingTable.propina;
          payingTable.totalToPayWithPropina = totalToPay;
          //fee
          totalToPay += this.getFee(payingTable);
          payingTable.totalPaidByClient = this.commonCodeProvider.roundNumberTwoDecimals(totalToPay - discounts.clientDiscount);
          payingTable.totalToPayWithSurcharge = this.commonCodeProvider.roundNumberTwoDecimals(totalToPay - discounts.surchargeDiscount);
          this.calculateTableFamilyTotal(family, false);
          return payingTable.totalPaidByClient;
      } catch (e) {
          this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_CALCULATE_TOTAL);
          if (e) this.logError(e, 'calculatePayingForAllTotal CTF466', data.tableOpening);
          throw (null);
      }
  }
  /**
   * calculate total order (pay my bill)
   * @param family 
   * @param calculateCutlery 
   */
  calculateTableFamilyTotal(family: TableOpeningFamily, calculateCutlery: boolean = true) {
      try {
          let [propina, totalToPay, totalToPayWithPropina, totalPaidByClient, totalToPayWithSurcharge] = [0, 0, 0, 0, 0];
          if (calculateCutlery) this.calculateFamilyCutlery(family);
          for (let tableOpening of family.tableOpenings) {
              //sum only paying tables
              if (tableOpening.payingForAll || !tableOpening.paidByOther) {
                  propina += tableOpening.propina;
                  totalToPay += tableOpening.totalToPay;
                  totalToPayWithPropina += tableOpening.totalToPayWithPropina;
                  totalPaidByClient += tableOpening.totalPaidByClient;
                  totalToPayWithSurcharge += tableOpening.totalToPayWithSurcharge;
              }
          }
          family.propina = propina;
          family.totalToPay = totalToPay;
          family.totalToPayWithPropina = totalToPayWithPropina;
          family.totalPaidByClient = totalPaidByClient;
          family.totalToPayWithSurcharge = totalToPayWithSurcharge;
      } catch (e) {
          this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_CALCULATE_TOTAL);
          if (e) this.logError(e, 'calculateTableFamilyTotal CTF456', family);
          throw (null);
      }
  }
  /**
   * get total items order
   * @param tableOpening 
   * @returns 
   */
  getItemsAmount(tableOpening: TableOpening): number {
      if (!tableOpening.orders && !this.currentTableFamily.hasActiveBookOrders) return 0;
      let totalToPay = 0;
      tableOpening.orders.forEach((order: Order) => {
          if (order.items.length> 0 && this.orderTaken(order)) {
              totalToPay = totalToPay + order.items[0].total;
          }
      });
      return totalToPay;
  }
  /**
   * get discount coupon
   * @param offerCoupon 
   * @param totalToPay 
   * @returns 
   */
  getCouponDiscount(offerCoupon: OfferCupon, totalToPay: number): number {
      let discountAmmount = 0;
      if (offerCoupon) {
          if (offerCoupon.discountNumber) {
              discountAmmount = Math.min(totalToPay, offerCoupon.discountNumber);
          } else if (this.commonCodeProvider.isValidPercentage(offerCoupon.discountPercent)) {
              discountAmmount = totalToPay * offerCoupon.discountPercent / 100;
          }
      }
      return discountAmmount;
  }
  /**
   * check if feed is available
   * @param tableOpening 
   * @param totalToPay 
   */
  checkFeeAndTip(tableOpening: TableOpening, totalToPay: number) {
      if (totalToPay<= 0 || tableOpening.paidByOther) {
          tableOpening.surcharge = 0;
          tableOpening.tipAmount = 0;
          tableOpening.tipPercentage = 0;
      }
  }
  /**
   * Get tip amount
   * @param tableOpening 
   * @param totalToPay 
   * @returns 
   */
  getTip(tableOpening: TableOpening, totalToPay: number): number {
      tableOpening.propina = 0;
      if (tableOpening.tipAmount) {
          tableOpening.propina = this.commonCodeProvider.roundNumberTwoDecimals(Number(tableOpening.tipAmount));
      } else if (this.commonCodeProvider.isValidPercentage(tableOpening.tipPercentage)) {
          tableOpening.propina = this.commonCodeProvider.roundNumberTwoDecimals(totalToPay * tableOpening.tipPercentage / 100);
      }
      return tableOpening.propina;
  }
  /**
   * get order fee
   * @param tableOpening 
   * @returns 
   */
  getFee(tableOpening: TableOpening): number {
      return tableOpening.surcharge || 0;
  }
  /**
   * get discount by credit card selected
   * @param data 
   * @param totalToPay 
   * @returns 
   */
  async getCardDiscounts(data: {
      tableFamily: TableOpeningFamily,
      tableOpening: TableOpening,
      store ? : Store,
      payMethod ? : Enums.PaymentType,
      selectedCard ? : Card
  }, totalToPay: number): Promise<{
      clientDiscount: number,
      surchargeDiscount: number
  }> {
      try {
          let [clientDiscount, surchargeDiscount] = [0, 0];
          data.tableOpening.discounts = [];
          if (
              data.payMethod === Enums.PaymentType.TARJETA &&
              data.selectedCard &&
              data.store.paymentProvider == PAYMENT_PROVIDER.GEOPAY
          ) {
              data.tableOpening.discounts = await this.paymentProvider.getDiscounts(
                  totalToPay,
                  data.selectedCard.FirstSixDigits,
                  data.store.id
              );
              if (data.tableOpening.discounts) {
                  for (let discount of data.tableOpening.discounts) {
                      clientDiscount += discount.Amount;
                      if (discount.Type == 1) surchargeDiscount += discount.Amount;
                  }
              }
          }
          return {
              clientDiscount,
              surchargeDiscount
          };
      } catch (e) {
          this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_CALCULATE_TOTAL);
          this.logError(e, 'getCardDiscounts GCD321', data.tableOpening);
          throw (null);
      }
  }
  getTableCutleryTotal(tableOpening: TableOpening): number {
      return Number(tableOpening.cutleryPriceTotal + tableOpening.artisticCutleryTotal);
  }
  setPayingTableCutleryTotal(tableFamily: TableOpeningFamily, payingTable: TableOpening): number {
      let [cutleryPriceTotal, culteryPriceAmount, artisticCutleryTotal, artisticCutleryNumber] = [0, 0, 0, 0];
      for (let tableOpening of tableFamily.tableOpenings) {
          if (this.isBeingPaid(tableOpening, payingTable.id)) {
              if (tableOpening.culteryPriceAmount> 0)
                  cutleryPriceTotal += tableOpening.cutleryPriceTotal;
              if (tableOpening.artisticCutleryNumber> 0)
                  artisticCutleryTotal += tableOpening.artisticCutleryTotal;
              culteryPriceAmount += tableOpening.culteryPriceAmount;
              artisticCutleryNumber += tableOpening.artisticCutleryNumber;
          }
      }
      payingTable.cutleryPriceTotal = this.commonCodeProvider.roundNumberTwoDecimals(cutleryPriceTotal);
      payingTable.culteryPriceAmount = this.commonCodeProvider.roundNumberTwoDecimals(culteryPriceAmount);
      payingTable.artisticCutleryTotal = this.commonCodeProvider.roundNumberTwoDecimals(artisticCutleryTotal);
      payingTable.artisticCutleryNumber = this.commonCodeProvider.roundNumberTwoDecimals(artisticCutleryNumber);
      return payingTable.cutleryPriceTotal + payingTable.artisticCutleryTotal;
  }
  calculateFamilyCutlery(family: TableOpeningFamily) {
      const paidData = this.getPaidCutlery(family);
      this.setFamilyCutlery(family, paidData);
      for (let table of family.tableOpenings) {
          if (!table.closed && table.payingForAll) {
              this.setPayingTableCutleryTotal(family, table);
          }
      }
  }
  getPaidCutlery(family: TableOpeningFamily) {
      let [cutleryPaid, artisticCutleryPaid] = [0, 0];
      let remainingTables = family.tableOpenings.length;
      for (let i = 0; i<family.tableOpenings.length; i++) {
          const table = family.tableOpenings[i];
          if (table.id === this.currentTableOpening.id) continue;
          if (this.tablePaidOrPaying(table)) {
              cutleryPaid += this.commonCodeProvider.numExists(table.culteryPriceAmount) ? table.culteryPriceAmount : 1;
              remainingTables--;
              if (this.commonCodeProvider.numExists(family.artisticCutleryNumber) && family.artisticCutleryNumber) {
                  artisticCutleryPaid += table.artisticCutleryNumber;
              }
          } else if (!this.tableHasOrders(table)) {
              remainingTables--;
          }
      }
      return {
          cutleryPaid,
          artisticCutleryPaid,
          remainingTables
      };
  }
  setFamilyCutlery(
      family: TableOpeningFamily,
      paidData: {
          cutleryPaid: number,
          artisticCutleryPaid: number,
          remainingTables: number
      }) {
      const {
          cutleryPaid,
          artisticCutleryPaid,
          remainingTables
      } = paidData;
      const cutleryQuantity = (family.cutlery - cutleryPaid) / remainingTables;
      const artisticCutleryQuantity = (family.artisticCutleryNumber - artisticCutleryPaid) / remainingTables;
      for (let to of family.tableOpenings) {
          if (!to.closed && !this.tableHasOrders(to)) {
              to.artisticCutleryNumber = 0;
              to.culteryPriceAmount = 0;
              to.cutleryPriceTotal = 0;
              to.artisticCutleryTotal = 0;
          } else if ((to.id == this.currentTableOpening.id || !this.tablePaidOrPaying(to)) && this.tableHasOrders(to)) {
              // if cutlery remaining to pay
              if ((family.cutlery - cutleryPaid)> 0) {
                  to.culteryPriceAmount = this.commonCodeProvider.roundNumberTwoDecimals(cutleryQuantity);
                  to.cutleryPriceTotal = this.commonCodeProvider.roundNumberTwoDecimals(this.currentTableFamily.culteryPricePerHead * cutleryQuantity);
              } else {
                  to.culteryPriceAmount = 0;
                  to.cutleryPriceTotal = 0;
              }
              // if artisticCutlery remaining to pay
              if ((family.artisticCutleryNumber - artisticCutleryPaid)> 0) {
                  to.artisticCutleryNumber = this.commonCodeProvider.roundNumberTwoDecimals(artisticCutleryQuantity);
                  to.artisticCutleryTotal = this.commonCodeProvider.roundNumberTwoDecimals(this.currentTableFamily.artisticCutlery * to.artisticCutleryNumber);
              } else {
                  to.artisticCutleryNumber = 0;
                  to.artisticCutleryTotal = 0;
              }
          }
      }
  }
  tablePaidOrPaying(table: TableOpening) {
      return table.closed || table.isPayingFlow || table.confirmationCash || table.paymentId;
  }
  tableHasOrders(table: TableOpening) {
      return table.orders && table.orders.length;
  }
  destroy() {
      this.userId = "";
  }
  //GETS 
  getCurrent() {
      return this.afs.doc<User> ('customers/' + this.authUser.uid).valueChanges();
  }
  getTableFamilyFromId(id: string) {
      return this.afs.doc<TableOpeningFamily> ('tableOpeningFamily/' + id).valueChanges();
  }
  getTableFamilyFromIdQuery(id: string) {
      let tf;
      const db = firebase.firestore();
      const document = db.doc('tableOpeningFamily/' + id);
      return new Promise((resolve, reject) => {
          document.get().then(doc => {
              tf = doc.data();
              if (tf) {
                  tf.id = doc.id;
                  resolve(tf);
              } else {
                  reject(ERROR_TABLE_NOT_EXISTS);
              }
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
              if (snapshot.empty) {
                  reject();
              } else {
                  snapshot.forEach(doc => {
                      tf = doc.data()
                      tf.id = doc.id;
                      tfs.push(tf)
                  });
                  resolve(tfs);
              }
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
      return new Promise<any> ((resolve, reject) => {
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
      return new Promise<any> ((resolve, reject) => {
          this.findTableByCode(Number(code), storeId).then(() => {
              resolve(null);
          }, err => {
              reject(err);
          })
      });
  }
  getJoinTableByCode(tableFamilyCode, tableCode) {
      return new Promise<any> ((resolve, reject) => {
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
          }).catch(err => {
              reject(err);
          })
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
                  return a.openedAt> b.openedAt
              })[0];
          }
      }
      return found;
  }
  getUserId() {
      return this.userId;
  }
  isHost() {
      return this.currentTableFamily.hostUserId == this.userId;
  }
  orderTaken(order: Order) {
      return order.status == Enums.orderStatus.Servido || order.status == Enums.orderStatus.Preparando;
  }
  async registerTableOpeningAndFamily(tableOpening, tableOpeningFamily, bookId ? , openingObservations ? , waiter ? ) {
      //If Family exists update it, if not create it
      if (tableOpeningFamily) {
          const time = this.generalProvider.serverTime;
          const incremental = await this.generalProvider.getServerIncremental();
          await this.transactionUpdateFamilyWithNewTableOpening(
              tableOpeningFamily,
              tableOpening,
              time,
              incremental,
              openingObservations,
              bookId ? bookId : null
          );
          this.initializeAndAddNotification();
      } else {
          const orders = bookId ? await this.orderProvider.getBookingOrders(bookId) : null;
          return this.registerNewFamily(
              tableOpening,
              bookId,
              openingObservations,
              orders ? this.checkIfActiveBookingOrders(orders) : false,
              waiter ? waiter : null
          );
      }
  }
  registerNewFamily(tableOpening, bookId, openingObservations, hasActiveBookOrders, waiter ? ) {
      return this.transactionRegisterTableOpeningFamily(tableOpening, bookId ? bookId : null, openingObservations ? openingObservations : null, hasActiveBookOrders, waiter ? waiter : null).then(res => {
          this.initializeAndAddNotification();
          this.notificationProvider.addSoundNotification(tableOpening.storeId, Enums.SoundNotificationType.TABLE_OPENED, null, tableOpening.tableNumberToShow ? tableOpening.tableNumberToShow : tableOpening.tableNumber);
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
  //TRANSACTIONS
  transactionPayAll(tableOpening, paid) {
      return firebase.firestore().runTransaction(t => {
          const documentReference = this.afs.doc<TableOpeningFamily> ('tableOpeningFamily/' + this.currentTableFamily.id);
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
  transactionIsOnPayPage(tableOpening, paying, fam ? ) {
      return firebase.firestore().runTransaction(t => {
          let id;
          if (this.currentTableFamily) {
              id = this.currentTableFamily.id;
          } else if (fam) {
              id = fam.id;
          }
          const documentReference = this.afs.doc<TableOpeningFamily> ('tableOpeningFamily/' + id);
          return t.get(documentReference.ref)
              .then(doc => {
                  let family = doc.data();
                  let someonePayingForAll = false;
                  let tToChange;
                  for (let i = 0; i<family.tableOpenings.length; i++) {
                      const t = family.tableOpenings[i];
                      if (t.id != tableOpening.id && t.payingForAll && !t.closed) someonePayingForAll = true;
                      if (t.id == tableOpening.id) {
                          tToChange = t;
                          t.isPayingFlow = paying;
                          t.paidByOther = false;
                      }
                  }
                  if (!paying && !tToChange.closed && someonePayingForAll) {
                      tToChange.paidByOther = true;
                  }
                  this.calculateTableFamilyTotal(family);
                  return t.update(documentReference.ref, {
                      discountAmmount: family.discountAmmount || tableOpening.discountAmmount || 0,
                      tableOpenings: family.tableOpenings
                  })
              });
      });
  }
  async transactionConfirmationCash(tableOpening, orders, isPOS ? : boolean) {
      return firebase.firestore().runTransaction(t => {
          const documentReference = this.afs.doc<TableOpeningFamily> ('tableOpeningFamily/' + this.currentTableFamily.id);
          return t.get(documentReference.ref)
              .then(async doc => {
                  let family = doc.data();
                  let posPay = false;
                  if (isPOS) {
                      posPay = true;
                  }
                  family.tableOpenings = family.tableOpenings.filter(to => {
                      return to.id != tableOpening.id;
                  });
                  family.tableOpenings.push(tableOpening);
                  this.orderProvider.loadOrdersFamily(family, orders);
                  for (let i = 0; i<family.tableOpenings.length; i++) {
                      const to: TableOpening = family.tableOpenings[i];
                      if (to.id == tableOpening.id) {
                          to.confirmationCash = true;
                          to.cashPaymentConfirmed = false;
                          to.payWithPOS = posPay;
                          to.paidByOther = false;
                      }
                  }
                  this.calculateTableFamilyTotal(family);
                  return t.update(documentReference.ref, {
                      discountAmmount: family.discountAmmount || tableOpening.discountAmmount || 0,
                      tableOpenings: family.tableOpenings,
                      totalToPay: family.totalToPay,
                      totalToPayWithPropina: family.totalToPayWithPropina,
                      totalPaidByClient: family.totalPaidByClient,
                      totalToPayWithSurcharge: family.totalToPayWithSurcharge,
                      propina: family.propina
                  });
              }).then(t => {
                  let confirmReference = this.afs.collection('cashConfirmations/' + this.currentTableFamily.storeId + '/cashConfirmations').ref.doc();
                  let posPay = false;
                  if (isPOS) {
                      posPay = true;
                  }
                  t.set(confirmReference, {
                      tableOpeningFamilyId: this.currentTableFamily.id,
                      userId: this.currentTableOpening.userId,
                      pending: true,
                      storeId: this.currentTableFamily.storeId,
                      tableNumber: this.currentTableFamily.tableNumberId,
                      tableNumberToShow: this.currentTableFamily.tableNumberToShow ? this.currentTableFamily.tableNumberToShow : this.currentTableFamily.tableNumberId,
                      isPOS: posPay
                  });
                  this.printProvider.addPrintingEvent( Enums.PrintEvents.REQUEST_PAYMENT,this.currentTableFamily.id,null);
              })
      });
  }
  transactionRejectCash(tableOpening, tableOpeningFamily, confirmationCash) {
      return firebase.firestore().runTransaction(t => {
          const documentReference = this.afs.doc<TableOpeningFamily> ('tableOpeningFamily/' + tableOpeningFamily.id);
          return t.get(documentReference.ref)
              .then(doc => {
                  let family = doc.data();
                  let toToModify;
                  let addPaidByOther;
                  family.tableOpenings.forEach(to => {
                      if (to.id == tableOpening.id) {
                          to.confirmationCash = false;
                          to.cashPaymentConfirmed = false;
                          if (to.payWithPOS) to.payWithPOS = false;
                          toToModify = to;
                      } else if (to.payingForAll) {
                          addPaidByOther = true;
                      }
                  });
                  if (addPaidByOther) toToModify.paidByOther = true;
                  return t.update(documentReference.ref, {
                      tableOpenings: family.tableOpenings,
                  })
              }).then(t => {
                  const confirmReference = this.afs.collection('cashConfirmations/' + tableOpeningFamily.storeId + '/cashConfirmations/').doc(confirmationCash.id);
                  return t.delete(confirmReference.ref);
              })
      });
  }
  async transactionCloseTableOpening(paymentId, tableOpening, orders, allPaid ? ) {
      const incre = await this.generalProvider.getServerIncremental();
      const documentReference = this.afs.doc<TableOpeningFamily> ('tableOpeningFamily/' + this.currentTableFamily.id);
      return firebase.firestore().runTransaction(async t => {
          const doc = await t.get(documentReference.ref);
          const serverTime = this.generalProvider.serverTime;
          const hour = moment(serverTime, 'YYYY-MM-DD HH:mm').format('HH:mm');
          const closedAt = moment(serverTime, 'YYYY-MM-DD HH:mm').format("DD-MM-YYYY HH:mm");
          let family = doc.data();
          this.orderProvider.loadOrdersFamily(family, orders);
          const name = tableOpening.userName ?
              this.commonCodeProvider.capitalize(tableOpening.userName) :
              ' un usuario';
          const message = allPaid ?
              `${hour} ${name} ha pagado por todos.` :
              `${hour} ${name} ha cerrado su mesa.`;
          this.currentTableFamily.activityLog.push({
              date: Date.now(),
              message: message,
              type: "paidLeft"
          });
          family.tableOpenings = family.tableOpenings.filter(to => to.id !== tableOpening.id);
          family.tableOpenings.push(tableOpening);
          this.calculateTableFamilyTotal(family);
          const closed = this.evaluateIfClose(family, tableOpening.userId, tableOpening.payingForAll);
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
                  if (this.isHost() && !to.closed) family.hostUserId = to.userId;
              }
          }
          family.updatedAt = incre;
          if (closed) {
              const storeReference = this.afs.doc<Store> ('stores/' + family.storeId);
              return t.get(storeReference.ref).then(doc => {
                  const storeT = doc.data();
                  let table = storeT.tables.find(t => t.numberId === family.tableNumberId);
                  table.isBusy = false;
                  table.hasMovement = false;
                  table.hasWaiter = false;
                  return t.update(storeReference.ref, {
                      tables: storeT.tables,
                  });
              }).then(async t => {
                  family.closedAt = closedAt;
                  family.closed = closed;
                  t.update(documentReference.ref, JSON.parse(JSON.stringify(family)));
                  
                  this.printProvider.addPrintingEvent(Enums.PrintEvents.TABLE_CLOSED, family.id, null);

                  return family;
              })
          } else {
              await t.update(documentReference.ref, JSON.parse(JSON.stringify(family)));
              return family;
          }
      });
  }
  evaluateIfClose(family, userId, paidForAll) {
      let closed = true;
      for (let to of family.tableOpenings) {
          closed = closed && (to.userId == userId || to.closed || (paidForAll && to.paidByOther) || !this.tableHasOrders(to));
      }
      return closed;
  }
  async transactionUpdateTableOpeningTotalAndMessage(tableOpening: TableOpening, totalToPay, itemMessage: string, orders) {
      // running the transaction
      const incre = await this.generalProvider.getServerIncremental();
      const documentReference = this.afs.doc<TableOpeningFamily> ('tableOpeningFamily/' + this.currentTableFamily.id);
      return firebase.firestore().runTransaction(t => {
          return t.get(documentReference.ref).then(doc => {
              let family = doc.data();
              const hour = moment(this.generalProvider.serverTime, 'YYYY-MM-DD HH:mm').format('HH:mm');
              const name = tableOpening.userName ?
                  this.commonCodeProvider.capitalize(tableOpening.userName) :
                  ' un usuario';
              if (itemMessage) {
                  family.activityLog.push({
                      date: Date.now(),
                      message: `${hour} ${name} ha ordenado un/a ${itemMessage}`,
                      type: "newOrder"
                  });
              }
              tableOpening.totalToPay += totalToPay;
              family.tableOpenings = family.tableOpenings.filter(to => to.id !== tableOpening.id);
              family.tableOpenings.push(tableOpening);
              this.orderProvider.loadOrdersFamily(family, orders);
              this.calculateTableFamilyTotal(family);
              family.updatedAt = incre;
              const data = JSON.parse(JSON.stringify(family));
              return t.update(documentReference.ref, data);
          });
      });
  }
  closedTablePush(tableOpening: TableOpening, noOrders ? : boolean, paymentId ? : string) {
      this.afs.collection<CloseTableConfirmation> ('closeTableConfirmations').add({
          tableId: tableOpening.id,
          tableNumber: tableOpening.tableNumber,
          tableNumberToShow: tableOpening.tableNumberToShow ? tableOpening.tableNumberToShow : tableOpening.tableNumber,
          closedAt: tableOpening.closedAt,
          userName: tableOpening.userName,
          dismissed: false,
          paymentId: paymentId ? paymentId : null,
          noOrders: noOrders ? noOrders : false,
          storeId: tableOpening.storeId
      });
  }
  // Updates table family with new table opening
  // adds tableFamily reference to the user
  transactionUpdateFamilyWithNewTableOpening(tableOpeningFamily: TableOpeningFamily, tableOpening, time, incremental, openingObservations ? , bookId ? ) {
      return firebase.firestore().runTransaction(t => {
          const documentReference = this.afs.doc<Store> ('tableOpeningFamily/' + tableOpeningFamily.id);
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
                  let userRef = this.afs.doc<User> ('customers/' + tableOpening.userId);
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
  async transactionRegisterTableOpeningFamily(tableOpening: TableOpening, bookId ? : string, openingObservations ? : string, hasActiveBookOrders ? , waiter ? ) {
      tableOpening.totalToPay = 0;
      return firebase.firestore().runTransaction(t => {
          const documentReference = this.afs.doc<Store> ('stores/' + tableOpening.storeId);
          let docRef = this.afs.collection('tableOpeningFamily').ref.doc();
          let userRef = this.afs.doc<User> ('customers/' + tableOpening.userId);
          return t.get(documentReference.ref)
              .then(async doc => {
                  let store = doc.data();
                  let table = store.tables.find(t => {
                      return t.numberId == tableOpening.tableNumber;
                  });
                  if (table.isBusy) {
                      throw ERROR_TRANSACTION_TABLE_BUSY
                  }
                  table.isBusy = true;
                  table.hasMovement = true;
                  table.hasWaiter = waiter ? true : false;
                  await t.update(documentReference.ref, {
                      tables: store.tables,
                  })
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
                  tableOpeningFamily.activityLog = new Array<ActivityLog> ();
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
                  tableOpeningFamily.waiter = waiter ? waiter : null;
                  let data2 = JSON.parse(JSON.stringify(tableOpeningFamily));
                  this.currentTableFamily = tableOpeningFamily;
                  await t.set(docRef, data2);
                  await t.update(userRef.ref, {
                      currentFamilyOpened: docRef.id,
                  });
                  this.printProvider.addPrintingEvent(Enums.PrintEvents.TABLE_OPENED, docRef.id, null);
                  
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
          const documentReference = this.afs.doc<Store> ('tableOpeningFamily/' + this.currentTableFamily.id);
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
          if (!this.currentTableFamily.waiterNeeded) this.notificationProvider.addSoundNotification(this.currentTableFamily.storeId, Enums.SoundNotificationType.WAITER_CALLED, null, this.currentTableFamily.tableNumberToShow ? this.currentTableFamily.tableNumberToShow : this.currentTableFamily.tableNumberId);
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
  async hasConsumption(table: TableOpening): Promise<boolean> {
      const totalToPay = await this.calculateTableTotal({
          tableFamily: this.currentTableFamily,
          tableOpening: table,
      });
      return Boolean(totalToPay> 0 || (table.offerCupon && table.discountAmmount) || this.zeroOrdersPayment(table, this.currentTableFamily));
  }
  zeroOrdersPayment(payingTable: TableOpening, tableFamily: TableOpeningFamily): boolean {
      const tables: TableOpening[] = payingTable.payingForAll ?
          tableFamily.tableOpenings.filter(table => !table.closed) : [payingTable];
      for (const tableOpening of tables) {
          if (this.getItemsAmount(tableOpening)> 0) return false;
          for (const order of tableOpening.orders) {
              if (order.status !== Enums.orderStatus.Cancelado && order.status !== Enums.orderStatus.Reembolsado) return true;
          }
      }
      return false;
  }
  async updateOrdersTransaction(tableOpeningId: string, tableFamilyId: string) {
      const docRefFam = this.afs.doc<TableOpeningFamily> ('tableOpeningFamily/' + tableFamilyId);
      return firebase.firestore().runTransaction(async t => {
          const docFam = await t.get(docRefFam.ref);
          let tableOpeningFamily = docFam.data();
          const orders: Order[] = await this.orderProvider.getAllFamilyOrdersQuery(tableFamilyId);
          for (const table of tableOpeningFamily.tableOpenings) {
              if (table.id === tableOpeningId) {
                  table.orders = [];
                  for (const order of orders) {
                      if (order.tableOpeningId === table.id) table.orders.push(order);
                  }
              }
          }
          const docRef = this.afs.collection('tableOpeningFamily').doc(tableOpeningFamily.id);
          const data = JSON.parse(JSON.stringify(tableOpeningFamily));
          return t.update(docRef.ref, data);
      }).catch(err => {
          this.logError(err, 'updateOrdersTransaction', tableFamilyId);
      });
  }
  logError(e: any, functionName: string, data: any) {
      const error: ErrorLog = {
          error: e,
          extraData: JSON.stringify(data),
          userId: this.user ? this.user.email : null,
          page: "TableProvider",
          function: functionName,
          module: "mobileApp"
      }
      this.logProvider.addError(error)
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
  }
}