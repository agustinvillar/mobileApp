import { Component } from '@angular/core';
import { OrderProvider } from "../../providers/order/order";
import { Order } from "../../models/order";
import { MenuController, NavParams, LoadingController, Loading } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { TableOpening } from '../../models/tableOpening';
import * as Enums from '../../providers/enums';
import Swal from 'sweetalert2'

/*
  Generated class for the LoginPage page.

  See http://ionicframework.com/docs/v2/components/#navigation for more info on
  Ionic pages and navigation.
*/
@Component({
  selector: 'page-orders',
  templateUrl: 'orders.html',
})
export class OrdersPage {
  public orders: Array<Order>;
  ordersSub: Subscription; 
  orderStatus = Enums.orderStatus;
  orderTypes = Enums.orderType;
  loader: Loading;

  constructor(public orderProvider: OrderProvider, public menuCtrl: MenuController, 
    public navParams: NavParams, public loadingCtrl: LoadingController) {
    let tableOpening: TableOpening = this.navParams.get('tableOpening');
    if (tableOpening) {
      this.ordersSub = this.orderProvider.getOrdersForTableById(tableOpening.id).subscribe((orders: Order[]) => {
        this.orders = orders.sort(function(a, b) {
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
      });
    }
    menuCtrl.enable(false);
  }

  confirmCancelOrder(order: Order) {
    Swal({
      title: "¿Está seguro que quiere cancelar la orden?",
      type: "warning",
      html:
        '<br><br><div class="swalButtonContainer"><button id="confirmBtn" type="button" role="button"" class="customSwalBtnRed">' + 'Confirmar' + '</button>' +
        '<button id="backBtn" type="button" role="button" class="customSwalBtnGreen" >' + 'Volver' + '</button><br></div>',
      showCancelButton: false,
      showConfirmButton: false
    });
    let confirmBtn = document.getElementById("confirmBtn");
    confirmBtn.addEventListener("click", () => {
      this.loader = this.loadingCtrl.create({
        content: 'Cancelando orden...'
      });
      this.loader.present();
      this.cancelOrder(order);      
      Swal.close();
    });
    let backBtn = document.getElementById("backBtn");
    backBtn.addEventListener("click", () => {
      Swal.close();
    });
  }

  cancelOrder(order: Order) {
    this.orderProvider.updateStatus(order.id, Enums.orderStatus.Cancelado,Enums.cancelSource.customer).then(() => {
      this.loader.dismiss();
    });
  }

  ionViewWillLeave() {
    if (this.ordersSub) { this.ordersSub.unsubscribe(); }      
  }
}
