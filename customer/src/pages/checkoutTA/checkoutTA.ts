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
    this.orderHour = moment(now.format(), moment.ISO_8601).format("HH:mm");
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
      let alert = this.alertController.create({
        title: 'Atención',
        subTitle: 'Ingrese un horario para su pedido',
        buttons: ['OK']
      });
      alert.present();
      return false;
    }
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
    this.takeAwayOpening.extrasTotal = this.extrasTotal;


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
