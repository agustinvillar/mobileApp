import { Card } from './../../models/card';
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
import { LogProvider } from '../../providers/log/log';
import { ErrorLog } from '../../models/ErrorLog';
import moment from 'moment';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { SwalProvider } from '../../providers/swal/swal';
import { Store, PAYMENT_PROVIDER } from '../../models/store';
import Swal from 'sweetalert2';
import { Subscription } from 'rxjs';
import { StoreProvider } from '../../providers/store/store';

@Component({
  selector: 'page-payTACheckout',
  templateUrl: 'payTACheckout.html'
})
export class PayTACheckoutPage {
  @ViewChild('selectPayMethod') select: Select;
  isEditing = false;
  address: any;
  store: Store;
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
  cards: Card[];
  showCards: boolean;
  subscription: Subscription;
  orderHour: string;
  openTime: any;
  closesTime: any;
  errorText: string;
  hourValues: string[];
  CONSTANT_MIDNIGHT: number = 23;
  selectedCard: Card;

  constructor(public nav: NavController, public navParams: NavParams, public userProvider: UserProvider,
    public takeAwayProvider: TakeAwayOpeningProvider, public cartProvider: CartProvider,
    public modalCtrl: ModalController, public orderProvider: OrderProvider, public commonCodeProvider: CommonCodeProvider,
    public paymentProvider: PaymentProvider, public bookingProvider: BookingProvider, private swalProvider: SwalProvider,
    public generalProvider: GeneralProvider, public settingsProvider: SettingsProvider,
    private loadingProvider: LoadingProvider, public logProvider: LogProvider, public platform: Platform, 
    public storeProvider:StoreProvider) {
    this.cart = navParams.get('cart');
    this.store = this.navParams.get('store');
    this.takeAwayOpening = this.navParams.get('takeAwayOpening');
    this.guestComment = this.navParams.get('guestComment');
    this.tableOpening = navParams.get('tableOpening');
    this.user = userProvider.getCurrentUser();
    this.calculateTotalToPay();
    this.isBooking = this.navParams.get('isBooking');
    this.bookingRef = this.navParams.get('bookingRef');
    this.showCards = this.store != null && this.store.paymentProvider == PAYMENT_PROVIDER.GEOPAY;
    if (!this.takeAwayOpening.extras) {
      this.takeAwayOpening.extras = [];
    }
    this.payMethod = Enums.PaymentType.TARJETA;

    this.paymentProvider.getCards(this.store).then(cards => {
      this.cards = cards;
      if (this.cards && this.cards.length == 0)
        this.swalProvider.showInfo('Para continuar con el pago debe agregar tarjetas', 'warning');
    })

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

    this.subscription = this.storeProvider.storesSubject.subscribe(res => {
      let restoExist = res.find(sto => {
        return sto.id == this.store.id;
      })
      if (restoExist) {
        this.store = restoExist;
        this.checkIfItsEditing(restoExist);
      }
    });
  }

  checkIfItsEditing(store) {
    if (store.isEditing || !store.inProduction || store.isBlocked) {
      this.swalProvider.showInfo('El restaurante está en mantenimiento', 'error');
      this.cartProvider.emptyCart();
      this.nav.push(HomePage);
    }
  }

  calculateTotalToPay() {
    let totalToPay = 0;
    for (let i = 0; i < this.takeAwayOpening.orders.length; i++) {
      totalToPay = totalToPay + this.takeAwayOpening.orders[i].items[0].subTotal;
    }
    this.totalToPay = totalToPay

    if (this.takeAwayOpening.extras) {
      for (let extra of this.takeAwayOpening.extras) {
        this.totalToPay += Number(extra.price);
      }
    }

    if (this.promotionalCode) {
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

  feedback(store) {
    this.nav.push(ReviewStorePage, { store: store });
  }

  showDetail() {
    this.hideDetail = !this.hideDetail;
  }

  payWithCard() {
    const paymentPage = this.paymentProvider.getPaymentPage(this.store);
    const modal = this.modalCtrl.create(paymentPage,
      {
        amount: this.takeAwayOpening.totalToPay,
        type: this.isBooking ? 3 : 0, // Booking 3 / Takeaway 0
        store: this.store,
        card: this.selectedCard
      });
    modal.present();
    modal.onDidDismiss(data => {
      if (data !== undefined && data.Payment === true) {
        this.completeTakeAway(data.PaymentId);
      } else {
        this.loadingProvider.dismiss();
        this.swalProvider.showInfo('Ups! No se ha podido realizar el pago', 'error');
      }
    });
  }

  ionViewDidLoad() {
    let selectTable = document.getElementById('selectPayMethod') as HTMLSelectElement;
    if (selectTable) {
      selectTable.addEventListener('click', (ev) => {
        this.platform.registerBackButtonAction(() => {
          this.select.close();
        });
      });
    }
  }
  ionViewWillLeave() {
    this.subscription.unsubscribe();
  }

  blurEvent(ev) {
    if (ev) {
      this.platform.registerBackButtonAction(() => {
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
                this.orderProvider.addOrderTa(items, "", this.takeAwayOpening.id, orderType, this.takeAwayOpening.takeAwayHour, this.isBooking, this.bookingRef, this.bookingDate, this.takeAwayOpening.userName, "", incremental, time, storeId, storeName, orderNum)
                this.orderProvider.addOrderFamily(items, "", this.takeAwayOpening.id, orderType, this.takeAwayOpening.takeAwayHour, this.isBooking, this.bookingRef, this.bookingDate, this.takeAwayOpening.userName, storeId, storeName);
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
            this.paymentProvider.setEntityToPayment(firebaseId, paymentId).then(response => {
              this.paymentProvider.updateFirebaseIdTakeAwayPayment(firebaseId, paymentId);
            }).catch(e => {
              const error: ErrorLog = {
                error: JSON.stringify(e),
                userId: this.user.email,
                page: "PayTACheckout",
                function: "completeTakeAway L184",
                module: "mobileApp"
              }
              this.loadingProvider.dismiss();
              this.logProvider.addError(error)
              this.logProvider.logErrors(error);
              this.logProvider.sendErrorViaEmail(error);
            });
          }
        })
        .then((res) => {
          this.markCodeAsUsed();
          // this.presentPaymentConfirmation();
          this.user.didTakeAway = true;
          this.userProvider.update(this.user)
          // this.userProvider.update(this.user).then((x) => this.nav.setRoot(CloseTablePage, {store: this.store, tableOpening: this.tableOpening}));
          //this.nav.setRoot(CloseTablePage, {store: this.store, tableOpening: this.tableOpening});
          this.loadingProvider.dismiss();
          this.backToStart();
          this.swalProvider.showInfo('Tu pago ha sido confirmado', 'success', 2000, false);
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
    this.loadingProvider.present();
    if (this.cards && this.cards.length == 0) {
      this.loadingProvider.dismiss();
      return this.swalProvider.showInfo('No tiene tarjetas para pagar', 'error');
    }
    if (this.payMethod == undefined || this.payMethod.length == 0) {
      this.loadingProvider.dismiss();
      return this.swalProvider.showInfo('Seleccione método de pago por favor', 'error');
    }
    this.checkTime().then(res => {
      let checkTime = res;
      if (this.isBooking || (this.orderHour && checkTime)) {
        this.takeAwayOpening.takeAwayHour = this.orderHour;
        this.takeAwayOpening.userName = this.user.name;

        if (this.promotionalCode != undefined) {
          this.takeAwayOpening.discountAmmount = this.discountAmmount;

          this.takeAwayOpening.subTotal = this.totalToPay + this.discountAmmount;
          this.takeAwayOpening.totalToPay = this.totalToPay;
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

  getPromoCodes() {
    let filterModal = this.modalCtrl.create(OfferPage, { fromCheckout: true });
    filterModal.onDidDismiss(data => {
      this.setPromoCode(data);
    });
    filterModal.present();
  }

  setPromoCode(coupon) {
    if (coupon) {
      this.promotionalCode = coupon;
      this.calculateTotalToPay();
    }
  }

  unsetPromoCode() {
    this.promotionalCode = null;
    this.discountAmmount = 0;
    this.calculateTotalToPay();
  }

  markCodeAsUsed() {
    if (this.promotionalCode != undefined) {
      this.promotionalCode.active = false;
      this.user.offerCupons.filter(e => e.code !== this.promotionalCode.code);
      this.userProvider.updateOfferCupons(this.user);
    }
  }

  addCard() {
    const addCardPage = this.paymentProvider.getAddCardPage(this.store);
    const modal = this.modalCtrl.create(addCardPage, { store: this.store });
    modal.present();
    modal.onDidDismiss(data => { if (data && data.cards) this.cards = data.cards });
  }

  checkTime() {
    return new Promise<any>((resolve, reject) => {
      this.generalProvider.getServerTime().then(time => {
        if (this.isBooking) {
          resolve(true);
        }
        this.errorText = "";
        let res = this.commonCodeProvider.checkTaTime(time, this.store, this.orderHour)
        if (!res.result) {
          this.loadingProvider.dismiss();
          this.errorText = res.message;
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
    let closes = this.CONSTANT_MIDNIGHT;
    if (date.secondShift && date.secondCloses) {
      closes = Number(date.secondCloses.split(":")[0]);
    } else if (!date.open24Hours) {
      closes = Number(date.firstCloses.split(":")[0]);
    }
    if (closes < getHourNum) {
      closes = this.CONSTANT_MIDNIGHT;
    }
    for (let i = getHourNum; i <= closes; i++) {
      this.hourValues.push("0" + i);
    }
  }

  joinOptions(options) {
    return options.map(option => option.name).join(", ");
  }

  deleteCard(cardId, firtsDigits, lastDigits) {
    const cardNumber = firtsDigits + '********' + lastDigits;

    this.swalProvider.showConfirm(
      'eliminar tarjeta',
      'btnDeleteCardOk',
      'volver',
      'btnDeleteCardCancel',
      '¿Seguro de eliminar la tarjeta ' + cardNumber + '?',
      '',
      'warning'
    );

    let btn = document.getElementById("btnDeleteCardOk");
    btn.addEventListener("click", () => {
      Swal.close();
      this.loadingProvider.present('Borrando...');
      this.paymentProvider.deleteCard(cardId, this.store).then(cards => {
        this.cards = cards;
        this.loadingProvider.dismiss();
      }).catch(e => {
        this.swalProvider.showInfo(
          'Ocurrió un error al borrar la tarjeta por favor, inténtelo nuevamente.',
          'error'
        );
        this.loadingProvider.dismiss();
        const error: ErrorLog = {
          error: JSON.stringify(e),
          userId: this.user.email,
          page: "CardsPage",
          function: "deleteCard L94",
          module: "mobileApp"
        }
        this.logProvider.addError(error)
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
      });
    });
    let btn2 = document.getElementById("btnDeleteCardCancel");
    btn2.addEventListener("click", () => {
      Swal.close();
    });
  }

}
