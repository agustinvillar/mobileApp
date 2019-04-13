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
import moment from 'moment';
import Swal from 'sweetalert2'
declare let swal: any;

@Component({
selector: 'page-checkoutTA',
templateUrl: 'checkoutTA.html'
})
export class CheckoutTAPage {
cart: Cart;
isEditing = false;
address: any;
guestComment: any;
orderHour: any;
store: any
userId: any;
showCurrentTotal:number;
extrasTotal: number;
extrasSeleccionados?:Array<Extra>;
takeAwayOpening: TakeAwayOpening;
openTime: any;
closesTime: any;
minTime: any;
maxTime: any;
midnight: any;

constructor(public nav: NavController, public alertController: AlertController, public navParasm: NavParams,
  public orderProvider: OrderProvider, public takeAwayProvider: TakeAwayOpeningProvider,public cartProvider:CartProvider,
  public userProvider: UserProvider) {
    this.cart = navParasm.get('cart');
    this.store = navParasm.get('store');
    this.isEditing = true;
    this.userId = this.userProvider.getCurrentUser().id;
    this.extrasSeleccionados = [];
    var lang =navigator.language;
    moment.locale(lang);
    let now = moment();
    let time = now.add(1, 'hour');
    this.orderHour = time.format();
    this.extrasTotal = 0;
    this.showCurrentTotal = this.cart.total;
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


  // place order button click
  buy() {
    // need to validate the address
    if (this.orderHour == undefined || this.orderHour == null) {
      // show alert
        Swal({
        title: 'Atención',
        type: 'warning',
        html:"Ingrese un horario para su pedido",
        showCloseButton: true,
        focusConfirm: false,
        confirmButtonText:'OK',
        confirmButtonColor: '#f14c13',
      });
      return false;
    }

    if(this.checkIfTimeCorrect()){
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

      this.takeAwayOpening = this.takeAwayProvider.addOrderToTakeAwayOpening(this.cart.stores, takeAwayOpening);


      this.nav.push(PayTACheckoutPage, {store: this.store, takeAwayOpening: this.takeAwayOpening, cart: this.cart});
      //if the time is not valid notify user
    }else{

      // show alert
        Swal({
        title: 'Horario no permitido',
        type: 'error',
        html:"El horario para Take Away debe ser entre: "+this.minTime.format("HH:mm")+" y "+this.maxTime.format("HH:mm"),
        showCloseButton: true,
        focusConfirm: false,
        confirmButtonText:'OK',
        confirmButtonColor: '#f14c13',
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

  checkIfTimeCorrect(){
    var rightNow = moment();
    rightNow = moment(rightNow, "DD HH:mm");
    this.midnight = moment("24:00:00", "hh:mm:ss").format();
    this.midnight = moment(this.midnight).subtract(30, 'minute');
    this.openTime =  moment(this.store.open, "HH:mm");
    this.closesTime =  moment(this.store.closes, "HH:mm");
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
    var canIorderBeforeClose = this.maxTime.diff(rightNow, 'minutes', true);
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

  // enable editing info
  enableEditing() {
    this.isEditing = true;
  }
}
