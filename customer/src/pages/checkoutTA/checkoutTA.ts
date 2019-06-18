import { Component } from '@angular/core';
import { NavController, AlertController, NavParams } from 'ionic-angular';
import { HomePage } from "../home/home";
import { PayTACheckoutPage } from "../payTACheckout/payTACheckout";
import { CheckoutLandingPage } from "../checkoutLanding/checkoutLanding";
import { Cart } from "../../models/cart";
import { Extra } from "../../models/extra";
import { TakeAwayOpening } from "../../models/takeAwayOpening";
import { TakeAwayOpeningProvider } from "../../providers/takeAway/takeAway";
import { OrderProvider } from "../../providers/order/order";
import { UserProvider } from "../../providers/user/user";
import { CartProvider } from "../../providers/cart/cart";
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { BookingProvider } from "../../providers/booking/booking"

import moment from 'moment';
import { firestore } from 'firebase';
import { Firebase } from 'ionic-native';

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
  orderDate:string;
  store: any;
  userId: any;
  showCurrentTotal:number;
  extrasTotal: number;
  extrasSeleccionados?:Array<Extra>;
  takeAwayOpening: TakeAwayOpening;
  isBooking: boolean = true;
  bookingRef: string;

  constructor(public nav: NavController, public alertController: AlertController, public NavParams: NavParams,
              public orderProvider: OrderProvider, public bookingProvider: BookingProvider, public takeAwayProvider: TakeAwayOpeningProvider,public cartProvider:CartProvider,
              public userProvider: UserProvider, public afs: AngularFirestore) {
    this.cart = NavParams.get('cart');
    this.isBooking = this.NavParams.get('isBooking') ? this.NavParams.get('isBooking') : false;
    this.bookingRef = this.isBooking ? this.NavParams.get('bookingRef') : false;
    this.store = NavParams.get('store');
    this.isEditing = true;
    this.userId = this.userProvider.getCurrentUser().id;
    this.extrasSeleccionados = [];
    if (this.isBooking) {
      this.getHour(this.bookingRef);
    } else {
      let now = moment();
      this.orderHour = moment(now.format(), moment.ISO_8601).format("HH:mm");
    }
    this.extrasTotal = 0;
    this.showCurrentTotal = this.cart.total;
  }

  getHour(id: string) {
    var booking = this.afs.collection('bookings').doc(id).ref;
    booking.get().then(doc => {
      this.orderHour = doc.data().bookingHour;
      console.log(doc.data().bookingDate);
      let date = moment(doc.data().bookingDate, "DD-MM-YYYY HH:mm:ss");
      console.log(date);
      this.orderDate = date.format('YYYY-MM-DD');
      console.log(this.orderDate);
    }, e =>  {
      console.log('error con firebase', e)
    })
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
    let takeAwayOpening = new TakeAwayOpening();
      takeAwayOpening.userId= this.userId;
      takeAwayOpening.storeId= this.store.id;
      takeAwayOpening.observations= this.guestComment;
      takeAwayOpening.takeAwayHour= this.orderHour;
      takeAwayOpening.extras= [];
      for(let extra of this.extrasSeleccionados){
        takeAwayOpening.extras.push(extra);
      }
      takeAwayOpening.orders= [];

    console.log('Agrego la order al takw away'+this.extrasTotal);

    if (this.isBooking) {
      this.bookingProvider.addOrderToBooking(this.cart.stores, this.bookingRef);
      this.takeAwayOpening = this.takeAwayProvider.addOrderToTakeAwayOpening(this.cart.stores, takeAwayOpening);
      this.nav.push(PayTACheckoutPage, {
        store: this.store,
        takeAwayOpening: this.takeAwayOpening,
        cart: this.cart,
        isBooking: this.isBooking,
        bookingRef: this.bookingRef,
        orderDate: this.orderDate,
      });
    } else {
      this.takeAwayOpening = this.takeAwayProvider.addOrderToTakeAwayOpening(this.cart.stores, takeAwayOpening);
      this.nav.push(PayTACheckoutPage, {
        store: this.store,
        takeAwayOpening: this.takeAwayOpening,
        cart: this.cart,
        bookingRef: this.bookingRef,
        orderDate: null,
      });
    }
  }
  
  seleccioneExtras(){
    this.extrasTotal = 0;
    for(let extra of this.extrasSeleccionados){
      this.extrasTotal += Number(extra.price);
    }
    this.showCurrentTotal = this.cart.total+this.extrasTotal;
  }

  // enable editing info
  enableEditing() {
    this.isEditing = true;
  }
}
