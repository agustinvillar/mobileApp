import { Component } from '@angular/core';
import { OrderProvider } from "../../providers/order/order";
import { Order } from "../../models/order";
import { MenuController } from 'ionic-angular';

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

  constructor(public orderProvider: OrderProvider, public menuCtrl: MenuController) {
    // get list orders from firebase
    orderProvider.all().subscribe(ords => {
      this.orders = ords;
      this.orders.sort(function(a,b) {
        if(a.orderDate < b.orderDate)
          return 1;
        if(a.orderDate > b.orderDate)
          return -1;
        return 0;
      })
    });
    menuCtrl.enable(false);
  }
}
