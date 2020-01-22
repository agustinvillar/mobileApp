import { Component } from '@angular/core';
import { OrderProvider } from "../../providers/order/order";
import { Order } from "../../models/order";
import { MenuController, NavParams } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { TableOpening } from '../../models/tableOpening';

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

  constructor(public orderProvider: OrderProvider, public menuCtrl: MenuController, public navParams: NavParams) {
    let tableOpening = this.navParams.get('tableOpening');
    if (tableOpening) {
      this.orderProvider.getOrdersForTable(tableOpening).then((to:TableOpening) => {
        this.orders = to.orders.sort(function(a, b) {
          if (a.orderDate > b.orderDate) { return -1 }
          if (a.orderDate < b.orderDate) { return 1 }
          return 0;
        });
      });
    } else {
      this.ordersSub = orderProvider.all().subscribe(ords => {
        this.orders = ords;
        this.orders.sort(function(a,b){
          if (a.orderDate > b.orderDate) { return -1 }
          if (a.orderDate < b.orderDate) { return 1 }
          return 0;
        })
      });
    }
    menuCtrl.enable(false);
  }

  ionViewWillLeave() {
    if (this.ordersSub) { this.ordersSub.unsubscribe(); }      
  }
}
