import { PaymentProvider } from './../../providers/payment/payment';
import { Component } from '@angular/core';
import { OrderProvider } from "../../providers/order/order";
import { Order } from "../../models/order";
import { MenuController, NavParams, LoadingController, Loading, Events, NavController, Platform } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { TableOpening } from '../../models/tableOpening';
import * as Enums from '../../providers/enums';
import Swal from 'sweetalert2'
import { SwalProvider } from '../../providers/swal/swal';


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
  loader: Loading;
  readonly filters = {
    takeAway: 'takeAway',
    restaurant: 'restaurant'
  };
  orderFilter: string = this.filters.takeAway;  
  shownDescriptions: Array<string> = [];
  isTable: boolean = false;

  constructor(
    public orderProvider: OrderProvider, public menuCtrl: MenuController, public navCtrl: NavController, 
    public navParams: NavParams, public loadingCtrl: LoadingController, public events: Events, 
    public platform: Platform, private swalProvider: SwalProvider, private paymentProvider : PaymentProvider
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

    let tableOpening: TableOpening = this.navParams.get('tableOpening');
    if (tableOpening) {
      this.isTable = true;
      this.ordersSub = this.orderProvider.getOrdersForTableById(tableOpening.id).subscribe((orders: Order[]) => {
        this.filteredOrders = orders.sort(function(a, b) {
          if (a.orderDate > b.orderDate) { return 1 }
          if (a.orderDate < b.orderDate) { return -1 }
          return 0;
        });
      });
    } else {
      this.ordersSub = orderProvider.all().subscribe((orders: Order[]) => {
        this.orders = orders.sort(function(a,b) {
          if (a.orderDate > b.orderDate) {return 1}
          if (a.orderDate < b.orderDate) {return -1}
          return 0;
        });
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
      this.loader = this.loadingCtrl.create({
        content: 'Cancelando pedido...'
      });
      this.loader.present();
      this.cancelOrder(order);      
      Swal.close();
    });
    let backBtn = document.getElementById("backBtn");
    backBtn.addEventListener("click", () => Swal.close());
  }

  cancelOrder(order: Order) {
    this.paymentProvider.refundByOrder(order.tableOpeningId).then(() => {
      this.orderProvider.updateStatus(order.id, Enums.orderStatus.Cancelado, Enums.cancelSource.customer).then(() => {
        this.loader.dismiss();
      });
    }).catch(e => {
      this.loader.dismiss();
      this.swalProvider.showInfo('No se ha podido cancelar el pedido, intentelo nuevamente.', 'warning', undefined, false, true);
    });
  }

  ionViewWillLeave() {
    if (this.ordersSub) { this.ordersSub.unsubscribe(); }      
  }
}
