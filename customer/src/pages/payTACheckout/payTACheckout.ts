import { API_URL } from './../../providers/constants';
import { PaymentType, PaymentOrderType } from './../../providers/enums';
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
import { SendCodePhonePage } from '../verify-number-phone/verify-number-phone';
import { Store, PAYMENT_PROVIDER } from '../../models/store';
import Swal from 'sweetalert2';
import { Subscription } from 'rxjs';
import { StoreProvider } from '../../providers/store/store';
import { SRIntegrationProvider } from '../../providers/SRIntegration/SRIntegration';
import { Market } from '../../models/market';
import { ERROR_BOOKING_WAS_CANCELED, ERROR_MUST_INDICATE_TIME, ERROR_INVALID_NUMBER } from '../../providers/errors';
import { Discount } from '../../providers/API/model/PaymentForEmail';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { ApprateProvider } from '../../providers/apprate/apprate';
import { SWAL_INPUT_TABLE_NUMBER } from '../../providers/messages';

@Component({
  selector: 'page-payTACheckout',
  templateUrl: 'payTACheckout.html'
})
export class PayTACheckoutPage {
  get paymentProviderEnum() { return PAYMENT_PROVIDER; }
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
  bookingSubscription: Subscription;
  orderHour: string = "";
  openTime: any;
  closesTime: any;
  errorText: string;
  hourValues: string[];
  CONSTANT_MIDNIGHT: number = 23;
  selectedCard: Card;
  entityId: string;
  fingerPrintSessionId: string;
  immediateTA?: boolean;
  marketPlace: Market;
  surcharge: number;
  surchargeEnabled: boolean;
  discounts: Discount[];
  loadingDiscounts: boolean;
  tableNumber?: number;

  constructor(
    public nav: NavController, public navParams: NavParams, public userProvider: UserProvider,
    public takeAwayProvider: TakeAwayOpeningProvider, public cartProvider: CartProvider,
    public modalCtrl: ModalController, public orderProvider: OrderProvider, public commonCodeProvider: CommonCodeProvider,
    public paymentProvider: PaymentProvider, public bookingProvider: BookingProvider, private swalProvider: SwalProvider,
    public generalProvider: GeneralProvider, public settingsProvider: SettingsProvider,
    private loadingProvider: LoadingProvider, public logProvider: LogProvider, public platform: Platform,
    public storeProvider: StoreProvider, public srIntegrationProvider: SRIntegrationProvider,
    private analyticsProvider: AnalyticsProvider, private appRateProvider: ApprateProvider
  ) {
    this.surcharge = this.settingsProvider.getSurcharge();
    this.surchargeEnabled = this.settingsProvider.getSurchargeEnabled();
    this.cart = navParams.get('cart');
    this.store = this.navParams.get('store');
    this.takeAwayOpening = this.navParams.get('takeAwayOpening');
    this.immediateTA = this.navParams.get('immediateTA');
    this.guestComment = this.navParams.get('guestComment');
    this.tableOpening = navParams.get('tableOpening');
    this.marketPlace = this.navParams.get('market');
    this.user = userProvider.getCurrentUser();
    this.takeAwayProvider.calculateTotalToPay(this.takeAwayOpening, this.promotionalCode);
    this.isBooking = this.navParams.get('isBooking');
    this.bookingRef = this.navParams.get('bookingRef');
    if (!this.takeAwayOpening.extras) {
      this.takeAwayOpening.extras = [];
    }
    this.payMethod = Enums.PaymentType.TARJETA;
    this.entityId = this.takeAwayProvider.generateId();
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
        this.calculateTotToPay();
        this.bookingSubscription = this.bookingProvider.bookingsSubject.subscribe(res => {
          let books: any = res;
          let found = books.find(b => {
            return this.bookingRef == b.id;
          })
          if (found && found.bookingState == Enums.bookingStatus.Cancelada) {
            this.swalProvider.showInfo(ERROR_BOOKING_WAS_CANCELED, 'error');
            this.nav.popToRoot();
          }
        });
      });
    } else {
      if (this.immediateTA) {
        this.orderHour = moment().add(1, 'minutes').format('HH:mm');
      } else {
        this.orderHour = "";
        this.orderHour = Number(this.store.takeAwayMargin) ? moment().add(Number(this.store.takeAwayMargin), 'minutes').format('HH:mm') : moment().add(30, 'minutes').format('HH:mm');
        this.orderHour = moment(this.orderHour, 'HH:mm').add(1, 'minutes').format('HH:mm');
        this.generateHourValues(this.orderHour);
      }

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

  ngOnInit() {
    this.generateFingerPrint();
  }

  generateFingerPrint() {
    this.fingerPrintSessionId = Date.now() + '';
    const fp = document.getElementById('fingerprint') as HTMLIFrameElement;
    fp.src = API_URL + `Payments/FingerPrint?merchantId=${this.store.merchantId}&sessionId=${this.fingerPrintSessionId}`
  }

  checkIfItsEditing(store) {
    if (store.isEditing || !store.inProduction || store.isBlocked) {
      this.swalProvider.showIsEditingError();
      this.cartProvider.emptyCart();
      this.nav.push(HomePage, { market: this.marketPlace });
    }
  }

  feedback(store) {
    this.nav.push(ReviewStorePage, { store: store });
  }

  showDetail() {
    this.hideDetail = !this.hideDetail;
  }

  payWithCard() {
    this.loadingProvider.dismiss();

    const total = this.store && this.store.paymentProvider == PAYMENT_PROVIDER.GEOPAY ?
      this.takeAwayOpening.totalToPay
      : this.takeAwayOpening.totalToPay + this.surcharge;

    const modal = this.paymentProvider.getPaymentModal({
      amount: total,
      type: this.isBooking ? PaymentOrderType.BOOKING : PaymentOrderType.TAKE_AWAY,
      entityId: this.entityId,
      store: this.store,
      card: this.selectedCard,
      fingerPrint: this.fingerPrintSessionId
    }, paymentId => {
      this.completeTakeAway(paymentId);
    }, () => {
      this.loadingProvider.present();
      this.calculateTotToPay();
      this.commonCodeProvider.buttonClickedFalse();
      this.loadingProvider.dismiss();
      this.swalProvider.showInfo('Ups! No se ha podido realizar el pago', 'error');
    });
    modal.present();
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
    if (this.subscription) this.subscription.unsubscribe();
    if (this.bookingSubscription) this.bookingSubscription.unsubscribe();
  }

  blurEvent(ev) {
    if (ev) {
      this.platform.registerBackButtonAction(() => {
        if (this.nav.canGoBack()) {
          this.nav.pop();
        }
      })
    }
  }

  completeTakeAway(paymentId) {
    this.loadingProvider.present('Espere...');
    if (this.isBooking) {
      this.bookingProvider.addOrderToBooking(this.cart, this.bookingRef);
    }
    this.generalProvider.getServerTime().then(time => {
      // TODO: que despues de insertar se agregue la orden. Ahi ya quedaría pronto el TA.
      this.takeAwayProvider.registerTakeAwayOpening(this.store, this.takeAwayOpening, time)
        .then((resp) => {
          this.takeAwayOpening.id = resp.id;
          let orderType = Enums.orderType.Reserva;
          if (!this.isBooking) {
            orderType = Enums.orderType.TakeAway;
          }
          let logoImage = this.takeAwayOpening.orders[0].store.logoImage;
          let storeId = this.takeAwayOpening.orders[0].store.id;
          let storeName = this.takeAwayOpening.orders[0].store.name;
          this.generalProvider.getServerTime().then(time => {
            this.generalProvider.getServerIncremental().then(incremental => {
              this.settingsProvider.getOrderNumberAndIncrease().then(orderNum => {
                this.orderProvider.addOrderTa(this.entityId, this.takeAwayOpening.orders[0].items, "", this.takeAwayOpening.id, orderType, this.takeAwayOpening.takeAwayHour, this.isBooking, this.bookingRef, this.bookingDate, this.takeAwayOpening.userName, this.guestComment, incremental, time, storeId, storeName, logoImage, orderNum, this.takeAwayOpening.extras, this.takeAwayOpening.userPhone, this.tableNumber);
                this.orderProvider.addOrderFamily(this.takeAwayOpening.orders[0].items, "", this.takeAwayOpening.id, orderType, this.takeAwayOpening.takeAwayHour, this.bookingRef, this.bookingDate, this.takeAwayOpening.userName, storeId, storeName);
              });
            });
          });
        })
        .then(() => { this.cartProvider.emptyCart(); })
        .then(() => {
          this.paymentProvider.addTA(this.user, this.takeAwayOpening, paymentId);
          if (!this.isBooking && this.srIntegrationProvider.isSRStore(this.store)) {
            this.srIntegrationProvider.sendTakeAwayToSoftRestaurant(this.store, this.takeAwayOpening, paymentId);
          }
        })
        .then(() => {
          this.markCodeAsUsed();
          this.user.didTakeAway = true;
          this.userProvider.update(this.user)
          this.commonCodeProvider.buttonClickedFalse();
          this.loadingProvider.dismiss();
          this.backToStart();
          this.swalProvider.showInfo('Tu pedido ha sido generado, a espera de confirmación del local', 'success', 2000, false);
        });
    }).catch(e => {
      this.commonCodeProvider.buttonClickedFalse();
      this.calculateTotToPay();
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

  finishTA() {
    if (this.user.phoneVerified) {
      if (this.store.marketAskTableNumber && !this.tableNumber) {
        this.swalProvider.showInput(
          SWAL_INPUT_TABLE_NUMBER,
          'number',
          'Mesa',
          'warning'
        ).then(async input => {
          if (input.value) {
            try{
              if(this.commonCodeProvider.validateNum(input.value)){
                this.tableNumber = input.value;
                this.buy();
              }else{
                this.swalProvider.showInfo(ERROR_INVALID_NUMBER, 'error');
              }
            }catch(err){
              this.swalProvider.showInfo(ERROR_INVALID_NUMBER, 'error');
            }
          } else {
            Swal.showValidationMessage(ERROR_INVALID_NUMBER);
          }
        });
      } else {
        this.buy();
      }
    } else {
      let modal = this.modalCtrl.create(SendCodePhonePage);
      modal.present();
      modal.onDidDismiss(response => {
        if (response && response.verified === true) {
          this.user.phoneVerified = true;
          this.buy();
        }
      });
    }
  }

  buy() {
    this.commonCodeProvider.clickButtonCall(() => {
      this.loadingProvider.present();
      if (this.cards && this.cards.length == 0) {
        this.loadingProvider.dismiss();
        this.commonCodeProvider.buttonClickedFalse();
        return this.swalProvider.showInfo('No tiene tarjetas para pagar', 'error');
      }
      if (this.payMethod == undefined || this.payMethod.length == 0) {
        this.loadingProvider.dismiss();
        this.commonCodeProvider.buttonClickedFalse();
        return this.swalProvider.showInfo('Seleccione método de pago por favor', 'error');
      }
      if (this.payMethod == PaymentType.TARJETA && this.store.paymentProvider == PAYMENT_PROVIDER.GEOPAY && !this.selectedCard) {
        this.loadingProvider.dismiss();
        this.commonCodeProvider.buttonClickedFalse();
        return this.swalProvider.showInfo('Seleccione una tarjeta por favor', 'error');
      }
      this.checkTime().then(res => {
        let checkTime = res;
        if (this.isBooking) {
          this.analyticsProvider.logButtonClicked('mn_confirmPreOrderBooking', 'PAY_TA_CHECKOUT');
        }
        else {
          this.analyticsProvider.logButtonClicked('mn_confirmPaymentTA', 'PAY_TA_CHECKOUT');
        }
        if (this.isBooking || this.immediateTA || (this.orderHour && this.orderHour != "" && checkTime)) {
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
          this.calculateTotToPay();
          if (this.payMethod == Enums.PaymentType.TARJETA) {
            this.payWithCard();
          }
        } else {
          if (!this.orderHour || this.orderHour == "")
            this.errorText = ERROR_MUST_INDICATE_TIME;
          this.commonCodeProvider.buttonClickedFalse();
          this.swalProvider.showInfo(this.errorText, 'error');
        }
      });
    })
  }

  backToStart() {
    this.nav.setRoot(HomePage, { viewType: ViewTypes.TAKE_AWAY, market: this.marketPlace }).then(() => {
      if (!this.user.didPromptRate) {
        this.appRateProvider.promptRate();
      }
    });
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
      this.calculateTotToPay();
    }
  }

  unsetPromoCode() {
    this.promotionalCode = null;
    this.discountAmmount = 0;
    this.calculateTotToPay();
  }

  markCodeAsUsed() {
    if (this.promotionalCode != undefined) {
      this.promotionalCode.active = false;
      this.user.offerCupons.filter(e => e.code !== this.promotionalCode.code);
      this.userProvider.updateOfferCupons(this.user);
    }
  }

  addCard() {
    const modal = this.paymentProvider.getAddCardModal(this.store);
    modal.onDidDismiss(data => {
      if (data && data.cards) {
        this.cards = data.cards;
        this.selectedCard = undefined;
      }
      this.commonCodeProvider.buttonClickedFalse();
    });
    modal.present();
  }

  calculateTotToPay() {
    this.takeAwayProvider.calculateTotalToPay(this.takeAwayOpening, this.promotionalCode);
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
    return options.map(option => {
      return option.qty > 1 ? option.name + " x " + option.qty : option.name
    }).join(", ");
  }

  deleteCard() {
    const cardNumber = this.selectedCard.FirstSixDigits + '********' + this.selectedCard.LastFourDigits;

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
      Swal.clickCancel();
      this.loadingProvider.present('Borrando...');
      this.paymentProvider.deleteCard(this.selectedCard, this.store).then(cards => {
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
      Swal.clickCancel();
    });
  }
  selectCreditCard() {
    this.discounts = [];
    this.loadingDiscounts = true;
    this.paymentProvider.getDiscounts(this.takeAwayOpening.totalToPay, this.selectedCard.FirstSixDigits, this.store.id).then(discounts => {
      this.discounts = discounts;
      this.loadingDiscounts = false;
    }).catch(() => {
      this.loadingDiscounts = false;
    });
  }
  totalDiscounts(): number {
    let totalDiscounts = 0.0
    if (this.discounts) {
      for (const discount of this.discounts) {
        totalDiscounts += discount.Amount;
      }
    }
    return totalDiscounts;
  }
}
