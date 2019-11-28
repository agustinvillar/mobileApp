import { LoadingProvider } from './../../providers/loading/loading';
import { Component } from '@angular/core';
import { NavController, AlertController, NavParams, ModalController } from 'ionic-angular';
import { HomePage } from "../home/home";
import { User } from "../../models/user";
import { Cart } from "../../models/cart";
import { TakeAwayOpening } from "../../models/takeAwayOpening";
import { ViewTypes, UserProvider } from '../../providers/user/user';
import { OrderProvider } from "../../providers/order/order";
import { TakeAwayOpeningProvider } from "../../providers/takeAway/takeAway";
import { PaymentProvider } from "../../providers/payment/payment";
import { CartProvider } from "../../providers/cart/cart";
import { ReviewStorePage } from '../reviewStore/reviewStore';
import { LoadingController } from 'ionic-angular';
import { ToastController } from 'ionic-angular';
import { OfferPage } from "../offer/offer";
import Swal from 'sweetalert2'
import { BookingProvider } from '../../providers/booking/booking';
import { TableOpening } from '../../models/tableOpening';
import { TableProvider } from '../../providers/table/table';
import * as Enums from '../../providers/enums';
import { GeneralProvider } from '../../providers/API/general/general';
import { SettingsProvider } from '../../providers/settings/settings';
import { PayPage } from '../pay/pay';
import { LogProvider } from '../../providers/log/log';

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
  takeAway: boolean;
  takeAwayOpening: TakeAwayOpening;
  totalToPay = 0;
  hideDetail: boolean;
  payMethod: 'TARJETA' | 'EFECTIVO';
  tableOpening: TableOpening;
  orderType: string = Enums.orderType.TakeAway;
  promotionalCode: any;
  discountAmmount: number = 0;
  isBooking: boolean;
  booking: any;
  bookingId: number;
  bookingDate: string;
  hourTakeAway: string;


  constructor(public nav: NavController, public alertController: AlertController, public navParams: NavParams,
    public userProvider: UserProvider, public takeAwayProvider: TakeAwayOpeningProvider, public cartProvider: CartProvider,
    public loadingCtrl: LoadingController, public toastCtrl: ToastController, public modalCtrl: ModalController,
    public orderProvider: OrderProvider, public paymentProvider: PaymentProvider, public bookingProvider: BookingProvider,
    public tableProvider: TableProvider, public generalProvider: GeneralProvider, public settingsProvider: SettingsProvider,
    private loadingProvider: LoadingProvider, public logProvider: LogProvider) {
    this.cart = navParams.get('cart');
    this.store = this.navParams.get('store');
    this.takeAwayOpening = this.navParams.get('takeAwayOpening');
    this.bookingDate = this.navParams.get('orderDate');
    this.tableOpening = navParams.get('tableOpening');
    this.user = userProvider.getCurrentUser();
    enum orderType {

    }
    this.calculateTotalToPay();
    this.isBooking = this.navParams.get('isBooking');
    this.bookingProvider.getBookingNumber(this.navParams.get('bookingRef')).then(e => this.bookingId = e);
    if (this.takeAwayOpening.extras) {
      for (let extra of this.takeAwayOpening.extras) {
        this.totalToPay += Number(extra.price);
      }

    }
  }

  calculateTotalToPay() {
    let totalToPay = 0;
    for (let i = 0; i < this.takeAwayOpening.orders.length; i++) {
      totalToPay = totalToPay + this.takeAwayOpening.orders[i].items[0].subTotal;
    }
    return this.totalToPay = totalToPay;
  }

  feedback(store) {
    this.nav.push(ReviewStorePage, { store: store });
  }

  showDetail() {
    this.hideDetail = !this.hideDetail;
  }

  payWithCash() {
    this.paymentProvider.payWithCash(this.user.email, this.takeAwayOpening.totalToPay,this.store.id, 0)
      .then(paymentId => {
        this.completeTakeAway(paymentId);
      }).catch(error => {
        this.generalProvider.getServerIncremental().then(time =>{
          this.logProvider.addError({
            error:error,
            date: time,
            userId:this.user.id,
            page:"PayTACheckoutPage",
            function:"payWithCash L100",
            module:"mobileApp"
          }).then(a =>{
            this.generalProvider.logErrors().then(res =>{
              if(res){
                return true;
              }
              else{
                return false;
              }
            });
            this.generalProvider.sendErrorViaEmail().then(res =>{
              if(res){
                return true;
              }
              else{
                return false;
              }
            });
          });
        });
      });
  }

  payWithCard() {
    const modal = this.modalCtrl.create(PayPage,
      {
        amount: this.takeAwayOpening.totalToPay,
        type: 0, //TakeAway
        store: this.store
      });
    modal.present();
    modal.onDidDismiss(data => {
      if (data !== undefined && data.Payment === true) {

        this.completeTakeAway(data.PaymentId);
      } else {
        Swal("Ups!", "No se ha podido realizar el pago", "error");
      }
    });
  }

  completeTakeAway(paymentId) {
    this.loadingProvider.present('Espere...');
    this.generalProvider.getServerTime().then(time => {
      // TODO: que despues de insertar se agregue la orden. Ahi ya quedaría pronto el TA.
      this.takeAwayProvider.registerTakeAwayOpening(this.store, this.takeAwayOpening, time)
        .then((resp) => {
          let orderType = Enums.orderType.Reserva;
          if (!this.isBooking) {
            orderType = Enums.orderType.TakeAway;
          }
          let items = [];
          let orders = [];
          let storeId = '';
          let storeName = "";
          for (let i in this.takeAwayOpening.orders) {
            if (this.takeAwayOpening.orders[i] && this.takeAwayOpening.orders[i].items && this.takeAwayOpening.orders[i].items.length) {
              if (this.takeAwayOpening.orders[i].items[0]) {
                items.push(this.takeAwayOpening.orders[i].items[0]);
                orders.push(this.takeAwayOpening.orders[i]);
                storeId = this.takeAwayOpening.orders[i].store.id;
                storeName = this.takeAwayOpening.orders[i].store.name;
              }
            }
          }
          this.generalProvider.getServerTime().then(time => {
            this.generalProvider.getServerIncremental().then(incremental => {
              this.settingsProvider.getOrderNumberAndIncrease().then(orderNum => {
                this.orderProvider.addOrderTa(items, "", this.takeAwayOpening.id, orderType, this.takeAwayOpening.takeAwayHour, this.isBooking, this.bookingId, this.bookingDate, this.takeAwayOpening.userName, "", incremental, time, storeId, storeName, orderNum)
                this.orderProvider.addOrderFamily(items, "", this.takeAwayOpening.id, orderType, this.takeAwayOpening.takeAwayHour, this.isBooking, this.bookingId, this.bookingDate, this.takeAwayOpening.userName, storeId,storeName);
              });
            });
          });
        })
        .then((res) => {
          this.cartProvider.emptyCart();
        })
        .then((res) => {
          (this.paymentProvider.addTA(this.user, this.takeAwayOpening));
        })
        .then(res => {
          if (paymentId) {
            this.paymentProvider.updateFirebaseIdPayment(this.takeAwayOpening.id, paymentId).then(response => {
              console.log(response);
            }).catch(error => {
              this.generalProvider.getServerIncremental().then(time =>{
                this.logProvider.addError({
                  error:error,
                  date: time,
                  userId:this.user.id,
                  page:"PayTACheckoutPage",
                  function:"completeTakeAway L192",
                  module:"mobileApp"
                }).then(a =>{
                  this.generalProvider.logErrors().then(res =>{
                    if(res){
                      return true;
                    }
                    else{
                      return false;
                    }
                  });
                  this.generalProvider.sendErrorViaEmail().then(res =>{
                    if(res){
                      return true;
                    }
                    else{
                      return false;
                    }
                  });
                });
              });
            });
          }
        })
        .then((res) => {
          this.removePromotionalCode();
          // this.presentPaymentConfirmation();
          this.user.didTakeAway = true;
          this.userProvider.update(this.user)
          // this.userProvider.update(this.user).then((x) => this.nav.setRoot(CloseTablePage, {store: this.store, tableOpening: this.tableOpening}));
          //this.nav.setRoot(CloseTablePage, {store: this.store, tableOpening: this.tableOpening});
          this.loadingProvider.dismiss();
          this.nav.push(HomePage, { viewType: ViewTypes.TAKE_AWAY });
          Swal({
            type: 'success',
            title: 'Tu pago ha sido confirmado.',
            showConfirmButton: false,
            timer: 900,
            allowOutsideClick: false
          });
        });
    }).catch(error => {
      this.generalProvider.getServerIncremental().then(time =>{
        this.logProvider.addError({
          error:error,
          date: time,
          userId:this.user.id,
          page:"PayTACheckoutPage",
          function:"completeTakeAway L240",
          module:"mobileApp"
        }).then(a =>{
          this.generalProvider.logErrors().then(res =>{
            if(res){
              return true;
            }
            else{
              return false;
            }
          });
          this.generalProvider.sendErrorViaEmail().then(res =>{
            if(res){
              return true;
            }
            else{
              return false;
            }
          });
        });
      });
      this.loadingProvider.dismiss();
    });
  }

  buy() {
    if (this.payMethod == undefined || this.payMethod.length == 0) {
      // show alert
      let alert = this.alertController.create({
        title: 'Atención',
        subTitle: 'Seleccione método de pago por favor',
        buttons: ['OK']
      });
      alert.present();
      return false;
    }

    // this.presentLoadingText();

    if (this.promotionalCode != undefined) {
      this.takeAwayOpening.discountAmmount = this.discountAmmount;

      this.takeAwayOpening.subTotal = this.totalToPay + this.discountAmmount;
      this.takeAwayOpening.totalToPay = this.takeAwayOpening.subTotal;
      this.takeAwayOpening.offerCupon = this.promotionalCode;

    }
    else {
      this.takeAwayOpening.discountAmmount = 0;
      this.takeAwayOpening.subTotal = this.totalToPay;
      this.takeAwayOpening.totalToPay = this.takeAwayOpening.subTotal;
    }

    this.takeAwayOpening.payMethod = this.payMethod;
    this.takeAwayOpening.storeLogoImage = this.store.logoImage;

    if (this.payMethod == 'EFECTIVO') {
      this.payWithCash();
    } else if (this.payMethod == 'TARJETA') {
      this.payWithCard();
    }
  }

  backToStart() {
    this.nav.push(HomePage, { viewType: ViewTypes.TAKE_AWAY });
  }

  // presentPaymentConfirmation() {
  //   let toast = this.toastCtrl.create({
  //     message: "Tu pago ha sido confirmado!",
  //     duration: 2000,
  //     closeButtonText: "X"
  //   });
  //   toast.present();
  // }

  // presentLoadingText() {
  //   let loading = this.loadingCtrl.create({
  //     content: 'Generando Pedido...'
  //   });

  //   loading.present();
  //   setTimeout(() => {
  //     loading.dismiss();
  //     Swal({
  //       type: 'success',
  //       title: 'Tu pedido ha sido creado!',
  //       showConfirmButton: false,
  //       timer: 1200
  //     });

  //   }, 2200);
  // }

  public handleRefusalToSetEmail(dismissMethod: string): void {
    // dismissMethod can be 'cancel', 'overlay', 'close', and 'timer'
    // ... do something
  }

  removePromotionalCode() {
    if (this.promotionalCode != undefined) {
      this.promotionalCode.active = false;
      this.userProvider.updateOfferCupons(this.user);
    }

  }

  setPromotionalCode() {
    let filterModal = this.modalCtrl.create(OfferPage, { fromCheckout: true });
    filterModal.onDidDismiss(data => {
      if (data != null) {
        if (this.promotionalCode == undefined) {
          this.promotionalCode = data;

          if (this.promotionalCode.discountNumber != 0) {
            this.discountAmmount = this.promotionalCode.discountNumber;
            this.totalToPay = this.totalToPay - this.promotionalCode.discountNumber;
          }
          if (this.promotionalCode.discountPercent != 0) {
            this.discountAmmount = ((this.totalToPay * this.promotionalCode.discountPercent) / 100);
            this.totalToPay = this.totalToPay - this.discountAmmount;
          }
          if (this.totalToPay < 0) {
            this.totalToPay = 0;
          }
        }
      }
    });
    filterModal.present();
  }
}
