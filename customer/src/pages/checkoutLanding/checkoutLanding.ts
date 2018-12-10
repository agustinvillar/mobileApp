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
  ordersToPay: Array<Order>;

  constructor(public nav: NavController, public alertController: AlertController, public navParasm: NavParams,
              public orderProvider: OrderProvider, public cartProvider: CartProvider, public storeProvider: StoreProvider,
              public tableProvider: TableProvider) {
    this.cart = navParasm.get('cart');
    this.store =  navParasm.get('store');
    this.tableOpening = navParasm.get('tableOpening');
    console.log('el opening por parametro es en checkout', this.tableOpening);
    // storeProvider.getStore(this.tableOpening.storeId);
    this.isEditing = true;
    orderProvider.getServedOrdersForTable(this.tableOpening).subscribe(ordersToPay => this.ordersToPay = ordersToPay);
  }

  mozo(){
    let prompt = this.alertController.create({
      title: 'Solicitud Mozo',
      message: "Enviarémos un mozo a su mesa!",
      buttons: [
        {
          text: 'OK',
          handler: data => {
            console.log('OK clicked');
          }
        }
      ]
    });

    prompt.present();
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
  //   let alert = this.alertController.create({
  //     title: 'Cierre de Mesa',
  //     subTitle: 'Seguro de cerrar tu mesa?',
  //     buttons: [
  //       {
  //         text: 'Cancelar',
  //         handler: data => {
  //           console.log('Cancel clicked');
  //         }
  //       },
  //       {
  //         text: 'Cerrar',
  //         handler: data => {
  //           this.nav.setRoot(TableOpeningLandingPage, {store: store, tableOpening: tableOpening});
  //         }
  //       }
  //     ]
  //   });
  //
  //   alert.present();
  // }
}
