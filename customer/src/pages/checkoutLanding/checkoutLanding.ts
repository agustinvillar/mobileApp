import { Component } from '@angular/core';
import { NavController, AlertController, NavParams } from 'ionic-angular';
import { HomePage } from "../home/home";
import { CategoriesPage } from "../categories/categories";
import { CloseTablePage } from "../closeTable/closeTable";
import { Cart } from "../../models/cart";
import { OrderProvider } from "../../providers/order/order";
import { CartProvider } from "../../providers/cart/cart";
import { StoreProvider } from "../../providers/store/store";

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
  store: any;
  tableNumber: any;

  constructor(public nav: NavController, public alertController: AlertController, public navParasm: NavParams,
              public orderProvider: OrderProvider, public cartProvider: CartProvider, public storeProvider: StoreProvider) {
    this.cart = navParasm.get('cart');
    this.isEditing = true;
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
    this.nav.push(CategoriesPage, {store: this.store});
  }

  closeTable(){
    let alert = this.alertController.create({
      title: 'Cierre de Mesa',
      subTitle: 'Seguro de cerrar tu mesa?',
      buttons: [
        {
          text: 'Cancelar',
          handler: data => {
            console.log('Cancel clicked');
          }
        },
        {
          text: 'Cerrar',
          handler: data => {
            // clear cart
            //this.cartService.clearCart();
            // back to home page
            this.cartProvider.clearCart();
            this.nav.setRoot(CloseTablePage);
          }
        }
      ]
    });

    alert.present();
  }
}
