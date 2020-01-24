import { Component } from '@angular/core';
import { NavController, AlertController, NavParams, ModalController } from 'ionic-angular';
import { PayTACheckoutPage } from "../payTACheckout/payTACheckout";
import { Cart } from "../../models/cart";
import { Extra } from "../../models/extra";
import { TakeAwayOpening } from "../../models/takeAwayOpening";
import { TakeAwayOpeningProvider } from "../../providers/takeAway/takeAway";
import { UserProvider } from "../../providers/user/user";
import { AngularFirestore } from "angularfire2/firestore";
import { BookingProvider } from "../../providers/booking/booking"
import moment, { Moment } from 'moment';
import Swal from 'sweetalert2'
import { LogProvider } from '../../providers/log/log';
import { GeneralProvider } from '../../providers/API/general/general';
import { LoadingProvider } from './../../providers/loading/loading';
import { SendCodePhonePage } from '../verificate-number-phone/verificate-number-phone';
import firebase from 'firebase/app';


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
  maxTime: any;
  midnight: any;
  errorText: string;
  orderDate: Moment



  constructor(public nav: NavController, public alertController: AlertController, public NavParams: NavParams,
              public bookingProvider: BookingProvider, public takeAwayProvider: TakeAwayOpeningProvider,
              public userProvider: UserProvider, public afs: AngularFirestore, public logProvider: LogProvider, 
              private generalProvider: GeneralProvider, private loading: LoadingProvider,private UserProvider : UserProvider , private modalCtrl: ModalController) {
    this.cart = NavParams.get('cart');
    this.isBooking = this.NavParams.get('isBooking') ? this.NavParams.get('isBooking') : false;
    this.bookingRef = this.isBooking ? this.NavParams.get('bookingRef') : false;
    this.store = NavParams.get('store');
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

    
    let userv = this.userProvider.getCurrentUser();
    if(userv.phoneVerified != true)
    {
      let modal = this.modalCtrl.create(SendCodePhonePage,null,{enableBackdropDismiss:false,showBackdrop:true});
      modal.present();
    }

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
      this.loading.dismiss();
      return;
    }
    this.generalProvider.getServerTime().then(time => {
      if (this.checkTime(time)) {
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
          this.bookingProvider.addOrderToBooking(this.cart.stores, this.bookingRef);
          this.takeAwayOpening = this.takeAwayProvider.addOrderToTakeAwayOpening(this.cart.stores, takeAwayOpening, this.guestComment);
          this.nav.push(PayTACheckoutPage, {
            store: this.store,
            takeAwayOpening: this.takeAwayOpening,
            cart: this.cart,
            isBooking: this.isBooking,
            bookingRef: this.bookingRef,
            orderDate: this.orderDate,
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
          html: this.errorText,
          showCloseButton: true,
          focusConfirm: false,
          confirmButtonText: 'OK',
          confirmButtonColor: '#f14c13',
        });
      }
      this.loading.dismiss();
    });
  }

  checkTime(time) {
    if (this.isBooking) {
      return true;
    }
    let retorno;

    this.minTime = moment(time, 'YYYY-MM-DD HH:mm');
    if (this.store.open24Hours) {
      if (this.store.takeAwayMargin) {
        this.minTime.add(this.store.takeAwayMargin, 'minute');
      } else {
        this.minTime.add(30, 'minute');
      }
        let date = moment(time, 'YYYY-MM-DD HH:mm');
        let day = date.date();
        let month = date.month() + 1;
        let year = date.year();
        var orderHourMoment = moment(year + "-" + month + "-" + day + " " + this.orderHour, "YYYY-MM-DD HH:mm");
        this.errorText = "La hora debe ser mayor a " + this.minTime.format("HH:mm");
        return orderHourMoment.diff(this.minTime, 'minutes', true) > -1;
    } else {
      retorno = this.checkIfTimeCorrect(this.store.open, this.store.closes,time);
      this.errorText = "El horario para Take Away debe ser entre: " + this.minTime.format("HH:mm") + " y " + this.maxTime.format("HH:mm");
      if (!retorno && this.store.secondShift) {
        retorno = retorno || this.checkIfTimeCorrect(this.store.secondOpen, this.store.secondCloses,time);
        this.errorText += " o entre " + this.minTime.format("HH:mm") + " y " + this.maxTime.format("HH:mm");
      }
    }
    return retorno;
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

  checkIfTimeCorrect(open, closes, time) {
      var rightNow = moment(time, 'YYYY-MM-DD HH:mm');
      rightNow = moment(rightNow, "DD HH:mm");
      this.midnight = moment("24:00:00", "hh:mm:ss").format();
      this.midnight = moment(this.midnight).subtract(30, 'minute');
      this.openTime = moment(open, "HH:mm");
      this.closesTime = moment(closes, "HH:mm");
      if (this.closesTime < this.openTime) {
        this.closesTime = moment(this.store.closes, "HH:mm").add(1, 'day');
      }
      var closesTonight = moment(this.midnight).diff(this.closesTime, 'minutes', true);
      var beforeClose = this.closesTime.diff(rightNow, 'minutes', true);
      var afterOpen = rightNow.diff(this.openTime, 'minutes', true);
      if (beforeClose <= 0) {
        return false;
      }
      if (afterOpen > 0) {
        this.minTime = rightNow;
      } else {
        this.minTime = this.openTime;
      }
      var orderHourMoment = moment(rightNow.format('YYYY-MM-DD') + ' ' + this.orderHour);
      if (this.store.takeAwayMargin) {
        this.minTime.add(this.store.takeAwayMargin, 'minute');
      } else {
        this.minTime.add(30, 'minute');
      }
      this.maxTime = this.closesTime.subtract(30, 'minute');
      var canIorderBeforeClose = this.maxTime.diff(this.minTime, 'minutes', true);
      //si cierra denoche pero ya paso la hora.... no permitir
      if (closesTonight > 0 && canIorderBeforeClose < 0) {
        return -1;
        //si no cierra esta noche setear 23:30
      } else if (closesTonight <= 0) {
        this.maxTime = this.midnight;
      }
      var result1 = this.maxTime.diff(orderHourMoment, 'minutes', true);
      var result2 = orderHourMoment.diff(this.minTime, 'minutes', true);
      return (result1 > 0 && result2 > -1);
  }

}
