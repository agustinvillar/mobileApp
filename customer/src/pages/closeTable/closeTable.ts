import { Component } from '@angular/core';
import { NavController, AlertController, NavParams } from 'ionic-angular';
import { HomePage } from "../home/home";
import { Cart } from "../../models/cart";
import { OrderProvider } from "../../providers/order/order";
import { CartPage } from '../cart/cart';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-closeTable',
  templateUrl: 'closeTable.html'
})
export class CloseTablePage {
  cart: Cart;
  isEditing = false;
  address: any;
  store: any;
  tableNumber: any;

  constructor(public nav: NavController, public alertController: AlertController, public navParasm: NavParams,
              public orderProvider: OrderProvider) {
  }

  backToStart(){
    this.nav.setRoot(HomePage);
  }
}
