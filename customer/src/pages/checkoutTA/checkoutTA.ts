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
import { SRIntegrationProvider } from '../../providers/SRIntegration/SRIntegration';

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
              public commonCodeProvider: CommonCodeProvider, public settingProvider: SettingsProvider,
              public srIntegrationProvider: SRIntegrationProvider) {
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
        //this.srIntegrationProvider.sendTaOrdersToSoftRestaurant(this.store, this.takeAwayOpening, this.minTime);
      } else {
        if(this.store.takeAwayBeforeClose){
          Swal({
            title: 'Horario no permitido',
            type: 'error',
            html: 'Horario inválido o menor al actual! El horario debe ser ' + this.store.takeAwayMargin + ' minutos después de la hora actual o ' + this.store.takeAwayBeforeClose + ' minutos antes del cierre del restaurante',
            showCloseButton: true,
            focusConfirm: false,
            confirmButtonText: 'OK',
            confirmButtonColor: '#f14c13',
          });
        }
        else{
          Swal({
            title: 'Horario no permitido',
            type: 'error',
            html: 'Horario inválido o menor al actual! El horario debe ser ' + this.store.takeAwayMargin + ' minutos después de la hora actual.',
            showCloseButton: true,
            focusConfirm: false,
            confirmButtonText: 'OK',
            confirmButtonColor: '#f14c13',
          });
        }
      }
      this.loading.dismiss();
    });
  }

  checkTime(time) {
    let today = moment(moment.now());
    let todayday = this.commonCodeProvider.getDayOfWeek(today.day())
    this.minTime = moment(time, "YYYY-MM-DD HH:mm");
    let todayinDays = moment(moment.now(), 'YYYY-MM-DD HH:mm')
    this.minTimeStore = moment(this.store.daysSchedule[todayday].firstOpen, 'HH:mm');
    this.midnight = moment("24:00:00", "hh:mm:ss").format();
    this.midnight = moment(this.midnight).subtract(30, 'minute');
    if (this.isBooking){
      return true;
    }
    let retorno;
    if(this.store.daysSchedule[todayday].open24Hours){
      this.maxTime = this.midnight;
      let now = moment(moment(), 'YYYY-MM-DD HH:mm');
      var rightNow = moment(time, 'YYYY-MM-DD HH:mm');
      if(this.store.takeAwayMargin){
        var orderHourMoment = moment(rightNow.format('YYYY-MM-DD') + ' ' + this.orderHour);
        if (orderHourMoment.isBefore(now)) {
          retorno = false;
        } else {
          this.minTime.add(this.store.takeAwayMargin, 'minute');
          if(this.store.takeAwayBeforeClose){
          this.maxTime.subtract(this.store.takeAwayBeforeClose, 'minute')
          }
          if(orderHourMoment.isBefore(this.minTime)){
            retorno = false
          }
          else{
            retorno = true;
          }
        }
      }
      else {
        if (orderHourMoment.isBefore(now)) {
          retorno = false;
        } else {
          this.minTime.add(this.settingProvider.getDefaultTAMaring(), "minute");
          if(this.store.takeAwayBeforeClose){
            this.maxTime.subtract(this.store.takeAwayBeforeClose, 'minute');
          }
          if (orderHourMoment.isBefore(this.minTime)) {
            retorno = false;
          } else {
            retorno = true;
          }
        }
      }
    }
    else {
      if(this.store.daysSchedule[todayday]){
        if(this.store.takeAwayMargin){
          this.minTimeStore = moment(this.store.daysSchedule[todayday].firstOpen, 'HH:mm').add(this.store.takeAwayMargin, 'minute');
        }
        else{
          this.minTimeStore = moment(this.store.daysSchedule[todayday].firstOpen, 'HH:mm');
        }
        if(this.store.takeAwayBeforeClose){
          this.maxTimeStore = moment(this.store.daysSchedule[todayday].firstCloses, 'HH:mm').subtract(this.store.takeAwayBeforeClose, 'minute');
        }
        else{
          this.maxTimeStore = moment(this.store.daysSchedule[todayday].firstCloses, 'HH:mm');
        }
        retorno = this.checkIfTimeCorrect(this.store.daysSchedule[todayday].firstOpen, this.store.daysSchedule[todayday].firstCloses, time);
        this.errorText = "El horario para Take Away debe ser entre: " + this.minTimeStore.format("HH:mm") + " y " + this.maxTimeStore.format("HH:mm");
        if(this.store.daysSchedule[todayday].secondShift){
          if(this.store.takeAwayMargin){
            this.minTimeStore2 = moment(this.store.daysSchedule[todayday].secondOpen, 'HH:mm').add(this.store.takeAwayMargin, 'minute');
          }
          else{
            this.minTimeStore2 = moment(this.store.daysSchedule[todayday].secondOpen, 'HH:mm');
          }
          if(this.store.takeAwayBeforeClose){
            this.maxTimeStore2 = moment(this.store.daysSchedule[todayday].secondCloses, 'HH:mm').subtract(this.store.takeAwayBeforeClose, 'minute');
          }
          else{
            this.maxTimeStore2 = moment(this.store.daysSchedule[todayday].secondCloses, 'HH:mm');
          }
          this.errorText += " o entre " + this.minTimeStore2.format("HH:mm") + " y " + this.maxTimeStore2.format("HH:mm");
        }
        if(this.store.daysSchedule[todayday].secondShift){
          retorno = retorno || this.checkIfTimeCorrect(this.store.daysSchedule[todayday].secondOpen, this.store.daysSchedule[todayday].secondCloses,time);
        }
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
    let now = moment(moment(), 'YYYY-MM-DD HH:mm');
    let nowFormat = now.format('YYYY-MM-DD');
      let today = moment(moment.now());
      let todayday = this.commonCodeProvider.getDayOfWeek(today.day())
      var rightNow = moment(time, 'YYYY-MM-DD HH:mm');
      rightNow = moment(rightNow, "DD HH:mm");
      this.midnight = moment("24:00:00", "hh:mm:ss").format();
      this.midnight = moment(this.midnight).subtract(30, 'minute');
      this.openTime = moment(nowFormat + "" + open , 'YYYY-MM-DD HH:mm');
      this.closesTime = moment(nowFormat + "" + closes, 'YYYY-MM-DD HH:mm');
      if (this.closesTime < this.openTime) {
        this.closesTime = moment(this.store.daysSchedule[todayday].firstCloses, "HH:mm").add(1, 'day');
      }
      var closesTonight = moment(this.midnight).diff(this.closesTime, 'minutes', true);
      var orderHourMoment = moment(rightNow.format('YYYY-MM-DD') + ' ' + this.orderHour);
      if(orderHourMoment.isBefore(now)){
        return false;
      }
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
      if (this.store.takeAwayMargin) {
        this.minTime.add(this.store.takeAwayMargin, 'minute');
      } else {
        this.minTime.add(this.settingProvider.getDefaultTAMaring(), 'minute');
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
