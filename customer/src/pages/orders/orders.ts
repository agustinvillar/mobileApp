import { PaymentProvider } from './../../providers/payment/payment';
import { Component } from '@angular/core';
import { OrderProvider } from "../../providers/order/order";
import { Order } from "../../models/order";
import { MenuController, NavParams, Events, NavController, Platform } from 'ionic-angular';
import { Subscription } from 'rxjs';
import * as Enums from '../../providers/enums';
import { SwalProvider } from '../../providers/swal/swal';
import moment from 'moment';
import { LoadingProvider } from '../../providers/loading/loading';
import { TableProvider } from '../../providers/table/table';
import { ModalReceiptDetailsPage } from '../modalReceiptDetails/modalReceiptDetails';
import { Bookings } from '../../models/bookings';
import { CategoriesPage } from '../categories/categories';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { TAKEAWAY_CANCEL_GRACE, TAKEAWAY_CANCEL_LIMIT, BOOKING_ORDER_CANCEL_LIMIT, DEFAULT_STORE_LOGO } from '../../providers/constants';
import { GeneralProvider } from '../../providers/API/general/general';
import { AdminNotificationBadgesProvider } from '../../providers/adminNotificationBadges/adminNotificationBadges';
import { BookingProvider } from '../../providers/booking/booking';
import { ERROR_BOOKING_WAS_CANCELED, ERROR_NO_PAYMENT_PROVIDER } from '../../providers/errors';
import { LandingPage } from '../landing/landing';
import { Payment } from '../../models/payment';
import { ItemProvider } from '../../providers/item/item';
import { TakeAwayOpeningProvider } from '../../providers/takeAway/takeAway';
import { ReviewStorePage } from '../reviewStore/reviewStore';
import { NotificationProvider } from '../../providers/notification/notification';
import { SRIntegrationProvider } from '../../providers/SRIntegration/SRIntegration';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { PricesProvider } from '../../providers/prices/prices';


@Component({
  selector: 'page-orders',
  templateUrl: 'orders.html',
})
export class OrdersPage {
  readonly DEFAULT_STORE_LOGO: string = DEFAULT_STORE_LOGO;

  public orders: Array<Order>;
  public filteredOrders: Array<Order>;
  public filteredTakeAwayOrders: Array<Order>;
  public filteredTableOrders: Array<Order>;
  payments: Payment[];
  ordersSub: Subscription;
  orderDiff: any;
  orderStatus = Enums.orderStatus;
  orderTypes = Enums.orderType;
  orderTime: any;
  timeNow: any;
  readonly filters = {
    takeAway: 'takeAway',
    restaurant: 'restaurant'
  };
  orderFilter: string = this.filters.takeAway;
  shownDescriptions: Array<string> = [];
  isTable: boolean = false;
  isBooking: boolean = false;
  booking: Bookings;
  store: Store;
  canCancelInterval: any;
  bookingSubscription: Subscription;
  reviewed: boolean;
  canAddCheck: boolean = true;


  constructor(
    public orderProvider: OrderProvider, public menuCtrl: MenuController, public navCtrl: NavController,
    public navParams: NavParams, public loadingProvider: LoadingProvider, public events: Events,
    public platform: Platform, private swalProvider: SwalProvider, public tableProvider: TableProvider,
    private paymentProvider: PaymentProvider, public nav: NavController, public storeProvider: StoreProvider,
    public commonCodeProvider: CommonCodeProvider, public generalProvider: GeneralProvider,
    public adminNotificationBadgesProvider: AdminNotificationBadgesProvider, public bookingProvider: BookingProvider,
    public takeAwayProvider: TakeAwayOpeningProvider, public notificationProvider: NotificationProvider,
    public itemProvider: ItemProvider, public srIntegrationProvider: SRIntegrationProvider,
    private analyticsProvider: AnalyticsProvider, public priceServ: PricesProvider
  ) {
    this.store = this.navParams.get('store');
    this.booking = this.navParams.get('booking');
    this.analyticsProvider.trackPage(Enums.Views.ORDERS_HISTORY);
    this.payments = this.paymentProvider.getAll();
    this.ordersSub = this.orderProvider.ordersSubject.subscribe(async res => {
      this.orders = res;
      this.getAmountsFromPayments();
      this.filterAllOrders();
      if (this.booking) {
        this.isBooking = true;
        this.store = await this.storeProvider.getStoreAsync(this.store.id);
        if (this.store.paymentProvider) {
          this.canAddCheck = false;
        } else {
          this.swalProvider.showGeneric({
            title: ERROR_NO_PAYMENT_PROVIDER,
            type: 'error',
            options: {
              'showConfirmButton': true,
              'showCancelButton': false,
              'confirmButtonText': 'ok',
              'allowOutsideClick': false,
              'allowEscapeKey': false
            }
          });
          this.nav.pop();
        }
        this.filterBookingOrders();
        this.bookingSubscription = this.bookingProvider.bookingsSubject.subscribe(res => {
          let books: any = res;
          let found = books.find(b => {
            return this.booking.id == b.id;
          })
          if (found && found.bookingState == Enums.bookingStatus.Cancelada) {
            this.swalProvider.showInfo(ERROR_BOOKING_WAS_CANCELED, 'error');
            this.nav.popToRoot();
          }
        })
      } else {
        let tableFam = this.tableProvider.getCurrentTableOpeningFamily();
        if (tableFam && !tableFam.closed) {
          this.isTable = true;
          this.filteredOrders = this.orderProvider.loadOrdersTable(this.tableProvider.getCurrentTableOpening().id).sort(function (a, b) {
            if (a.orderDate > b.orderDate) { return -1 }
            if (a.orderDate < b.orderDate) { return 1 }
            return 0;
          });
          this.filteredOrders.forEach(order => {
            this.shownDescriptions.push(order.orderNumber);
          });
        } else {
          this.filterOrders();
        }
        this.canCancel();
      }
    });

    //DO CLEAR ON VIEW LEAVE
    this.canCancelInterval = setInterval(() => {
      this.canCancel();
    }, 10000);

  }

  getImageLogos(order, stores) {
    if (order && order.store) {
      if (!order.store.logoImage || order.store.logoImage != "" || order.store.logoImage != DEFAULT_STORE_LOGO) {
        let imageFound = stores.find(sto => {
          return sto.id == order.store.id;
        })
        if (imageFound) {
          imageFound.logoImage ? order.store.logoImage = imageFound.logoImage : order.store.logoImage = DEFAULT_STORE_LOGO;
        }
        else {
          order.store.logoImage = DEFAULT_STORE_LOGO;
        }
      }
    }
  }

  editOrder() {
    this.nav.push(CategoriesPage, { store: this.store, isTakeAway: true, isBooking: true, bookingRef: this.booking.id });
  }

  ionViewWillEnter() {
    this.events.subscribe('menu:closed', () => {
      this.platform.registerBackButtonAction(() => {
        if (this.nav.canGoBack()) {
          this.nav.pop();
        } else {
          this.nav.setRoot(LandingPage)
        }
      });
      let menu = this.menuCtrl.get('myMenu')
      menu.swipeEnable(true);
    });
    this.events.subscribe('menu:opened', () => {
      this.platform.registerBackButtonAction(() => {
        this.menuCtrl.close();
      });
      let menu = this.menuCtrl.get('myMenu')
      menu.swipeEnable(true);
    });
  }

  getPromotionsForItemCategory(categoryId, storeId) {
    let store = this.storeProvider.getStoresFromMemory().find(st => st.id == storeId);
    let cat = store ? store.categoryStore.find(c => c.id == categoryId) : null;
    return cat;
  }

  hasActivePromotion(item) {
    if (item.isExtra) return false;
    let categoryPromos = this.getPromotionsForItemCategory(item.categoryId, item.storeId);
    return (item && item.promotions && item.promotions.activated) || (categoryPromos && categoryPromos.promotions && categoryPromos.promotions.activated);
  }

  hasTAPrice(item) {
    return item.priceTA && item.priceTA > 0;
  }
  hasDiscount(item) {
    return item.priceWithDiscount && item.priceWithDiscount > 0;
  }
  hasTADiscount(item) {
    return item.priceWithDiscountTA && item.priceWithDiscountTA > 0;
  }



  ionViewDidEnter() {
    this.menuCtrl.enable(true);
    let menu = this.menuCtrl.get('myMenu')
    menu.swipeEnable(true);
  }

  goBack() {
    this.navCtrl.pop();
  }

  toggleDescription(orderNumber: string) {
    if (this.showDescription(orderNumber)) {
      this.shownDescriptions = this.shownDescriptions.filter(order => {
        return order !== orderNumber;
      });
    } else {
      this.shownDescriptions.push(orderNumber);
    }
  };
  showDescription(orderNumber: string) {
    return this.shownDescriptions.indexOf(orderNumber) !== -1;
  }

  async filterOrders() {
    let takeAwayLength = this.filteredTakeAwayOrders.length;
    let tableOrdersLength = this.filteredTableOrders.length;
    this.filteredOrders = this.orderFilter == this.filters.takeAway ?
      this.commonCodeProvider.cloneArray(this.filteredTakeAwayOrders).slice(0, takeAwayLength > 10 ? 10 : takeAwayLength) :
      this.commonCodeProvider.cloneArray(this.filteredTableOrders).slice(0, tableOrdersLength > 10 ? 10 : tableOrdersLength);
    await this.loadTableFamilyData(this.filteredOrders);
  }

  doInfinite(infiniteScroll) {
    setTimeout(async () => {
      let takeAwayLength = this.filteredTakeAwayOrders.length;
      let tableOrdersLength = this.filteredTableOrders.length;
      let filterOrderLength = this.filteredOrders.length;
      let newArray;
      if (this.orderFilter == this.filters.takeAway) {
        newArray = this.commonCodeProvider.cloneArray(this.filteredTakeAwayOrders).slice(filterOrderLength, takeAwayLength > (filterOrderLength + 10) ? (filterOrderLength + 10) : takeAwayLength);
      } else {
        newArray = this.commonCodeProvider.cloneArray(this.filteredTableOrders).slice(filterOrderLength, tableOrdersLength > (filterOrderLength + 10) ? (filterOrderLength + 10) : tableOrdersLength);
      }
      this.loadTableFamilyData(newArray).then(res => {
        this.filteredOrders = this.commonCodeProvider.concatArray(this.filteredOrders, newArray);
        infiniteScroll.complete();
      });
    }, 500);
  }


  filterAllOrders() {
    let stores = this.storeProvider.getStoresFromMemory();
    this.canCancel();
    this.canDeleteOrder();
    if (this.orders) {
      this.timeNow = this.generalProvider.getCalculatedTime();
      this.orders = this.orders.sort(function (a, b) {
        if (a.orderDate > b.orderDate) { return -1 }
        if (a.orderDate < b.orderDate) { return 1 }
        return 0;
      });
      this.filteredTakeAwayOrders = this.orders.filter(order => {
        this.getImageLogos(order, stores);
        return order.orderType == this.orderTypes.TakeAway && !order.deleted;
      });
      this.filteredTableOrders = this.orders.filter(order => {
        this.getImageLogos(order, stores);
        return order.orderType != this.orderTypes.TakeAway && !order.deleted;
      });
    }
  }

  getAmountsFromPayments() {
    return new Promise<void>(resolve => {
      this.orders.forEach(order => {
        this.getOrderPayment(order);
      });
      return resolve();
    });
  }

  getOrderPayment(order) {
    const payments = this.payments.filter(p => {
      return p.taOpening ? p.taOpening.id == order.tableOpeningId
        : p.tableOpening.id == order.tableOpeningId;
    });
    if (payments.length == 1) {
      if (order.orderType != Enums.orderType.Mesa) {
        order.total = payments[0].totalToPay;
        if (payments[0].discounts) order.loadDiscounts = payments[0].discounts;
        if (payments[0].surcharge) order.surcharge = payments[0].surcharge;
      }
      return payments[0];
    }
    return null;
  }

  aMonthPassed(order) {
    let orderDate = moment(order.orderDate, 'YYYY-MM-DD HH:mm').format('YYYY-MM-DD HH:mm');
    let now = this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm');
    let duration = moment.duration(moment(now, 'YYYY-MM-DD HH:mm').diff(moment(orderDate, 'YYYY-MM-DD HH:mm'))).asMonths();
    if (duration <= 1) {
      return true;
    }
    return false;
  }

  feedback(order) {
    let subscriptionStore = this.storeProvider.get(order.store.id).subscribe(st => {
      let subscription = this.orderProvider.getOrder(order.id).subscribe(ta => {
        this.nav.push(ReviewStorePage, { store: st, takeAwayOpening: ta, order });
        subscription.unsubscribe();
      });
      subscriptionStore.unsubscribe();
    });

  }

  canCancel() {
    this.timeNow = this.generalProvider.getCalculatedTime();
    if (this.filteredOrders) {
      this.filteredOrders.forEach(order => {
        this.checkTime(order);
      });
      this.orders.forEach(order => {
        this.checkTime(order);
      });
      this.filteredTakeAwayOrders = this.orders.filter(order => {
        return order.orderType == this.orderTypes.TakeAway && !order.deleted;
      });
      this.filteredTableOrders = this.orders.filter(order => {
        return order.orderType != this.orderTypes.TakeAway && !order.deleted;
      });
    }
  }

  checkTime(order) {
    let orderTime = moment(order.orderDate, 'YYYY-MM-DD HH:mm');
    let madeAt = moment(order.madeAt, 'YYYY-MM-DD HH:mm');
    let diffmade = this.timeNow.diff(madeAt, 'minutes');
    if (order.orderType == Enums.orderType.Mesa && diffmade <= 10) {
      order.canCancel = true;
    } else if (order.orderType == Enums.orderType.TakeAway && (diffmade <= TAKEAWAY_CANCEL_GRACE || orderTime.diff(this.timeNow, 'minutes') >= TAKEAWAY_CANCEL_LIMIT)) {
      order.canCancel = true;
    } else if (order.orderType == Enums.orderType.Reserva && orderTime.diff(this.timeNow, 'minutes') >= BOOKING_ORDER_CANCEL_LIMIT) {
      order.canCancel = true;
    } else {
      order.canCancel = false;
    }
  }

  filterBookingOrders() {
    this.filteredOrders = this.orders.filter(order => {
      return order.bookingId == this.booking.id
    });
  }

  async confirmCancelOrder(order: Order) {
    const swal = await this.swalProvider.showGeneric({
      title: '¿Está seguro que quiere cancelar el pedido?',
      type: 'warning',
      options: {
        'showConfirmButton': true,
        'showCancelButton': true,
        'confirmButtonText': 'cancelar pedido',
        'cancelButtonText': 'volver',
        'allowOutsideClick': false,
        'allowEscapeKey': false
      }
    });
    if (swal.value) {
      this.loadingProvider.present('Cancelando pedido...');
      this.cancelOrder(order);
    }
  }

  cancelOrder(order: Order) {
    //DO CHANGES HERE
    if (order.orderType == Enums.orderType.Mesa) {
      this.cancel(order)
    } else if (order.orderType == Enums.orderType.TakeAway) {
      this.takeAwayCancelOrder(order);
    } else {
      //DO CHANGES HERE
      this.bookingCancelOrder(order);
    }
  }

  bookingCancelOrder(order) {
    let today = this.generalProvider.getCalculatedTime();
    if (moment(order.orderDate, 'YYYY-MM-DD HH:mm').diff(today, 'minutes') > BOOKING_ORDER_CANCEL_LIMIT) {
      this.refundAndCancel(order);
    } else {
      this.swalProvider.showInfo('No se puede cancelar la orden estando a menos de ' + BOOKING_ORDER_CANCEL_LIMIT + ' minutos de la resera', 'error');
      this.hideLoader();
    }
  }

  takeAwayCancelOrder(order) {
    this.storeProvider.getStoreById(order.store.id).then(res => {
      this.store = res;
      let today = this.generalProvider.getCalculatedTime();
      let todayday = this.commonCodeProvider.getYesterday(today.day());
      let now = moment(moment(), 'YYYY-MM-DD HH:mm');
      let startMoment;
      let orderDate = moment(order.madeAt, 'YYYY-MM-DD HH:mm');
      if (this.store.daysSchedule[todayday].open24Hours) {
        startMoment = now;
      } else {
        let shift = this.commonCodeProvider.checkShift(this.store, today, false);
        if (!shift.currentOpen || shift.currentOpen <= now && shift.currentCloses >= now) {
          startMoment = now;
        } else if (shift.currentOpen) {
          startMoment = shift.currentOpen;
        }
      }
      if (startMoment.diff(orderDate, 'minutes') < TAKEAWAY_CANCEL_GRACE || moment(order.orderDate, 'YYYY-MM-DD HH:mm').diff(today, 'minutes') > TAKEAWAY_CANCEL_LIMIT) {
        this.refundAndCancel(order);
      } else {
        this.swalProvider.showInfo('El TakeAway solo puede ser cancelado antes de ' + TAKEAWAY_CANCEL_GRACE + ' minutos luego de haber sido creado, o estando anetes de ' + TAKEAWAY_CANCEL_LIMIT + ' minutos de la hora de retirada ', 'error', null);
        this.hideLoader();
      }
    }, err => {
      this.swalProvider.showInfo(err, 'error');
    });
  }


  deleteOrder(order) {
    this.orderProvider.deleteOrder(order.id);
    this.filteredOrders.filter(filteredOrder => { return filteredOrder.id !== order.id; })
  }

  async refundAndCancel(order) {
    try {
      await this.paymentProvider.refundByOrder(order.id);
      await this.cancel(order);
      this.hideLoader();
    } catch (e) {
      this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_ORDER_REFOUND);
      this.hideLoader();
      this.swalProvider.showInfo('No se ha podido cancelar el pedido, intentelo nuevamente.', 'error');
    }
  }

  cancel(order: Order) {
    return this.orderProvider.updateStatus(order.id, Enums.orderStatus.Cancelado, Enums.cancelSource.customer).then(async () => {
      this.store = await this.storeProvider.getStoreById(order.store.id);
      if (order.orderType !== Enums.orderType.Reserva) {
        if (order.orderType === Enums.orderType.Mesa) {
          this.tableProvider.updateOrdersTransaction(order.tableOpeningId, order.tableOpeningFamilyId);
        }
        this.srIntegrationProvider.checkCancelSR(this.store, order);
        this.adminNotificationBadgesProvider.addNotificationOrder(order.store.id, order.orderType);
        this.notificationProvider.addSoundNotification(order.store.id, Enums.SoundNotificationType.CANCELED_ORDER, null, Number(order.address));
      } else {
        const now = moment(this.generalProvider.serverTime, 'YYYY-MM-DD HH:mm');
        const day = this.store.daysSchedule[now.day()];
        const shift = this.storeProvider.getCurrentShift(day);

        const bookingDateString = moment(order.orderDate).format("YYYY-MM-DD");
        const orderMoment = moment(bookingDateString + " " + order.takeAwayHour, "YYYY-MM-DD HH:mm");
        const orderDate = orderMoment.format("YYYY-MM-DD HH:mm");
        if (orderDate <= shift.closes) {
          this.adminNotificationBadgesProvider.addNotificationOrder(this.store.id, order.orderType);
        }
      }
      this.hideLoader();
    });
  }

  canDeleteOrder() {
    this.timeNow = this.generalProvider.getCalculatedTime();
    this.orders.forEach(order => {
      let orderTime = moment(order.orderDate, 'YYYY-MM-DD HH:mm');
      let diff = this.timeNow.diff(orderTime, 'days');
      order.canDelete = diff > 0;
    })
  }

  hideLoader() {
    this.loadingProvider.dismiss();
  }

  ionViewWillLeave() {
    if (this.ordersSub) { this.ordersSub.unsubscribe(); }
    if (this.bookingSubscription) { this.bookingSubscription.unsubscribe() }
    clearInterval(this.canCancelInterval);
    this.events.unsubscribe('menu:closed');
    this.events.unsubscribe('menu:opened');
  }

  seeReceipt(order: Order) {
    let payment = this.getOrderPayment(order);
    if (payment) {
      this.navCtrl.push(ModalReceiptDetailsPage, { payment: payment });
    }
  }

  hasReceipt(order: Order) {
    let payment = this.getOrderPayment(order);
    return (order.orderType == this.orderTypes.Reserva || order.status !== this.orderStatus.Preparando)
      && !order.paidBy
      && !this.isTable && payment
  }

  async loadTableFamilyData(ordersToCheck) {
    let idsToFetch = [];
    let familyUserPayingForAll;
    let orderTableOpening;
    ordersToCheck.forEach(order => {
      if (order.tableOpeningFamilyId) {
        idsToFetch.push(order.tableOpeningFamilyId)
      }
    });
    if (idsToFetch && idsToFetch.length > 0) {
      const tableFamilies: any = await this.tableProvider.getMultipleTableFamilyFromIdQuery(idsToFetch);
      for (let order of ordersToCheck) {
        for (let tf of tableFamilies) {
          if (tf.id == order.tableOpeningFamilyId) {
            for (let i = 0; i < tf.tableOpenings.length; i++) {
              let tableOpening = tf.tableOpenings[i];
              if (tableOpening.id === order.tableOpeningId) {
                orderTableOpening = tableOpening;
                if (!orderTableOpening.paidByOther) break;
              } else if (tableOpening.payingForAll) {
                familyUserPayingForAll = tableOpening.userName;
              }
              if (orderTableOpening && orderTableOpening.paidByOther) order.paidBy = familyUserPayingForAll;
            }
            break;
          }
        }
      }
    }
  }
  /**
   * hide/show status order
   * @param order 
   * @returns 
   */
  showStatus(order: Order) {
    if (moment().format('DD/MM/YYYY HH') < moment(order.orderDate).format("DD/MM/YYYY HH")) {
      return false;
    }
    return true;
  }
}
