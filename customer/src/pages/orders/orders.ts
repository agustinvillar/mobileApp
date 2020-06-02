import { PaymentProvider } from './../../providers/payment/payment';
import { Component } from '@angular/core';
import { OrderProvider } from "../../providers/order/order";
import { Order } from "../../models/order";
import { MenuController, NavParams, Events, NavController, Platform } from 'ionic-angular';
import { Subscription } from 'rxjs';
import * as Enums from '../../providers/enums';
import Swal from 'sweetalert2'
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
import { CartStore } from '../../models/cart-store';
import { AdminNotificationBadgesProvider } from '../../providers/adminNotificationBadges/adminNotificationBadges';


@Component({
  selector: 'page-orders',
  templateUrl: 'orders.html',
})
export class OrdersPage {
  public orders: Array<Order>;
  public filteredOrders: Array<Order>;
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
  cantCancelTAInterval: any;

  constructor(
    public orderProvider: OrderProvider, public menuCtrl: MenuController, public navCtrl: NavController,
    public navParams: NavParams, public loadingProvider: LoadingProvider, public events: Events,
    public platform: Platform, private swalProvider: SwalProvider, public tableProvider: TableProvider,
    private paymentProvider: PaymentProvider, public nav: NavController, public storeProvider: StoreProvider,
    public commonCodeProvider: CommonCodeProvider, public generalProvider:GeneralProvider, public adminNotificationBadgesProvider: AdminNotificationBadgesProvider
  ) {

    events.subscribe('menu:closed', () => {
      platform.registerBackButtonAction(() => {
        this.navCtrl.pop();
      });
      let menu = this.menuCtrl.get('myMenu')
      menu.swipeEnable(true);
    });
    events.subscribe('menu:opened', () => {
      platform.registerBackButtonAction(() => {
        this.menuCtrl.close();
      });
      let menu = this.menuCtrl.get('myMenu')
      menu.swipeEnable(true);
    });    
    this.store = this.navParams.get('store');

    this.booking = this.navParams.get('booking');

    this.ordersSub = this.orderProvider.ordersSubject.subscribe(res => {
      if (this.booking) {
        this.orders = res;
        this.isBooking = true;
        this.filterBookingOrders();
      } else {
        let tableFam = this.tableProvider.getCurrentTableOpeningFamily();
        if (tableFam && !tableFam.closed) {
          this.isTable = true;
          this.filteredOrders = this.orderProvider.getOrdersForTable(this.tableProvider.getCurrentTableOpening().id).sort(function(a, b) {
            if (a.orderDate > b.orderDate) { return -1 }
            if (a.orderDate < b.orderDate) { return 1 }
            return 0;
          });
          this.filteredOrders.forEach(order => {
            order.cantCancel = true;
              this.generalProvider.getServerTime().then(time=>{
                let timeNow = moment(time, 'YYYY-MM-DD HH:mm');
                let orderTime = moment(order.orderDate,'YYYY-MM-DD HH:mm');
                  if(timeNow.diff(orderTime, 'minutes') > 10){
                    order.cantCancel = true;
                  }
              })
            this.shownDescriptions.push(order.orderNumber);
          });
        } else {
          this.orders = res.sort(function(a, b) {
            if (a.orderDate > b.orderDate) { return -1 }
            if (a.orderDate < b.orderDate) { return 1 }
            return 0;
          });
          this.filterOrders();
        }
      }
    });
   this.canCancelInterval = setInterval(() => {
      this.canCancel(); 
     }, 10000);
    this.canCancelInterval;

  }

  editOrder() {
    this.nav.push(CategoriesPage, { store: this.store, isTakeAway: true, isBooking: true, bookingRef: this.booking.id });
  }

  ionViewDidEnter() {
    this.menuCtrl.enable(true);
    let menu = this.menuCtrl.get('myMenu')
    menu.swipeEnable(true);
  }
  ionViewDidLeave(){
    clearInterval(this.canCancelInterval);
    clearInterval(this.cantCancelTAInterval);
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

  cantCancelTA(){
    this.filteredOrders = this.orders.filter(order => {
      if (this.orderFilter == this.filters.takeAway){
            this.generalProvider.getServerTime().then(time=>{
              let timeNow = moment(time, 'YYYY-MM-DD HH:mm');
              let orderTime = moment(order.orderDate,'YYYY-MM-DD HH:mm');
              if(order.orderType == this.orderTypes.TakeAway){
                if(orderTime.diff(timeNow, 'minutes') >= 45){
                  order.cantCancel = false;
                }
              }
            })
        return order.orderType == this.orderTypes.TakeAway;
      }
      else
        return order.orderType != this.orderTypes.TakeAway;
    });
  }

  filterOrders() {
    this.filteredOrders = this.orders.filter(order => {
      if (this.orderFilter == this.filters.takeAway){
            this.generalProvider.getServerTime().then(time=>{
              let timeNow = moment(time, 'YYYY-MM-DD HH:mm');
              let orderTime = moment(order.orderDate,'YYYY-MM-DD HH:mm');
              if(order.orderType == this.orderTypes.TakeAway){
                if(orderTime.diff(timeNow, 'minutes') >= 45){
                  order.cantCancel = false;
                }
                else{
                  order.cantCancel = true;
                }
              }
            })
        return order.orderType == this.orderTypes.TakeAway;
      }
      else
        return order.orderType != this.orderTypes.TakeAway;
    });
   this.cantCancelTAInterval = setInterval(()=>{
      this.cantCancelTA()
    }, 10000)
    this.cantCancelTAInterval
    this.filteredOrders = this.filteredOrders.sort(function(a, b) {
      if (a.orderDate > b.orderDate) { return -1 }
      if (a.orderDate < b.orderDate) { return 1 }
      return 0;
    });
  }

  canCancel(){
    this.generalProvider.getServerTime().then(time=>{
      let timeNow = moment(time, 'YYYY-MM-DD HH:mm');
    this.filteredOrders.forEach(order => {
          let orderTime = moment(order.orderDate,'YYYY-MM-DD HH:mm');
          if(order.orderType == this.orderTypes.TakeAway){
            if(orderTime.diff(this.timeNow, 'minutes') > 45){
              order.cantCancel = false;
            }
          }
          else{
            if(timeNow.diff(orderTime, 'minutes') > 10){
              order.cantCancel = true;
            }
          }
        });
      });
}
  filterBookingOrders() {
    this.filteredOrders = this.orders.filter(order => {
      return order.bookingId == this.booking.id
    });
  }

  confirmCancelOrder(order: Order) {
    this.swalProvider.showConfirm(
      'cancelar pedido',
      'confirmBtn',
      'volver',
      'backBtn',
      '¿Está seguro que quiere cancelar el pedido?',
      '',
      'warning'
    );
    let confirmBtn = document.getElementById("confirmBtn");
    confirmBtn.addEventListener("click", () => {
      this.loadingProvider.present('Cancelando pedido...');
      this.cancelOrder(order);
      setTimeout(function() { Swal.close(); }, 300);
    });
    let backBtn = document.getElementById("backBtn");
    backBtn.addEventListener("click", () => setTimeout(function() { Swal.close(); }, 300));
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

  bookingCancelOrder(order){
    let today = this.generalProvider.getCalculatedTime();
    if(moment(order.orderDate, 'YYYY-MM-DD HH:mm').diff(today, 'minutes') > BOOKING_ORDER_CANCEL_LIMIT){
      this.refundAndCancel(order);
    }else{
      this.swalProvider.showInfo('No se puede cancelar la orden estando a menos de '+BOOKING_ORDER_CANCEL_LIMIT+' de la resera','error',null);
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
        this.swalProvider.showInfo('El TakeAway solo puede ser cancelado antes de ' + TAKEAWAY_CANCEL_GRACE + ' minutos luego de haber sido creado, o estando anetes de ' + TAKEAWAY_CANCEL_LIMIT + ' minutos de la hora de retirada ','error',null);
        this.hideLoader();
      }
    });
  }

  refundAndCancel(order) {
    this.paymentProvider.refundByOrder(order.id).then(() => {
      this.cancel(order).then(res => {
        this.hideLoader();
      })
    }).catch(() => {
      this.hideLoader();
      this.swalProvider.showInfo('No se ha podido cancelar el pedido, intentelo nuevamente.', 'warning', undefined, true);
    });
  }

  cancel(order) {
    return this.orderProvider.updateStatus(order.id, Enums.orderStatus.Cancelado, Enums.cancelSource.customer).then(() => {
      if (order.orderType !== Enums.orderType.Reserva) {
        this.adminNotificationBadgesProvider.addNotificationOrder(order.store.id, order.orderType);
      } else {
        this.generalProvider.getServerTime().then(time => {
          this.storeProvider.getStoreById(order.store.id).then(res => {
            this.store = res;
            let now = moment(time, 'YYYY-MM-DD HH:mm');
            let day = this.store.daysSchedule[now.day()];
            let shift = this.storeProvider.getCurrentShift(day);
  
            let bookingDateString = moment(order.orderDate).format("YYYY-MM-DD");
            let orderMoment = moment(bookingDateString + " " + order.takeAwayHour, "YYYY-MM-DD HH:mm");
            let orderDate = orderMoment.format("YYYY-MM-DD HH:mm");
            if (orderDate <= shift.closes) {
              this.adminNotificationBadgesProvider.addNotificationOrder(this.store.id, order.orderType);
            }
          });
        })
      }
      this.hideLoader();
    });
  }

  hideLoader() {
    this.loadingProvider.dismiss();
  }

  ionViewWillLeave() {
    if (this.ordersSub) { this.ordersSub.unsubscribe(); }
    this.events.unsubscribe('menu:closed');
    this.events.unsubscribe('menu:opened');
  }

  formatDate(date: string) {
    return moment(date, 'YYYY-MM-DD HH:mm').format('DD/MM/YYYY HH:mm');
  }

  seeReceipt(order: Order) {
    let payment = this.paymentProvider.getPaymentByTableOpeningId(order.tableOpeningId);
    if (payment) {
      this.navCtrl.push(ModalReceiptDetailsPage, { payment: payment });
    }
  }

  getImage(store: CartStore){
    if(store){
      let storeAux: any;
      this.storeProvider.getStoreById(store.id).then(sto => {
        storeAux = sto;
        if(storeAux && storeAux.logoImage && storeAux.logoImage != "")
          store.logoImage = storeAux.logoImage;
        else
          store.logoImage = DEFAULT_STORE_LOGO;
        return store.logoImage;
      });
        store.logoImage = DEFAULT_STORE_LOGO;
        return store.logoImage;
    }
    return "";
  }
}
