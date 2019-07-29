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
import Swal from 'sweetalert2'
declare let swal: any;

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
  openTime: any;
  closesTime: any;
  minTime: any;
  maxTime: any;
  midnight: any;
  errorText: string;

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
      this.checkTime();
      console.log(this.minTime)
      this.orderHour = this.minTime.format("HH:mm");
      console.log(this.orderHour )
    }

    this.extrasTotal = 0;
    this.showCurrentTotal = this.cart.total;
    var lang =navigator.language;
    moment.locale(lang);
  }

  getHour(id: string) {
    var booking = this.afs.collection('bookings').doc(id).ref;
    booking.get().then(doc => {
      this.orderHour = doc.data().bookingHour;
      console.log("cambio order hour", this.orderHour);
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
  // updateInput() {
  //   setInterval(function () {
  //     let time = moment(this.orderHour, 'HH:mm');
  //     if (time.diff(this.getMobileTime(), 'minutes') < 5)
  //       this.orderHour = this.getMinTime();
  //   }.bind(this), 2000);
  // }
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
      });
      this.loading.present();
     } catch (error) {

      let alert = this.alertController.create({
    } catch (error) {
      Swal({

        title: 'Atención',
        type: 'warning',
        html:error,
        showCloseButton: true,
        focusConfirm: false,
        confirmButtonText:'OK',
        confirmButtonColor: '#f14c13',
      });
    }

    if(this.checkTime()){
        let takeAwayOpening = new TakeAwayOpening();
        takeAwayOpening.userId= this.userId;
        takeAwayOpening.storeId= this.store.id;
        takeAwayOpening.userName = this.userProvider.getCurrentUser().name;
        takeAwayOpening.observations= this.guestComment;
        takeAwayOpening.takeAwayHour= this.orderHour;
        takeAwayOpening.extras= [];
        for(let extra of this.extrasSeleccionados){
          takeAwayOpening.extras.push(extra);
        }
        takeAwayOpening.orders= [];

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
    }else{
      Swal({
        title: 'Horario no permitido',
        type: 'error',
        html: this.errorText,
        showCloseButton: true,
        focusConfirm: false,
        confirmButtonText:'OK',
        confirmButtonColor: '#f14c13',
      });
    }
  }

  checkTime(){
    let retorno;
    this.minTime = moment();
    if(this.store.open24Hours){
      if(this.store.takeAwayMargin){
        this.minTime.add(this.store.takeAwayMargin, 'minute');
      }else{
          this.minTime.add(30, 'minute');
      }
      var orderHourMoment= moment(this.orderHour)
      this.errorText = "La hora debe ser mayor a "+this.minTime.format("HH:mm");
      return orderHourMoment.diff(this.minTime, 'minutes', true);
    }else{
      retorno = this.checkIfTimeCorrect(this.store.open,this.store.closes);
      this.errorText ="El horario para Take Away debe ser entre: "+this.minTime.format("HH:mm")+" y "+this.maxTime.format("HH:mm");
      if(!retorno && this.store.secondShift){
        retorno = retorno || this.checkIfTimeCorrect(this.store.secondOpen,this.store.secondCloses);
        this.errorText += " o entre "+this.minTime.format("HH:mm")+" y "+this.maxTime.format("HH:mm");
      }
    }
    return retorno;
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

  checkIfTimeCorrect(open, closes){
    var rightNow = moment();
    if(this.store.open24Hours){
      if(this.store.takeAwayMargin){
        this.minTime.add(this.store.takeAwayMargin, 'minute');
      }else{
          this.minTime.add(30, 'minute');
      }
      return true;
    }else{
      rightNow = moment(rightNow, "DD HH:mm");
      this.midnight = moment("24:00:00", "hh:mm:ss").format();
      this.midnight = moment(this.midnight).subtract(30, 'minute');
      this.openTime =  moment(open, "HH:mm");
      this.closesTime =  moment(closes, "HH:mm");
      if(this.closesTime < this.openTime){
        this.closesTime =  moment(this.store.closes, "HH:mm").add(1, 'day');
      }
      var closesTonight = moment(this.midnight).diff(this.closesTime, 'minutes', true);
      var beforeClose = this.closesTime.diff(rightNow, 'minutes', true);
      var afterOpen =  rightNow.diff(this.openTime, 'minutes', true);
      if( afterOpen> 0 && beforeClose>0){
        this.minTime = rightNow;
      }else{
        this.minTime = this.openTime;
      }
      var orderHourMoment= moment(this.orderHour)
      if(this.store.takeAwayMargin){
          this.minTime.add(this.store.takeAwayMargin, 'minute');
      }else{
          this.minTime.add(30, 'minute');
      }
      this.maxTime = this.closesTime.subtract(30, 'minute');
      var canIorderBeforeClose = this.maxTime.diff(this.minTime, 'minutes', true);
      //si cierra denoche pero ya paso la hora.... no permitir
      if(closesTonight>0 && canIorderBeforeClose<0){
        return -1;
      //si no cierra esta noche setear 23:30
    }else if(closesTonight <= 0){
      this.maxTime =  this.midnight;
      }
      var result1 = this.maxTime.diff(orderHourMoment, 'minutes', true);
      var result2 = orderHourMoment.diff(this.minTime, 'minutes', true);
      return (result1>0 && result2>0);
    }
  }
}
