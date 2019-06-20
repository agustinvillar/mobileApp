import { Component } from '@angular/core';
import { NavController, AlertController, NavParams } from 'ionic-angular';
import { HomePage } from "../home/home";
import { CategoriesPage } from "../categories/categories";
import { CloseTableCheckoutPage } from "../closeTableCheckout/closeTableCheckout";
import { TableOpeningLandingPage } from "../tableOpeningLanding/tableOpeningLanding";
import { Cart } from "../../models/cart";
import { Order } from "../../models/order";
import { Store } from "../../models/store";
import { OrderProvider } from "../../providers/order/order";
import { CartProvider } from "../../providers/cart/cart";
import { StoreProvider } from "../../providers/store/store";
import { TableOpening } from "../../models/tableOpening";

import { TableProvider } from "../../providers/table/table";
import Swal from 'sweetalert2'
import { TableOpeningFamily } from '../../models/tableOpeningFamily';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-checkoutLanding',
  templateUrl: 'checkoutLanding.html'
})
export class CheckoutLandingPage {
  cart: Cart;
  isEditing = false;
  address: any;
  store: Store;
  tableNumber: any;
  tableOpening: TableOpening;
  tableOpeningFamily:TableOpeningFamily;
  ordersToPay: Array<Order>;

  constructor(public nav: NavController, public alertController: AlertController, public navParasm: NavParams,
              public orderProvider: OrderProvider, public cartProvider: CartProvider, public storeProvider: StoreProvider,
              public tableProvider: TableProvider) {
    this.cart = navParasm.get('cart');
    this.store =  navParasm.get('store');
    this.tableOpening = navParasm.get('tableOpening');
    // this.tableOpeningFamily = navParasm.get('tableOpeningFamily');
    console.log('el opening por parametro es en checkout', this.tableOpening);
    // storeProvider.getStore(this.tableOpening.storeId);
    this.isEditing = true;
    orderProvider.getOrdersForTable(this.tableOpening).subscribe(ordersToPay => this.ordersToPay = ordersToPay);
  }

  mozo(){
    //  this.tableProvider.askForWaiter(this.tableOpeningFamily);
      Swal({
      title: 'Solicitud Mozo',
      type: 'info',
      html:"Enviarémos un mozo a su mesa!",
      showCloseButton: true,
      focusConfirm: false,
      confirmButtonText:'OK',
      confirmButtonColor: '#f14c13',
    });
  }

  editOrder(store){
    if (this.store == undefined || this.store == null)
    {
      this.store = this.storeProvider.getStoreInUse();
    }
    this.nav.push(CategoriesPage, {store: this.store, isTakeAway: false});
  }

  closeTable(){
    this.nav.setRoot(TableOpeningLandingPage, {store: this.store, tableOpening: this.tableOpening});
  }
}
