import { Component } from '@angular/core';
import { NavController, AlertController, NavParams } from 'ionic-angular';
import { HomePage } from "../home/home";
import { CategoriesPage } from "../categories/categories";
import { CloseTablePage } from "../closeTable/closeTable";
import { Cart } from "../../models/cart";
import { OrderProvider } from "../../providers/order/order";
import { CartProvider } from "../../providers/cart/cart";
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { DocumentReference } from '@firebase/firestore-types';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-bookingCreationLanding',
  templateUrl: 'bookingCreationLanding.html'
})
export class BookingCreationLandingPage {
  cart: Cart;
  isEditing = false;
  address: any;
  store: any;
  tableNumber: any;
  bookingRef: DocumentReference;

  constructor(public nav: NavController, public alertController: AlertController, public navParams: NavParams,
              public orderProvider: OrderProvider, public cartProvider: CartProvider) {
    this.cart = navParams.get('cart');
    this.isEditing = true;
    this.store = this.navParams.get('store');
    this.bookingRef = this.navParams.get('bookingRef').id;
    console.log(this.store);
  }

  homePage(){
    this.nav.setRoot(HomePage);
  }

  editOrder(store){
    this.nav.push(CategoriesPage, {store: this.store, isTakeAway: true, isBooking: true, bookingRef: this.bookingRef});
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
