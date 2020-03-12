import { TokenizeCardPage } from './../tokenizeCard/tokenizeCard';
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
import { OfferPage } from "../offer/offer";
import Swal from 'sweetalert2'
import { BookingProvider } from '../../providers/booking/booking';
import { TableOpening } from '../../models/tableOpening';
import * as Enums from '../../providers/enums';
import { GeneralProvider } from '../../providers/API/general/general';
import { SettingsProvider } from '../../providers/settings/settings';
import { PayPage } from '../pay/pay';
import { LogProvider } from '../../providers/log/log';
import swal from 'sweetalert2';
import { ErrorLog } from '../../models/ErrorLog';
import moment from 'moment';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';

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
  hideDetail: boolean = true;
  payMethod: 'TARJETA';
  tableOpening: TableOpening;
  orderType: string = Enums.orderType.TakeAway;
  promotionalCode: any;
  discountAmmount: number = 0;
  isBooking: boolean;
  bookingDate: string;
  hourTakeAway: string;
  bookingRef : any;
  guestComment : any;
  cards: any;

  orderHour: string;
  openTime: any;
  closesTime: any;
  minTime: any;  
  maxTime: any;
  minTimeStore: any;
  maxTimeStore: any;
  minTimeStore2: any;
  maxTimeStore2: any;
  midnight: any;
  errorText: string;

  constructor(public nav: NavController, public alertController: AlertController, public navParams: NavParams,
    public userProvider: UserProvider, public takeAwayProvider: TakeAwayOpeningProvider, public cartProvider: CartProvider,
    public modalCtrl: ModalController, public orderProvider: OrderProvider, public commonCodeProvider: CommonCodeProvider,
    public paymentProvider: PaymentProvider, public bookingProvider: BookingProvider,
    public generalProvider: GeneralProvider, public settingsProvider: SettingsProvider,
    private loadingProvider: LoadingProvider, public logProvider: LogProvider) {
    this.cart = navParams.get('cart');
    this.store = this.navParams.get('store');
    this.takeAwayOpening = this.navParams.get('takeAwayOpening');
    this.guestComment = this.navParams.get('guestComment');
    this.tableOpening = navParams.get('tableOpening');
    this.user = userProvider.getCurrentUser();
    this.calculateTotalToPay();
    this.isBooking = this.navParams.get('isBooking');
    this.bookingRef = this.navParams.get('bookingRef');
    if (this.takeAwayOpening.extras) {
      for (let extra of this.takeAwayOpening.extras) {
        this.totalToPay += Number(extra.price);
      }
    } else {
      this.takeAwayOpening.extras = [];
    }
    this.payMethod = 'TARJETA';

    this.paymentProvider.getCards().then(cards => {
      this.cards= cards;
      if (this.cards && this.cards.length == 0) {
        swal({
          showConfirmButton: true,
          title: 'Recuerde!',
          html: 'Para continuar con el pago debe agregar tarjetas.',
          type: 'warning'
        });
      }
    });

    if (this.isBooking) {
      this.bookingProvider.getBooking(this.bookingRef).then(booking => {
        this.orderHour= booking.bookingHour;
        this.bookingDate= moment(booking.bookingDate, "YYYY-MM-DD HH:mm").toString();
      });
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

  payWithCard() {
    const modal = this.modalCtrl.create(PayPage,
      {
        amount: this.takeAwayOpening.totalToPay,
        type: this.isBooking ? 3 : 0, // Booking 3 / Takeaway 0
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
    this.bookingProvider.addOrderToBooking(this.cart.stores, this.bookingRef);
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
                this.orderProvider.addOrderTa(items, "", this.takeAwayOpening.id, orderType, this.takeAwayOpening.takeAwayHour, this.isBooking, this.bookingRef, this.bookingDate, this.takeAwayOpening.userName, "", incremental, time, storeId, storeName, orderNum, this.takeAwayOpening.extras)
                this.orderProvider.addOrderFamily(items, "", this.takeAwayOpening.id, orderType, this.takeAwayOpening.takeAwayHour, this.isBooking, this.bookingRef, this.bookingDate, this.takeAwayOpening.userName, storeId, storeName, this.takeAwayOpening.extras);
              });
            });
          });
        })
        .then((res) => {
          this.cartProvider.emptyCart();
        })
        .then((res) => {
          (this.paymentProvider.addTA(this.user, this.takeAwayOpening, paymentId));
        })
        .then(res => {
          if (paymentId) {
            const firebaseId = this.isBooking ? this.bookingRef : this.takeAwayOpening.id
            this.paymentProvider.updateFirebaseIdPayment(firebaseId, paymentId).then(response => {
            }).catch(e => {
              const error: ErrorLog = {
                error: JSON.stringify(e),
                userId: this.user.email,
                page: "PayTACheckout",
                function: "completeTakeAway L184",
                module: "mobileApp"
              }
              this.logProvider.addError(error)
              this.logProvider.logErrors(error);
              this.logProvider.sendErrorViaEmail(error);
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
    }).catch(e => {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        userId: this.user.email,
        page: "PayTACheckout",
        function: "completeTakeAway L224",
        module: "mobileApp"
      }
      this.logProvider.addError(error)
      this.logProvider.logErrors(error)
      this.logProvider.sendErrorViaEmail(error);
      this.loadingProvider.dismiss();
    });
  }

  buy() {
    if (this.cards && this.cards.length == 0) {
      // show alert
      let alert = this.alertController.create({
        title: 'Atención',
        subTitle: 'No tiene tarjetas para pagar',
        buttons: ['OK']
      });
      alert.present();
      return false;
    }    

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

    this.generalProvider.getServerTime().then(time => {
      if (this.isBooking || (this.orderHour && !this.checkTime(time)) ) {         
        this.takeAwayOpening.takeAwayHour = this.orderHour;
  
        if (this.promotionalCode != undefined) {
          this.takeAwayOpening.discountAmmount = this.discountAmmount;
    
          this.takeAwayOpening.subTotal = this.totalToPay + this.discountAmmount;
          this.takeAwayOpening.totalToPay = this.takeAwayOpening.subTotal;
          this.takeAwayOpening.offerCupon = this.promotionalCode;
    
        } else {
          this.takeAwayOpening.discountAmmount = 0;
          this.takeAwayOpening.subTotal = this.totalToPay;
          this.takeAwayOpening.totalToPay = this.takeAwayOpening.subTotal;
        }
    
        this.takeAwayOpening.payMethod = this.payMethod;
        this.takeAwayOpening.storeLogoImage = this.store.logoImage;
    
        if (this.payMethod == 'TARJETA') {
          this.payWithCard();
        }
      } else {
        Swal({
          title: 'Horario no permitido',
          type: 'error',
          html: 'Horario inválido o menor al actual! El horario debe ser ' + this.store.takeAwayMargin + ' minutos después de la hora actual o ' + this.store.takeAwayBeforeClose + ' minutos antes del cierre del restaurante',
          showCloseButton: true,
          focusConfirm: false,
          confirmButtonText: 'OK',
          confirmButtonColor: '#f14c13',
        });
      }
    });

  }

  backToStart() {
    this.nav.push(HomePage, { viewType: ViewTypes.TAKE_AWAY });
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

  addCard() {
    const modal = this.modalCtrl.create(TokenizeCardPage, { type: 2 });
    modal.present();
    modal.onDidDismiss(() => {
      this.paymentProvider.getCards().then(cards => this.cards = cards);
    });
  }

  checkTime(time) {
    let today = moment(moment.now());
    let todayday = this.commonCodeProvider.getDayOfWeek(today.day())
    this.minTime = moment(time, "YYYY-MM-DD HH:mm");
    this.minTimeStore = moment(this.store.daysSchedule[todayday].firstOpen, 'HH:mm');
    if (this.isBooking){
      return true;
    }
    let retorno;
    if(this.store.daysSchedule[todayday].open24Hours){
      let now = moment(moment(), 'YYYY-MM-DD HH:mm');
      var rightNow = moment(time, 'YYYY-MM-DD HH:mm');
      if(this.store.takeAwayMargin){
        var orderHourMoment = moment(rightNow.format('YYYY-MM-DD') + ' ' + this.orderHour);
        if (orderHourMoment.isBefore(now)) {
          retorno = false;
        } else {
          this.minTime.add(this.store.takeAwayMargin, 'minute');
          if(this.store.takeAwayBeforeClose){
          this.maxTime.subtract(this.store.takeAwayBeforeClose, 'minute')
          }
          if(orderHourMoment.isBefore(this.minTime)){
            retorno = false
          }
          else{
            retorno = true;
          }
        }
      }
      else {
        if (orderHourMoment.isBefore(now)) {
          retorno = false;
        } else {
          this.minTime.add(this.settingsProvider.getDefaultTAMaring(), "minute");
          if(this.store.takeAwayBeforeClose){
            this.maxTime.subtract(this.store.takeAwayBeforeClose, 'minute');
          }
          if (orderHourMoment.isBefore(this.minTime)) {
            retorno = false;
          } else {
            retorno = true;
          }
        }
      }
    }
    else {
      if(this.store.daysSchedule[todayday]){
        if(this.store.takeAwayMargin){
          this.minTimeStore = moment(this.store.daysSchedule[todayday].firstOpen, 'HH:mm').add(this.store.takeAwayMargin, 'minute');
        }
        else{
          this.minTimeStore = moment(this.store.daysSchedule[todayday].firstOpen, 'HH:mm');
        }
        if(this.store.takeAwayBeforeClose){
          this.maxTimeStore = moment(this.store.daysSchedule[todayday].firstCloses, 'HH:mm').subtract(this.store.takeAwayBeforeClose, 'minute');
        }
        else{
          this.maxTimeStore = moment(this.store.daysSchedule[todayday].firstCloses, 'HH:mm');
        }
        retorno = this.checkIfTimeCorrect(this.store.daysSchedule[todayday].firstOpen, this.store.daysSchedule[todayday].firstCloses, time);
        this.errorText = "El horario para Take Away debe ser entre: " + this.minTimeStore.format("HH:mm") + " y " + this.maxTimeStore.format("HH:mm");
        if(this.store.daysSchedule[todayday].secondShift){
          if(this.store.takeAwayMargin){
            this.minTimeStore2 = moment(this.store.daysSchedule[todayday].secondOpen, 'HH:mm').add(this.store.takeAwayMargin, 'minute');
          }
          else{
            this.minTimeStore2 = moment(this.store.daysSchedule[todayday].secondOpen, 'HH:mm');
          }
          if(this.store.takeAwayBeforeClose){
            this.maxTimeStore2 = moment(this.store.daysSchedule[todayday].secondCloses, 'HH:mm').subtract(this.store.takeAwayBeforeClose, 'minute');
          }
          else{
            this.maxTimeStore2 = moment(this.store.daysSchedule[todayday].secondCloses, 'HH:mm');
          }
          this.errorText += " o entre " + this.minTimeStore2.format("HH:mm") + " y " + this.maxTimeStore2.format("HH:mm");
        }
        if(this.store.daysSchedule[todayday].secondShift){
          retorno = retorno || this.checkIfTimeCorrect(this.store.daysSchedule[todayday].secondOpen, this.store.daysSchedule[todayday].secondCloses,time);
        }
      }
    }
    return retorno;
  }

  checkIfTimeCorrect(open, closes, time) {
    let now = moment(moment(), 'YYYY-MM-DD HH:mm');
    let nowFormat = now.format('YYYY-MM-DD');
      let today = moment(moment.now());
      let todayday = this.commonCodeProvider.getDayOfWeek(today.day())
      var rightNow = moment(time, 'YYYY-MM-DD HH:mm');
      rightNow = moment(rightNow, "DD HH:mm");
      this.midnight = moment("24:00:00", "hh:mm:ss").format();
      this.midnight = moment(this.midnight).subtract(30, 'minute');
      this.openTime = moment(nowFormat + "" + open , 'YYYY-MM-DD HH:mm');
      this.closesTime = moment(nowFormat + "" + closes, 'YYYY-MM-DD HH:mm');
      if (this.closesTime < this.openTime) {
        this.closesTime = moment(this.store.daysSchedule[todayday].firstCloses, "HH:mm").add(1, 'day');
      }
      var closesTonight = moment(this.midnight).diff(this.closesTime, 'minutes', true);
      var orderHourMoment = moment(rightNow.format('YYYY-MM-DD') + ' ' + this.orderHour);
      if(orderHourMoment.isBefore(now)){
        return false;
      }
      var beforeClose = this.closesTime.diff(rightNow, 'minutes', true);
      var afterOpen = rightNow.diff(this.openTime, 'minutes', true);
      if (beforeClose <= 0) {
        return false;
      }
      if (afterOpen > 0) {
        this.minTime = rightNow;
      } else {
        this.minTime = this.openTime;
      }
      if (this.store.takeAwayMargin) {
        this.minTime.add(this.store.takeAwayMargin, 'minute');
      } else {
        this.minTime.add(this.settingsProvider.getDefaultTAMaring(), 'minute');
      }
      this.maxTime = this.closesTime.subtract(30, 'minute');
      var canIorderBeforeClose = this.maxTime.diff(this.minTime, 'minutes', true);
      //si cierra denoche pero ya paso la hora.... no permitir
      if (closesTonight > 0 && canIorderBeforeClose < 0) {
        return -1;
        //si no cierra esta noche setear 23:30
      } else if (closesTonight <= 0) {
        this.maxTime = this.midnight;
      }
      var result1 = this.maxTime.diff(orderHourMoment, 'minutes', true);
      var result2 = orderHourMoment.diff(this.minTime, 'minutes', true);
      return (result1 > 0 && result2 > -1);
  }
}
