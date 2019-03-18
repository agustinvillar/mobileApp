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
orderHour: string;
store: any;
userId: any;
showCurrentTotal:number;
extrasTotal: number;
extrasSeleccionados?:Array<Extra>;
takeAwayOpening: TakeAwayOpening;

constructor(public nav: NavController, public alertController: AlertController, public navParasm: NavParams,
  public orderProvider: OrderProvider, public takeAwayProvider: TakeAwayOpeningProvider,public cartProvider:CartProvider,
  public userProvider: UserProvider) {
    this.cart = navParasm.get('cart');
    this.store = navParasm.get('store');
    this.isEditing = true;
    this.userId = this.userProvider.getCurrentUser().id;
    this.extrasSeleccionados = [];
    let now = moment();
    let time = now.add(1, 'hour');
    this.orderHour = moment(time.format(), moment.ISO_8601).format("HH:mm");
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

    if(this.checkIfTimeCorrect(this.orderHour)){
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
      var rightNow = moment();
      var rightNow = moment(rightNow, "HH:mm");
      var endTime = moment(this.store.closes, "hh:mm");
      if(this.store.closes<this.store.open){
        endTime.add(1, 'day');
      }
      var maxTakeOutTime = rightNow.add(this.store.takeAwayMargin, 'minute');

      var maxTime = endTime.subtract(30, 'minute');
      // show alert
        Swal({
        title: 'Atención',
        type: 'error',
        html:"El horario que ingreso no permitido.<p>El horario para Take Away debe ser entre: "+maxTakeOutTime.format("DD-MM HH:mm")+" y "+maxTime.format("DD-MM HH:mm")+"</p>",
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
  checkIfTimeCorrect(orderHour){
    var rightNow = moment();
    var rightNow = moment(rightNow, "HH:mm");
    var orderHourMoment= moment(orderHour, "HH:mm");
    var endTime = moment(this.store.closes, "hh:mm");
    if(this.store.closes<this.store.open){
      endTime.add(1, 'day');
    }
    if(this.store.takeAwayMargin){
        var maxTakeOutTime = rightNow.add(this.store.takeAwayMargin, 'minute');
    }else{
        var maxTakeOutTime = rightNow.add(30, 'minute');
    }
    var maxTakeOutTime = rightNow.add(this.store.takeAwayMargin, 'minute');
    var maxTime = endTime.subtract(30, 'minute');
    var result = maxTime.diff(orderHourMoment, 'minutes', true);
    if(result>=0){
      result = orderHourMoment.diff(maxTakeOutTime, 'minutes', true);
    }
    return result>0;
  }

  // enable editing info
  enableEditing() {
    this.isEditing = true;
  }
}
