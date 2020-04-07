import { Component } from '@angular/core';
import { NavController, AlertController, NavParams } from 'ionic-angular';
import { PayTACheckoutPage } from "../payTACheckout/payTACheckout";
import { Cart } from "../../models/cart";
import { Extra } from "../../models/extra";
import { TakeAwayOpening } from "../../models/takeAwayOpening";
import { TakeAwayOpeningProvider } from "../../providers/takeAway/takeAway";
import { UserProvider } from "../../providers/user/user";
import { AngularFirestore } from "angularfire2/firestore";
import moment, { Moment } from 'moment';
import Swal from 'sweetalert2'
import { GeneralProvider } from '../../providers/API/general/general';
import { LoadingProvider } from './../../providers/loading/loading';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { SettingsProvider } from '../../providers/settings/settings';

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
  guestComment: any = '';
  orderHour: string;
  timeClosed: any;
  store: any;
  userId: any;
  showCurrentTotal: number;
  extrasAvailable: Array<Extra>;
  extrasTotal: number;
  extrasSeleccionados?: Array<Extra>;
  takeAwayOpening: TakeAwayOpening;
  isBooking: boolean = true;
  bookingRef: string;
  openTime: any;
  closesTime: any;
  minTime: any;
  errorTIme: string;
  maxTime: any;
  minTimeStore: any;
  maxTimeStore: any;
  minTimeStore2: any;
  maxTimeStore2: any;
  midnight: any;
  errorText: string;
  orderDate: Moment

  constructor(public nav: NavController, public alertController: AlertController, public NavParams: NavParams,
              public takeAwayProvider: TakeAwayOpeningProvider,
              public userProvider: UserProvider, public afs: AngularFirestore, 
              private generalProvider: GeneralProvider, private loading: LoadingProvider,
              public commonCodeProvider: CommonCodeProvider, public settingProvider: SettingsProvider) {
    this.cart = NavParams.get('cart');
    this.isBooking = this.NavParams.get('isBooking') ? this.NavParams.get('isBooking') : false;
    this.bookingRef = this.isBooking ? this.NavParams.get('bookingRef') : false;
    this.store = NavParams.get('store');
    this.guestComment = NavParams.get('guestComment');
    this.isEditing = true;
    this.userId = this.userProvider.getCurrentUser().id;    
    this.extrasSeleccionados = [];
    let extraType = 'TakeAway';
    if (this.isBooking) {
      extraType = 'Mesa';
      this.getHour(this.bookingRef);
    } else {
      this.generalProvider.getServerTime().then(time => {
        this.checkTime(time);
        this.orderHour = this.minTime.format("HH:mm");
      });
    }
    if (this.store.extras) {
      this.extrasAvailable = this.store.extras.filter(extra => {
        return extra.type === extraType;
      });
    } else {
      this.extrasAvailable = [];
    }
    this.extrasTotal = 0;
    this.showCurrentTotal = this.cart.total;
    var lang = navigator.language;
    moment.locale(lang);
  }

  getHour(id: string) {
    var booking = this.afs.collection('bookings').doc(id).ref;
    booking.get().then(doc => {
      this.orderHour = doc.data().bookingHour;
      this.orderDate = moment(doc.data().bookingDate, "YYYY-MM-DD HH:mm");
    }, e => {
    })
  }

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
          }
        },
        {
          text: 'Save',
          handler: data => {
          }
        }
      ]
    });

    prompt.present();
  }
  validate() {
    // need to validate the address
    if (this.orderHour == undefined || this.orderHour == null)
      throw 'Ingrese un horario para su pedido';
  }
  // place order button click
  buy() {
    try {
      this.loading.present('Confirmando pedido ...');
      this.validate();
    } catch (error) {
      Swal({
        title: 'Atención',
        type: 'warning',
        html: error,
        showCloseButton: true,
        focusConfirm: false,
        confirmButtonText: 'OK',
        confirmButtonColor: '#f14c13',
      });	   
      this.hideLoader();
      return false;
    }
    this.generalProvider.getServerTime().then(time => {
      let checkTime = this.checkTime(time);
      if (checkTime.result) {
        let takeAwayOpening = new TakeAwayOpening();
        takeAwayOpening.userId = this.userId;
        takeAwayOpening.storeId = this.store.id;
        takeAwayOpening.userName = this.userProvider.getCurrentUser().name;
        takeAwayOpening.observations = this.guestComment;
        takeAwayOpening.takeAwayHour = this.orderHour;
        takeAwayOpening.extras = [];
        for (let extra of this.extrasSeleccionados) {
          takeAwayOpening.extras.push(extra);
        }
        takeAwayOpening.orders = [];
        if (this.isBooking) {
          this.takeAwayOpening = this.takeAwayProvider.addOrderToTakeAwayOpening(this.cart.stores, takeAwayOpening, this.guestComment);
          this.nav.push(PayTACheckoutPage, {
            store: this.store,
            takeAwayOpening: this.takeAwayOpening,
            cart: this.cart,
            isBooking: this.isBooking,
            bookingRef: this.bookingRef,
            orderDate: this.orderDate,
            guestComment : this.guestComment
          });
        } else {
          this.takeAwayOpening = this.takeAwayProvider.addOrderToTakeAwayOpening(this.cart.stores, takeAwayOpening, this.guestComment);
          this.nav.push(PayTACheckoutPage, {
            store: this.store,
            takeAwayOpening: this.takeAwayOpening,
            cart: this.cart,
            bookingRef: this.bookingRef,
          });
        }
      } else {
        Swal({
          title: 'Horario no permitido',
          type: 'error',
          html: checkTime.message,
          showCloseButton: true,
          focusConfirm: false,
          confirmButtonText: 'OK',
          confirmButtonColor: '#f14c13',
        });
      }
      this.hideLoader();
    });
  }

  hideLoader() {
    if (this.loading) { this.loading.dismiss(); this.loading = null;}
  }

  checkTime(time) {
    if (this.isBooking){
      return {result:true, message:""};
    }
    return this.commonCodeProvider.checkTaTime(time, this.store, this.orderHour);
  }

  seleccioneExtras() {    
    this.extrasTotal = 0;
    for (let extra of this.extrasSeleccionados) {
      this.extrasTotal += Number(extra.price);
    }
    this.showCurrentTotal = this.cart.total + this.extrasTotal;
  }

  // enable editing info
  enableEditing() {
    this.isEditing = true;
  }
}
