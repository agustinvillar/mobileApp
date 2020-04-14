import { TokenizeCardPage } from './../tokenizeCard/tokenizeCard';
import { LoadingProvider } from './../../providers/loading/loading';
import { Component, ViewChild } from '@angular/core';
import { NavController, NavParams, ModalController, Platform, Select } from 'ionic-angular';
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
import { BookingProvider } from '../../providers/booking/booking';
import { TableOpening } from '../../models/tableOpening';
import * as Enums from '../../providers/enums';
import { GeneralProvider } from '../../providers/API/general/general';
import { SettingsProvider } from '../../providers/settings/settings';
import { PayPage } from '../pay/pay';
import { LogProvider } from '../../providers/log/log';
import { ErrorLog } from '../../models/ErrorLog';
import moment from 'moment';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { SwalProvider } from '../../providers/swal/swal';

@Component({
  selector: 'page-payTACheckout',
  templateUrl: 'payTACheckout.html'
})
export class PayTACheckoutPage {
  @ViewChild('selectPayMethod') select: Select;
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
  payMethod: Enums.PaymentType = Enums.PaymentType.TARJETA;
  tableOpening: TableOpening;
  orderType: string = Enums.orderType.TakeAway;
  promotionalCode: any;
  discountAmmount: number = 0;
  isBooking: boolean;
  bookingDate: string;
  hourTakeAway: string;
  bookingRef: any;
  guestComment: any;
  cards: any;

  orderHour: string;
  openTime: any;
  closesTime: any;
  errorText: string;
  hourValues: string[];
  CONSTANT_MIDNIGHT: number = 23;

  constructor(public nav: NavController, public navParams: NavParams, public userProvider: UserProvider,
    public takeAwayProvider: TakeAwayOpeningProvider, public cartProvider: CartProvider,
    public modalCtrl: ModalController, public orderProvider: OrderProvider, public commonCodeProvider: CommonCodeProvider,
    public paymentProvider: PaymentProvider, public bookingProvider: BookingProvider, private swalProvider: SwalProvider,
    public generalProvider: GeneralProvider, public settingsProvider: SettingsProvider,
    private loadingProvider: LoadingProvider, public logProvider: LogProvider, public platform: Platform) {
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
    this.payMethod = Enums.PaymentType.TARJETA;

    this.paymentProvider.getCards().then(cards => {
      this.cards = cards;
      if (this.cards && this.cards.length == 0) {
        this.swalProvider.showInfo('Para continuar con el pago debe agregar tarjetas', 'warning');
      }
    });
    if (this.isBooking) {
      this.bookingProvider.getBooking(this.bookingRef).then(booking => {
        this.orderHour = booking.bookingHour;
        this.bookingDate = moment(booking.bookingDate, "YYYY-MM-DD HH:mm").toString();
        this.generateHourValues(this.orderHour);
      });
    } else {
      this.orderHour = this.store.takeAwayMargin ? moment().add(this.store.takeAwayMargin, 'minutes').format('HH:mm') : moment().add(30, 'minutes').format('HH:mm');
      this.generateHourValues(this.orderHour);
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
        this.swalProvider.showInfo('Ups! No se ha podido realizar el pago', 'error');
      }
    });
  }

  ionViewDidLoad(){
    let selectTable = document.getElementById('selectPayMethod') as HTMLSelectElement;
    if(selectTable){
      selectTable.addEventListener('click', (ev)=>{
        this.platform.registerBackButtonAction(() =>{
          this.select.close();
        });
      });
    }
  }

  blurEvent(ev){
    if(ev){
      this.platform.registerBackButtonAction(() =>{
        this.nav.pop();
      })
    }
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
          this.backToStart();
          this.swalProvider.showInfo('Tu pago ha sido confirmado', 'success', 900);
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
      return this.swalProvider.showInfo('No tiene tarjetas para pagar', 'error');
    }
    if (this.payMethod == undefined || this.payMethod.length == 0) {
      return this.swalProvider.showInfo('Seleccione método de pago por favor', 'error');
    }
    this.checkTime().then(res => {
      let checkTime = res;
      if (this.isBooking || (this.orderHour && checkTime)) {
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

        if (this.payMethod == Enums.PaymentType.TARJETA) {
          this.payWithCard();
        }
      } else {
        this.swalProvider.showInfo(this.errorText, 'error');
      }
    });
  }

  backToStart() {
    this.nav.setRoot(HomePage, { viewType: ViewTypes.TAKE_AWAY });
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

<<<<<<< HEAD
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
          //this.maxTime.subtract(this.store.takeAwayBeforeClose, 'minute')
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
            //this.maxTime.subtract(this.store.takeAwayBeforeClose, 'minute');
          }
          if (orderHourMoment.isBefore(this.minTime)) {
            retorno = false;
          } else {
            retorno = true;
          }
=======
  checkTime() {
    return new Promise<any>((resolve, reject) => {
      this.generalProvider.getServerTime().then(time => {
        if (this.isBooking) {
          resolve(true);
        }
        this.errorText = "";
        let res = this.commonCodeProvider.checkTaTime(time, this.store, this.orderHour)
        if (!res.result) {
          this.errorText = res.message;
>>>>>>> devMaster
        }
        resolve(res.result);
      });
    });
  }

  generateHourValues(startTime) {
    let getHourNum = Number(startTime.split(":")[0]);
    this.hourValues = [];
    let i = moment().day();
    let date = this.store.daysSchedule[i];
    let closes; 
    if(date.secondShift && date.secondCloses){
      closes = Number(date.secondCloses.split(":")[0]);
    }else if(!date.open24Hours){
      closes = Number(date.firstCloses.split(":")[0]);
    }
    if(closes < getHourNum){
      closes = this.CONSTANT_MIDNIGHT;
    }
    for (let i = getHourNum; i <= closes; i++) {
      this.hourValues.push("0" + i);
    }
  }

}
