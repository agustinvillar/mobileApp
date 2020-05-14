import { PaymentProvider } from './../../providers/payment/payment';
import { Component } from '@angular/core';
import { OrderProvider } from "../../providers/order/order";
import { Order } from "../../models/order";
import { MenuController, NavParams, Events, NavController, Platform } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { TableOpening } from '../../models/tableOpening';
import * as Enums from '../../providers/enums';
import Swal from 'sweetalert2'
import { SwalProvider } from '../../providers/swal/swal';
import moment from 'moment';
import { LoadingProvider } from '../../providers/loading/loading';
import { TableProvider } from '../../providers/table/table';
import { Bookings } from '../../models/bookings';
import { CategoriesPage } from '../categories/categories';


@Component({
  selector: 'page-orders',
  templateUrl: 'orders.html',
})
export class OrdersPage {
  public orders: Array<Order>;

  public filteredOrders: Array<Order>;
  ordersSub: Subscription;
  orderStatus = Enums.orderStatus;
  orderTypes = Enums.orderType;
  readonly filters = {
    takeAway: 'takeAway',
    restaurant: 'restaurant'
  };
  orderFilter: string = this.filters.takeAway;
  shownDescriptions: Array<string> = [];
  isTable: boolean = false;
  isBooking:boolean = false;
  booking:Bookings;

  constructor(
    public orderProvider: OrderProvider, public menuCtrl: MenuController, public navCtrl: NavController,
    public navParams: NavParams, public loadingProvider: LoadingProvider, public events: Events,
    public platform: Platform, private swalProvider: SwalProvider, public tableProvider: TableProvider, 
    private paymentProvider: PaymentProvider, public nav:NavController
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

    this.booking = this.navParams.get('booking');
    
    this.orderProvider.ordersSubject.subscribe(res => {
      if(this.booking){
        this.orders = res;
        this.isBooking = true;
        this.filterBookingOrders();
      }else{
        let tableFam = this.tableProvider.getCurrentTableOpeningFamily();
        if (tableFam && !tableFam.closed) {
          this.isTable = true;
          this.filteredOrders = this.orderProvider.getOrdersForTable(this.tableProvider.getCurrentTableOpening().id).sort(function(a, b) {
            if (a.orderDate > b.orderDate) { return -1 }
            if (a.orderDate < b.orderDate) { return 1 }
            return 0;
          });
          this.filteredOrders.forEach(order => {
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

  }

  editOrder(){
    this.nav.push(CategoriesPage, {store: this.navParams.get('store'), isTakeAway: true, isBooking: true, bookingRef: this.booking.id});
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

  filterOrders() {
    this.filteredOrders = this.orders.filter(order => {
      if (this.orderFilter == this.filters.takeAway)
        return order.orderType == this.orderTypes.TakeAway;
      else
        return order.orderType != this.orderTypes.TakeAway;
    });
    this.filteredOrders = this.filteredOrders.sort(function(a, b) {
      if (a.orderDate > b.orderDate) { return -1 }
      if (a.orderDate < b.orderDate) { return 1 }
      return 0;
    });
  }

  filterBookingOrders(){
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
    } else {
      this.paymentProvider.refundByOrder(order.tableOpeningId).then(() => {
        this.cancel(order).then(res=>{
          this.hideLoader();
        })
      }).catch(() => {
        this.hideLoader();
        this.swalProvider.showInfo('No se ha podido cancelar el pedido, intentelo nuevamente.', 'warning', undefined, true);
      });
    }
  }

  cancel(order) {
    return this.orderProvider.updateStatus(order.id, Enums.orderStatus.Cancelado, Enums.cancelSource.customer).then(() => {
      this.hideLoader();
    });
  }

  hideLoader() {
    this.loadingProvider.dismiss();
  }

  ionViewWillLeave() {
    if (this.ordersSub) { this.ordersSub.unsubscribe(); }
  }

  formatDate(date: string) {
    return moment(date, 'YYYY-MM-DD HH:mm').format('DD/MM/YYYY HH:mm');
  }
}
