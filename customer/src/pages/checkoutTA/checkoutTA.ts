import { Component } from '@angular/core';
import { NavController, AlertController, NavParams, LoadingController } from 'ionic-angular';
import { HomePage } from "../home/home";
import { PayTACheckoutPage } from "../payTACheckout/payTACheckout";
import { Cart } from "../../models/cart";
import { Extra } from "../../models/extra";
import { TakeAwayOpening } from "../../models/takeAwayOpening";
import { TakeAwayOpeningProvider } from "../../providers/takeAway/takeAway";
import { UserProvider } from "../../providers/user/user";
import { AngularFirestore } from "angularfire2/firestore";
import { BookingProvider } from "../../providers/booking/booking"
import moment from 'moment';
import { firestore } from 'firebase';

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
  store: any;
  loading: any;
  userId: any;
  showCurrentTotal:number;
  extrasTotal: number;
  extrasSeleccionados?:Array<Extra>;
  takeAwayOpening: TakeAwayOpening;
  isBooking: boolean = true;
  bookingRef: string;

  constructor(public nav: NavController, public alertController: AlertController, public NavParams: NavParams,
              public bookingProvider: BookingProvider, public takeAwayProvider: TakeAwayOpeningProvider,
              public userProvider: UserProvider, public afs: AngularFirestore, public loadingCtrl: LoadingController) {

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
      this.orderHour = this.getMinTime();
    }
    this.extrasTotal = 0;
    this.showCurrentTotal = this.cart.total;
    this.updateInput();
  }

  getHour(id: string) {
    var booking = this.afs.collection('bookings').doc(id).ref;
    booking.get().then(doc => {
      this.orderHour = doc.data().bookingHour;
      let date = moment(doc.data().bookingDate, "DD-MM-YYYY HH:mm:ss");
    }, e =>  {
      console.log('error con firebase', e)
    })
  }
  getMobileTime() {
    return moment().startOf('minute');
  }
  getServerTime() {
    return moment().startOf('minute');
  }
  getMinTime() {
    return this.getServerTime().add(5, 'minutes').format('HH:mm');
  }
  updateInput() {
    setInterval(function () {
      let time = moment(this.orderHour, 'HH:mm');
      if (time.diff(this.getMobileTime(), 'minutes') < 5)
        this.orderHour = this.getMinTime();
    }.bind(this), 2000);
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
  validate() {
    let time = moment(this.orderHour, 'HH:mm');
    if (time.diff(this.getServerTime(), 'minutes') < 5)
      throw 'Hora debe tener 5 minutos de diferencia';
    // need to validate the address
    if (this.orderHour == undefined || this.orderHour == null)
      throw 'Ingrese un horario para su pedido';
  }
  // place order button click
  buy() {
    try {
      this.validate();
      this.loading = this.loadingCtrl.create({
        content: "Cargando...",
        dismissOnPageChange: true,
      })
      this.loading.present();
      if (this.orderHour == undefined || this.orderHour == null) {
    } catch (error) {

      let alert = this.alertController.create({
        title: 'Atención',
        subTitle: error,
        buttons: ['OK']
      });
      return alert.present();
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
      });
    } else {
      this.takeAwayOpening = this.takeAwayProvider.addOrderToTakeAwayOpening(this.cart.stores, takeAwayOpening);
      this.nav.push(PayTACheckoutPage, {
        store: this.store,
        takeAwayOpening: this.takeAwayOpening,
        cart: this.cart,
        bookingRef: this.bookingRef,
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
