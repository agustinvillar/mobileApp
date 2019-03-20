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
    let currentDay =  now.date();
    this.daysToPick = currentDay+","+(currentDay+1);
    console.log("Days",  this.daysToPick);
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
      console.log("va a grabar el TakeAwayopening...");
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

      this.takeAwayOpening = this.takeAwayProvider.addOrderToTakeAwayOpening(this.cart.stores, takeAwayOpening);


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
      this.nav.push(PayTACheckoutPage, {store: this.store, takeAwayOpening: this.takeAwayOpening, cart: this.cart});
      //if the time is not valid notify user
    }else{

      // show alert
        Swal({
        title: 'Atención',
        type: 'error',
        html:"El horario que ingreso no permitido.<p>El horario para Take Away debe ser entre: "+this.minTime.format("DD-MM HH:mm")+" y "+this.maxTime.format("DD-MM HH:mm")+"</p>",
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
  // checkIfTimeCorrect(){
  //   var rightNow = moment();
  //   var rightNow = moment(rightNow, "DD HH:mm");
  //   var midnight = moment("24:00:00", "hh:mm:ss").format();
  //   var isTomorrow = moment(midnight).diff(rightNow, 'minutes', true);
  //   this.openTime =  moment(this.store.open, "HH:mm");
  //   this.closesTime =  moment(this.store.closes, "HH:mm");
  //   if(this.closesTime < this.openTime){
  //     this.closesTime =  moment(this.store.closes, "HH:mm").add(1, 'day');
  //   }
  //   var beforeClose = this.closesTime.diff(rightNow, 'minutes', true);
  //   var afterOpen =  rightNow.diff(this.openTime, 'minutes', true);
  //   var isToday = beforeClose > 0 && afterOpen >0;
  //   var openTime = this.closesTime.diff(this.openTime, 'minutes', true);
  //
  //   if(openTime>=1400 && !isToday && isTomorrow>0 && Number(this.store.open.slice(0,2))< 6 && Number(this.store.closes.slice(0,2))){
  //     this.openTime =  moment(this.store.open, "HH:mm").add(1, 'day');
  //     this.closesTime =  moment(this.store.closes, "HH:mm").add(1, 'day');
  //   }
  //
  //   var result3 = rightNow.diff(this.openTime, 'minutes', true);
  //   var result4 = rightNow.diff(this.closesTime, 'minutes', true);
  //   if( result3 > 0 && result4<0){
  //     this.minTime = rightNow;
  //   }else{
  //     this.minTime = this.openTime;
  //   }
  //
  //   var orderHourMoment= moment(this.orderHour)
  //
  //   if(this.store.takeAwayMargin){
  //       this.minTime.add(this.store.takeAwayMargin, 'minute');
  //   }else{
  //       this.minTime.add(30, 'minute');
  //   }
  //   // console.log("minTime",this.minTime);
  //   //
  //   // console.log("this.openTime",this.openTime);
  //   // console.log("closesTime",this.closesTime);
  //   this.maxTime = this.closesTime.subtract(30, 'minute');
  //   //     console.log("maxTime",this.maxTime);
  //   // console.log("orderHourMoment",orderHourMoment);
  //   var result1 = this.maxTime.diff(orderHourMoment, 'minutes', true);
  //   // console.log("result1 ",result1 );
  //   var result2 = orderHourMoment.diff(this.minTime, 'minutes', true);
  //   // console.log("result2 ",result2 );
  //   return (result1>0 && result2>0);
  // }

  checkIfTimeCorrect(){
    var rightNow = moment();
    rightNow = moment(rightNow, "DD HH:mm");
    var midnight = moment("24:00:00", "hh:mm:ss").format();
    midnight = moment(midnight).subtract(30, 'minute');


    this.openTime =  moment(this.store.open, "HH:mm");
    this.closesTime =  moment(this.store.closes, "HH:mm");
    if(this.closesTime < this.openTime){
      this.closesTime =  moment(this.store.closes, "HH:mm").add(1, 'day');
    }

    var closesTonight = moment(midnight).diff(this.closesTime, 'minutes', true);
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
     this.maxTime =  midnight;
    }

    //     console.log("maxTime",this.maxTime);
    // console.log("orderHourMoment",orderHourMoment);
    var result1 = this.maxTime.diff(orderHourMoment, 'minutes', true);
    // console.log("result1 ",result1 );
    var result2 = orderHourMoment.diff(this.minTime, 'minutes', true);
    // console.log("result2 ",result2 );
    return (result1>0 && result2>0);
  }

  // enable editing info
  enableEditing() {
    this.isEditing = true;
  }
}
