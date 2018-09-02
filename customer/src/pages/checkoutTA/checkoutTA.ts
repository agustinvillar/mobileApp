import { Component } from '@angular/core';
import { NavController, AlertController, NavParams } from 'ionic-angular';
import { HomePage } from "../home/home";
import { PayTACheckoutPage } from "../payTACheckout/payTACheckout";
import { CheckoutLandingPage } from "../checkoutLanding/checkoutLanding";
import { Cart } from "../../models/cart";
import { TableOpening } from "../../models/tableOpening";
import { TableProvider } from "../../providers/table/table";
import { OrderProvider } from "../../providers/order/order";
import { CartProvider } from "../../providers/cart/cart";

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-checkoutTA',
  templateUrl: 'checkoutTA.html'
})
export class CheckoutTAPage {
  cart: Cart;
  isEditing = false;
  address: any;
  guestComment: any;
  orderHour: string;
  storeName: any;

  constructor(public nav: NavController, public alertController: AlertController, public navParasm: NavParams,
              public orderProvider: OrderProvider, public tableProvider: TableProvider,public cartProvider:CartProvider) {
    this.cart = navParasm.get('cart');
    this.storeName = navParasm.get('storeName');
    this.isEditing = true;
  }

  // edit address
  editAddress() {
    let prompt = this.alertController.create({
      title: 'Address',
      message: "",
      inputs: [
        {
          name: 'address',
          value: ''
        },
      ],
      buttons: [
        {
          text: 'Cancel',
          handler: data => {
            console.log('Cancel clicked');
          }
        },
        {
          text: 'Save',
          handler: data => {
            console.log('Saved clicked');
          }
        }
      ]
    });

    prompt.present();
  }

  // place order button click
  buy() {
    // need to validate the address
    if (this.orderHour == undefined || this.orderHour == null) {
      // show alert
      let alert = this.alertController.create({
        title: 'Atención',
        subTitle: 'Ingrese un horario para su pedido',
        buttons: ['OK']
      });
      alert.present();
      return false;
    }
    //console.log('Agrego la order a la apertura de mesa');
    // this.tableProvider.addOrderToTableOpening(this.cart.stores, this.tableOpening);
    // console.log('Agrego la order');
    // this.address = ""+this.tableOpening.tableNumber;
    // this.orderProvider.add(this.cart.stores, this.address, this.tableOpening.id);

    // show alert
    // let alert = this.alertController.create({
    //   title: 'Listo',
    //   subTitle: 'Tu pedido fue realizado!',
    //   buttons: [
    //     {
    //       text: 'OK',
    //       handler: data => {
    //         // clear cart
    //         console.log('Limpio el carrito');
    //          this.cartProvider.emptyCart();
    //         // back to home page
    //         console.log('redirijo al landing');
    //
    //       }
    //     }
    //   ]
    // });
    //
    // alert.present();
    this.nav.push(PayTACheckoutPage, {storeName: this.storeName, takeAwayHour: this.orderHour});
  }

  // enable editing info
  enableEditing() {
    this.isEditing = true;
  }
}
