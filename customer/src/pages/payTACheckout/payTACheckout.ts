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
import { BookingProvider } from '../../providers/booking/booking';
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
  isBooking : boolean;
  booking : any;
  bookingId : number;


  constructor(public nav: NavController, public alertController: AlertController, public navParams: NavParams,
              public userProvider: UserProvider, public takeAwayProvider: TakeAwayOpeningProvider,public cartProvider: CartProvider,
              public loadingCtrl: LoadingController, public toastCtrl: ToastController, public modalCtrl: ModalController,
              public orderProvider: OrderProvider, public paymentProvider: PaymentProvider, public bookingProvider: BookingProvider) {
             this.cart = navParams.get('cart');
              this.store = this.navParams.get('store');
              this.takeAwayOpening = this.navParams.get('takeAwayOpening');
              this.user = userProvider.getCurrentUser();
              this.calculateTotalToPay();
              this.isBooking = this.navParams.get('isBooking');
              this.bookingProvider.getBookingNumber(this.navParams.get('bookingRef')).then( e => this.bookingId = e);
              console.log(this.bookingId);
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
    return this.totalToPay = totalToPay + this.user.debt;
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
    if(this.user.debt != 0){
      Swal({
        title: '<strong>Deuda Encontrada</strong>',
        type: 'info',
        html:'Usted cuenta con una deuda pendiente de ' + this.user.debt + '$. De continuar se le cobrará el cargo antes mencionado'+
        '<br><br><div class="swalButtonContainer"><button id="btnCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
        '<button id="btnContinue" type="button" role="button" class="customSwalBtnGreen" >' + 'Continuar con el Pedido' + '</button><br></div>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn = document.getElementById("btnCancel");
      btn.addEventListener("click", (e:Event) => {
        Swal.close();
        this.nav.push(HomePage);
      });
      let btn2 = document.getElementById("btnContinue");
      btn2.addEventListener("click", (e:Event) =>{
        Swal.close();
        this.presentLoadingText();
        console.log('voy a grabar take away ', this.takeAwayOpening);
    
        if (this.promotionalCode != undefined){
          this.takeAwayOpening.discountAmmount = this.discountAmmount;
    
          this.takeAwayOpening.subTotal = this.totalToPay + this.discountAmmount;
          this.takeAwayOpening.totalToPay = this.takeAwayOpening.subTotal + this.user.debt;
          this.takeAwayOpening.offerCupon = this.promotionalCode;
    
        }
        else{
          this.takeAwayOpening.discountAmmount = 0;
          this.takeAwayOpening.subTotal = this.totalToPay;
          this.takeAwayOpening.totalToPay = this.takeAwayOpening.subTotal + this.user.debt;
        }
    
        this.takeAwayOpening.payMethod = this.payMethod;
        this.takeAwayOpening.storeLogoImage = this.store.logoImage;
        // TODO: que despues de insertar se agregue la orden. Ahi ya quedaría pronto el TA.
        this.takeAwayProvider.registerTakeAwayOpening(this.store, this.takeAwayOpening)
        .then((resp) => {
    
          console.log(this.bookingId);
          this.orderProvider.add(this.cart.stores, 'Take Away', this.takeAwayOpening.id, this.takeAwayOpening.takeAwayHour, this.isBooking, this.bookingId);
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
            this.user.debt=0;
            this.userProvider.update(this.user);
            this.nav.setRoot(HomePage);
          });
      });
    }
    else{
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
      this.takeAwayOpening.storeLogoImage = this.store.logoImage;
      // TODO: que despues de insertar se agregue la orden. Ahi ya quedaría pronto el TA.
      this.takeAwayProvider.registerTakeAwayOpening(this.store, this.takeAwayOpening)
      .then((resp) => {
  
        console.log(this.bookingId);
        this.orderProvider.add(this.cart.stores, 'Take Away', this.takeAwayOpening.id, this.takeAwayOpening.takeAwayHour, this.isBooking, this.bookingId);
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
          this.nav.setRoot(HomePage);
        });
    }
     // this.userProvider.update(this.user).then((x) => this.nav.setRoot(CloseTablePage, {store: this.store, tableOpening: this.tableOpening}));
     //this.nav.setRoot(CloseTablePage, {store: this.store, tableOpening: this.tableOpening});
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
