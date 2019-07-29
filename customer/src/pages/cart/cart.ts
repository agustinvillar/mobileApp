import { Component } from '@angular/core';
import { HomePage } from '../home/home';
import { ViewChild } from '@angular/core';
import { Navbar, AlertController, LoadingController } from 'ionic-angular';
import { NavController, NavParams } from 'ionic-angular';
import { Storage } from '@ionic/storage';
import { CheckoutPage } from "../checkout/checkout";
import { SelectBookingPage } from '../selectBooking/selectBooking'; 
import { CheckoutTAPage } from "../checkoutTA/checkoutTA";
import { Cart } from "../../models/cart";
import { CartProvider } from "../../providers/cart/cart";
import { TableOpening } from "../../models/tableOpening";
import { TableProvider } from "../../providers/table/table";

import { DocumentReference } from '@firebase/firestore-types';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { OfferPage } from '../offer/offer';
import { SettingPage } from '../setting/setting';
import { HelpPage } from '../help/help';
import { StoreProvider } from '../../providers/store/store';
import { Store } from '../../models/store';


/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-cart',
  templateUrl: 'cart.html'
})
export class CartPage {
  // cart data
  @ViewChild(Navbar) navBar: Navbar;
  cart: Cart;
  loading: any;
  currentTableOpening : TableOpening;
  isTakeAway: boolean = false;
  store: any;
  isBooking: boolean;
  bookingRef: string;

  constructor(public nav: NavController, public storage: Storage, public cartProvider: CartProvider, public tableProvider: TableProvider,
    public navParams: NavParams, public alertCtrl: AlertController, public storeProvider: StoreProvider, public loadingCtrl: LoadingController) {

    this.cart = this.cartProvider.get();
    this.isTakeAway = this.navParams.get('isTakeAway');
    this.store = this.navParams.get('store');
    this.bookingRef = this.navParams.get('bookingRef');
    this.isBooking = this.navParams.get('isBooking');
    console.log(this.bookingRef);
    console.log(this.isBooking);
    console.log(this.isTakeAway);
    if (!this.isTakeAway){
      this.currentTableOpening = tableProvider.getCurrentTableOpening();
    }
  }

  // plus quantity
  addQty(item) {
    this.cartProvider.addQty(item.id, 1, item.variations, item.size);
  }

  // minus quantity
  minusQty(item) {
    if (item.quantity < 2) {
      return ;
    }

    this.cartProvider.removeItem(item,1);
  }

  // remove item from cart
  remove(restId, index) {
    this.cartProvider.removeItem(restId, index);
  }

  // click buy button
  buy() {
   this.loading = this.loadingCtrl.create({
      content: "Cargando...",
      dismissOnPageChange: true,
    })
    this.loading.present();
    if (!this.isTakeAway){
      this.nav.push(CheckoutPage, {cart: this.cart, tableOpening: this.currentTableOpening, store: this.store, orderTotal: this.cart.total });
      }
    if (this.isBooking) {
      this.nav.push(CheckoutTAPage, {cart: this.cart, store: this.store, isBooking: this.isBooking, bookingRef: this.bookingRef})
    }
    if (this.isTakeAway && !this.isBooking) {
      this.nav.push(CheckoutTAPage, {cart: this.cart, store: this.store});
    }

  }

  purgeCart(){
    this.cartProvider.clearCart();
  }
  emptyCart(){
    this.cartProvider.emptyCart();
    for  (let i = 0; i < this.cart.stores.length ; i++){
      this.cart.stores[i].subTotal = 0;
    }
    console.log("el carrito es ", this.cart);
  }
}
