import { PayPage } from './../pay/pay';
import { TokenizeCardPage } from './../tokenizeCard/tokenizeCard';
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
import { Action } from '../tokenizeCard/tokenizeCard';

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
  payMethod = '';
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
    public tableProvider: TableProvider) {
    this.cart = navParams.get('cart');
    this.store = this.navParams.get('store');
    this.takeAwayOpening = this.navParams.get('takeAwayOpening');
    this.bookingDate = this.navParams.get('orderDate');
    this.tableOpening = navParams.get('tableOpening');
    this.user = userProvider.getCurrentUser();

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
    this.nav.setRoot(ReviewStorePage, { store: store });
  }

  showDetail() {
    this.hideDetail = !this.hideDetail;
  }

  buy() {
    if (this.payMethod.length == 0 || this.payMethod == undefined) {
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

    if (this.payMethod == 'efectivo') {
      this.payWithCash();
    } else if (this.payMethod == 'card') {
      this.payWithCard();
    }

  }

  payWithCash() {
    this.paymentProvider.payTakeAwayOpening(this.takeAwayOpening, this.store.id, undefined, undefined, this.user.email, 1, false).then(paymentId => {
      this.completeTakeAway(paymentId);
    }).catch(error => {
      Swal('Ocurrió un error', 'No se pudo confirmar el Take Away por favor intentelo nuevamente.', 'error');
    });
  }

  payWithCard() {
    console.log(this.takeAwayOpening);

    const modal = this.modalCtrl.create(PayPage,
      {
        amount: this.takeAwayOpening.totalToPay,
        type: 0, //TakeAway
        store: this.store
      });
    modal.present();
    modal.onDidDismiss(data => {
      if (data !== undefined && data.Payment === true) {
        Swal({
          type: 'success',
          title: 'Tu pago ha sido confirmado.',
          showConfirmButton: false,
          timer: 900
        });
        this.completeTakeAway(data.PaymentId);
      } else {
        Swal("Ups!", "No se ha podido realizar el pago", "error");
      }
    });
  }
  completeTakeAway(paymentId?) {
    this.takeAwayProvider.registerTakeAwayOpening(this.store, this.takeAwayOpening)
      .then(resp => {
        let orderType = Enums.orderType.Reserva;
        if (!this.isBooking) {
          orderType = Enums.orderType.TakeAway;
        }
        this.orderProvider.add(this.cart.stores, "", this.takeAwayOpening.id, orderType, this.takeAwayOpening.takeAwayHour, this.isBooking, this.bookingId, this.bookingDate, this.takeAwayOpening.userName)
      })
      .then(res => {
        this.cartProvider.emptyCart();
      })
      .then(res => {
        (this.paymentProvider.addTA(this.user, this.takeAwayOpening));
      })
      .then(res => {
        if (paymentId) {
          this.paymentProvider.updateFirebaseIdPayment(this.takeAwayOpening.id, paymentId).then(response => {
            console.log(response);
          }).catch(error => {
            console.log(error);
          });
        }
      })
      .then(res => {
        this.removePromotionalCode();
        this.presentPaymentConfirmation();
        this.user.didTakeAway = true;
        this.userProvider.update(this.user)
        this.nav.setRoot(HomePage, { viewType: ViewTypes.TAKE_AWAY });
      });
  }

  backToStart() {
    this.nav.setRoot(HomePage, { viewType: ViewTypes.TAKE_AWAY });
  }

  presentPaymentConfirmation() {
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
