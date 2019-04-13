import { Component } from '@angular/core';
import { NavController, AlertController, NavParams, ModalController } from 'ionic-angular';
import { HomePage } from "../home/home";
import { User } from "../../models/user";
import { Cart } from "../../models/cart";
import { TakeAwayOpening } from "../../models/takeAwayOpening";
import { UserProvider } from "../../providers/user/user";
import { OrderProvider } from "../../providers/order/order";
import { TakeAwayOpeningProvider } from "../../providers/takeAway/takeAway";
import { PaymentProvider } from "../../providers/payment/payment";
import { CartProvider } from "../../providers/cart/cart";
import { CartPage } from '../cart/cart';
import { CloseTablePage } from '../closeTable/closeTable';
import { ReviewStorePage } from '../reviewStore/reviewStore';
import moment from 'moment';
import { LoadingController } from 'ionic-angular';
import { ToastController } from 'ionic-angular';
import { OfferPage } from "../offer/offer";
import Swal from 'sweetalert2'
declare let swal: any;

@Component({
  selector: 'page-payTACheckout',
  templateUrl: 'payTACheckout.html'
})
export class PayTACheckoutPage {
  isEditing = false;
  address: any;
  store: any;
  table: any;
  user: User;
  cart: Cart;
  takeAwayOpening: TakeAwayOpening;
  totalToPay = 0;
  hideDetail = true;
  payMethod='';
  promotionalCode:any;
  discountAmmount: number = 0;
  hourTakeAway: string;


  constructor(public nav: NavController, public alertController: AlertController, public navParasm: NavParams,
              public userProvider: UserProvider, public takeAwayProvider: TakeAwayOpeningProvider,public cartProvider: CartProvider,
              public loadingCtrl: LoadingController, public toastCtrl: ToastController, public modalCtrl: ModalController,
              public orderProvider: OrderProvider, public paymentProvider: PaymentProvider) {
             this.cart = navParasm.get('cart');
              this.store = this.navParasm.get('store');
              this.takeAwayOpening = this.navParasm.get('takeAwayOpening');
              this.hourTakeAway = moment(this.takeAwayOpening.takeAwayHour).format("HH:mm");
              this.takeAwayOpening.takeAwayHour = this.hourTakeAway;
              this.user = userProvider.getCurrentUser();
              this.calculateTotalToPay();
              if(this.takeAwayOpening.extras){
                for(let extra of this.takeAwayOpening.extras){
                    this.totalToPay +=  Number(extra.price);
                }
  }
}

  calculateTotalToPay(){
    let totalToPay = 0;
    for(let i = 0; i < this.takeAwayOpening.orders.length; i++){
      totalToPay= totalToPay + this.takeAwayOpening.orders[i].items[0].subTotal;
    }
    return this.totalToPay = totalToPay;
  }

  feedback(store){
    this.nav.setRoot(ReviewStorePage, {store: store});
  }

  showDetail(){
    this.hideDetail = !this.hideDetail;
  }

  buy(){
    if (this.payMethod.length == 0|| this.payMethod == undefined) {
      // show alert
      let alert = this.alertController.create({
        title: 'Atención',
        subTitle: 'Seleccione método de pago por favor',
        buttons: ['OK']
      });
      alert.present();
      return false;
    }
    this.presentLoadingText();
    console.log('voy a grabar take away ', this.takeAwayOpening);

    if (this.promotionalCode != undefined){
      this.takeAwayOpening.discountAmmount = this.discountAmmount;

      this.takeAwayOpening.subTotal = this.totalToPay + this.discountAmmount;
      this.takeAwayOpening.totalToPay = this.takeAwayOpening.subTotal;
      this.takeAwayOpening.offerCupon = this.promotionalCode;

    }
    else{
      this.takeAwayOpening.discountAmmount = 0;
      this.takeAwayOpening.subTotal = this.totalToPay;
      this.takeAwayOpening.totalToPay = this.takeAwayOpening.subTotal;
    }

    this.takeAwayOpening.payMethod = this.payMethod;

    // TODO: que despues de insertar se agregue la orden. Ahi ya quedaría pronto el TA.
    this.takeAwayProvider.registerTakeAwayOpening(this.store, this.takeAwayOpening)
    .then((resp) => {

      console.log('Agrego la order');
      this.orderProvider.add(this.cart.stores, 'Take Away', this.takeAwayOpening.id, this.takeAwayOpening.takeAwayHour);
    })
    .then((res) => {
        this.cartProvider.emptyCart();
    })
    .then((res) => {
        (this.paymentProvider.addTA(this.user, this.takeAwayOpening));
    })
    .then((res) => {
      this.removePromotionalCode();
      this.presentPaymentConfirmation();
     // this.userProvider.update(this.user).then((x) => this.nav.setRoot(CloseTablePage, {store: this.store, tableOpening: this.tableOpening}));
     //this.nav.setRoot(CloseTablePage, {store: this.store, tableOpening: this.tableOpening});
      this.nav.setRoot(HomePage);
    });
  }

  backToStart(){
    this.nav.setRoot(HomePage);
  }

  presentPaymentConfirmation(){
    let toast = this.toastCtrl.create({
    message: "Tu pago ha sido confirmado!",
    duration: 2000,
    closeButtonText: "X"
  });
  toast.present();
  }

  presentLoadingText() {
    let loading = this.loadingCtrl.create({
      content: 'Generando Pedido...'
    });

    loading.present();
    setTimeout(() => {
      loading.dismiss();
      Swal({
        type: 'success',
        title: 'Tu pedido ha sido creado!',
        showConfirmButton: false,
        timer: 1200
      });

    }, 2200);
  }

  public saveCode(email: string): void {
    console.log('codigo valido', email);
    if (email =="123") {
      console.log('codigo valido', email);
    }
    else{
      console.log('codigo no valido, no guardo');
    }
  }

  public handleRefusalToSetEmail(dismissMethod: string): void {
    // dismissMethod can be 'cancel', 'overlay', 'close', and 'timer'
    // ... do something
  }

  removePromotionalCode(){
    if (this.promotionalCode != undefined){
     this.promotionalCode.active = false;
      this.userProvider.update(this.user);
    }

  }

  setPromotionalCode(){
    let filterModal = this.modalCtrl.create(OfferPage,{fromCheckout: true});
    filterModal.onDidDismiss(data => {
      if (data != null){
        if (this.promotionalCode == undefined){
          this.promotionalCode = data;
          console.log('codigo ', this.promotionalCode);
          if (this.promotionalCode.discountNumber != 0){
            this.discountAmmount = this.promotionalCode.discountNumber;
            this.totalToPay = this.totalToPay-this.promotionalCode.discountNumber;
          }
          if (this.promotionalCode.discountPercent != 0){
            this.discountAmmount = ((this.totalToPay*this.promotionalCode.discountPercent)/100);
            this.totalToPay = this.totalToPay-this.discountAmmount;
          }
          if (this.totalToPay < 0){
            this.totalToPay = 0;
          }
        }
      }
    });
    filterModal.present();
  }
}
