import { Component } from '@angular/core';
import { NavController, AlertController, NavParams, ModalController } from 'ionic-angular';
import { HomePage } from "../home/home";
import { User } from "../../models/user";
import { Cart } from "../../models/cart";
import { TakeAwayOpening } from "../../models/takeAwayOpening";
import { UserProvider } from "../../providers/user/user";
import { OrderProvider } from "../../providers/order/order";
import { TakeAwayOpeningProvider } from "../../providers/takeAway/takeAway";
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
  propina: any;
  totalToPayWithPropina=0;
  promotionalCode:any;
  discountAmmount: number = 0;


  constructor(public nav: NavController, public alertController: AlertController, public navParasm: NavParams,
              public userProvider: UserProvider, public takeAwayProvider: TakeAwayOpeningProvider,public cartProvider: CartProvider,
              public loadingCtrl: LoadingController, public toastCtrl: ToastController, public modalCtrl: ModalController,
              public orderProvider: OrderProvider) {
             this.cart = navParasm.get('cart');
              this.store = this.navParasm.get('store');
              this.takeAwayOpening = this.navParasm.get('takeAwayOpening');
              this.user = userProvider.getCurrentUser();
              this.calculateTotalToPay();
              this.totalToPayWithPropina = this.totalToPay;

              // tableProvider.setTableOpeningTotalToPay(this.tableOpening,this.totalToPay);
              this.propina = 10;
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

  segmentChanged(){
    if (this.propina == 1){
      this.totalToPayWithPropina = this.totalToPay;
    }
    else{
      let auxNumb = (this.totalToPay * this.propina)/100;
      this.totalToPayWithPropina = this.totalToPay + auxNumb;
    }
  }

  buy(){
    this.segmentChanged();
    if (this.propina.length == 0|| this.propina == undefined) {
      // show alert
      let alert = this.alertController.create({
        title: 'Atención',
        subTitle: 'Seleccione propina por favor',
        buttons: ['OK']
      });
      alert.present();
      return false;
    }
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
      this.takeAwayOpening.propina = this.totalToPayWithPropina - this.totalToPay;
      this.takeAwayOpening.subTotal = this.totalToPay + this.discountAmmount;
      this.takeAwayOpening.offerCupon = this.promotionalCode;

    }
    else{
      this.takeAwayOpening.discountAmmount = 0;
      this.takeAwayOpening.propina = this.totalToPayWithPropina - this.totalToPay;
      this.takeAwayOpening.subTotal = this.totalToPay;
    }

    // TODO: que despues de insertar se agregue la orden. Ahi ya quedaría pronto el TA.
    this.takeAwayProvider.registerTakeAwayOpening(this.store, this.takeAwayOpening).then((resp) => {

      console.log('Agrego la order');
      this.orderProvider.add(this.cart.stores, 'Take Away', this.takeAwayOpening.id, this.takeAwayOpening.takeAwayHour);
      // this.cartProvider.clearCart();
      this.cartProvider.emptyCart();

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
      let newCuponArray = this.user.offerCupons.filter(e => e.code != this.promotionalCode.code);
      this.user.offerCupons = newCuponArray;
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
          this.segmentChanged();
        }
      }
    });
    filterModal.present();
  }

  segmentChanged(){
    if (this.propina == 1){
      this.totalToPayWithPropina = this.totalToPay;
    }
    else{
      let auxNumb = (this.totalToPay * this.propina)/100;
      this.totalToPayWithPropina = this.totalToPay + auxNumb;
    }
  }
}
