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
import { ModalReceiptDetailsPage } from '../modalReceiptDetails/modalReceiptDetails';
import { Payment } from '../../models/payment';


@Component({
  selector: 'page-orders',
  templateUrl: 'orders.html',
})
export class OrdersPage {
  public orders: Array<Order>;
  payment: Array<Payment>;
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

  constructor(
    public orderProvider: OrderProvider, public menuCtrl: MenuController, public navCtrl: NavController, 
    public navParams: NavParams, public loadingProvider: LoadingProvider, public events: Events, 
    public platform: Platform, private swalProvider: SwalProvider, public tableProvider:TableProvider, private paymentProvider : PaymentProvider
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
    paymentProvider.all().subscribe(records => {
      this.payment = records;
      this.loadingProvider.dismiss();
    });

    let tableOpening: TableOpening = this.tableProvider.getCurrentTableOpening();
    if (tableOpening && !tableOpening.closed) {
      this.isTable = true;
      this.ordersSub = this.orderProvider.getOrdersForTableById(this.tableProvider.getCurrentTableOpening().id).subscribe((orders: Order[]) => {
        this.filteredOrders = orders.sort(function(a, b) {
          if (a.orderDate > b.orderDate) { return -1 }
          if (a.orderDate < b.orderDate) { return 1 }
          return 0;
        });
        orders.forEach(order => {
          this.shownDescriptions.push(order.orderNumber);
        });
      });
    } else {
      this.ordersSub = orderProvider.all().subscribe((orders: Order[]) => {
        this.orders = orders;
        this.filterOrders();
      });
    }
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
      setTimeout(function(){ Swal.close(); }, 300);
    });
    let backBtn = document.getElementById("backBtn");
    backBtn.addEventListener("click", () => setTimeout(function(){ Swal.close(); }, 300));
  }

  cancelOrder(order: Order) {
    this.paymentProvider.refundByOrder(order.tableOpeningId).then(() => {
      this.orderProvider.updateStatus(order.id, Enums.orderStatus.Cancelado, Enums.cancelSource.customer).then(() => {
       this.hideLoader();
      });
    }).catch(() => {
     this.hideLoader();
      this.swalProvider.showInfo('No se ha podido cancelar el pedido, intentelo nuevamente.', 'warning', undefined, true);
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

  seeReceipt(order: Order){
    for(let pay of this.payment){
      if(pay.tableOpening && pay.tableOpening.id == order.tableOpeningId){
        console.log('paydd', pay);
       this.navCtrl.push(ModalReceiptDetailsPage, {payment: pay});
      }
      else if(pay.taOpening && pay.taOpening.id == order.tableOpeningId){
        console.log('paydd', pay);
        this.navCtrl.push(ModalReceiptDetailsPage, {payment: pay});
      }
    }
  }
}
