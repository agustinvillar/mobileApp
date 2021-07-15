import { DiscountType } from './../../providers/API/model/PaymentForEmail';
import { API_URL } from './../../providers/constants';
import { PaymentType, PaymentOrderType } from './../../providers/enums';
import { Card } from './../../models/card';
import { LoadingProvider } from './../../providers/loading/loading';
import { Component, ViewChild } from '@angular/core';
import {
  NavController,
  NavParams,
  ModalController,
  Platform,
  Select,
} from 'ionic-angular';
import { HomePage } from '../home/home';
import { User } from '../../models/user';
import { Cart } from '../../models/cart';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { ViewTypes, UserProvider } from '../../providers/user/user';
import { OrderProvider } from '../../providers/order/order';
import { TakeAwayOpeningProvider } from '../../providers/takeAway/takeAway';
import { PaymentProvider } from '../../providers/payment/payment';
import { CartProvider } from '../../providers/cart/cart';
import { ReviewStorePage } from '../reviewStore/reviewStore';
import { OfferPage } from '../offer/offer';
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
import { Subscription } from 'rxjs';
import { StoreProvider } from '../../providers/store/store';
import { SRIntegrationProvider } from '../../providers/SRIntegration/SRIntegration';
import { Market } from '../../models/market';
import * as msg from '../../providers/messages';
import { Discount } from '../../providers/API/model/PaymentForEmail';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { ApprateProvider } from '../../providers/apprate/apprate';
import { OfferCupon } from '../../models/offerCupon';
import { OfferCuponProvider } from '../../providers/offerCupon/offerCupon';
import * as error from '../../providers/errors';
import { HomeSelectorPage } from '../homeSelector/homeSelector';
import { DeliSoftProvider } from '../../providers/deliSoft/delisoft';
import { PaymentResultModalPage } from '../paymentResultModal/paymentResultModal';

@Component({
  selector: 'page-payTACheckout',
  templateUrl: 'payTACheckout.html',
})
export class PayTACheckoutPage {
  get paymentProviderEnum() {
    return PAYMENT_PROVIDER;
  }
  @ViewChild('selectPayMethod') select: Select;
  isEditing = false;
  address: any;
  store: Store;
  table: any;
  user: User;
  cart: Cart;
  takeAway: boolean;
  takeAwayOpening: TakeAwayOpening;
  totalToPay: number = 0;
  hideDetail: boolean = true;
  payMethod: Enums.PaymentType = Enums.PaymentType.TARJETA;
  payMethods = Enums.PaymentType;
  tableOpening: TableOpening;
  orderType: string = Enums.orderType.TakeAway;
  isBooking: boolean;
  bookingDate: string;
  hourTakeAway: string;
  bookingRef: any;
  guestComment: any;
  cards: Card[];
  showCards: boolean;
  subscription: Subscription;
  bookingSubscription: Subscription;
  orderHour: string = '';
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
  tableNumber?: string;
  alreadyAskedForNumber?: boolean;

  constructor(
    public nav: NavController,
    public navParams: NavParams,
    public userProvider: UserProvider,
    public takeAwayProvider: TakeAwayOpeningProvider,
    public cartProvider: CartProvider,
    public modalCtrl: ModalController,
    public orderProvider: OrderProvider,
    public commonCodeProvider: CommonCodeProvider,
    public paymentProvider: PaymentProvider,
    public bookingProvider: BookingProvider,
    private swalProvider: SwalProvider,
    public generalProvider: GeneralProvider,
    public settingsProvider: SettingsProvider,
    private loadingProvider: LoadingProvider,
    public logProvider: LogProvider,
    public platform: Platform,
    public storeProvider: StoreProvider,
    public srIntegrationProvider: SRIntegrationProvider,
    private analyticsProvider: AnalyticsProvider,
    private appRateProvider: ApprateProvider,
    public offerCuponProvider: OfferCuponProvider,
    public deliSoftProvider: DeliSoftProvider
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
    this.calculateTotalToPay();
    this.isBooking = this.navParams.get('isBooking');
    this.bookingRef = this.navParams.get('bookingRef');
    if (!this.takeAwayOpening.extras) {
      this.takeAwayOpening.extras = [];
    }
    this.payMethod = Enums.PaymentType.TARJETA;
    this.entityId = this.takeAwayProvider.generateId();
    this.paymentProvider
      .getCards(this.store)
      .then((cards) => {
        this.cards = cards;
        if (this.cards && this.cards.length == 0)
          this.swalProvider.showInfo(
            'Para continuar con el pago debe agregar tarjetas',
            'warning'
          );
      })
      .catch((err) => {
        this.analyticsProvider.logButtonClicked(
          'err_getCardsTACheckout',
          'PAY_TA_CHECKOUT'
        );
        this.cards = [];
      });
    if (this.isBooking) {
      this.bookingProvider.getBooking(this.bookingRef).then((booking) => {
        this.orderHour = booking.bookingHour;
        this.bookingDate = moment(
          booking.bookingDate,
          'YYYY-MM-DD HH:mm'
        ).toString();
        this.generateHourValues(this.orderHour);
        this.calculateTotalToPay();
        this.bookingSubscription =
          this.bookingProvider.bookingsSubject.subscribe((res) => {
            let books: any = res;
            let found = books.find((b) => {
              return this.bookingRef == b.id;
            });
            if (found && found.bookingState == Enums.bookingStatus.Cancelada) {
              this.swalProvider.showInfo(
                error.ERROR_BOOKING_WAS_CANCELED,
                'error'
              );
              this.nav.popToRoot();
            }
          });
      });
    } else {
      if (this.immediateTA) {
        this.orderHour = moment().add(1, 'minutes').format('HH:mm');
      } else {
        this.orderHour = '';
        this.orderHour = Number(this.store.takeAwayMargin)
          ? moment()
              .add(Number(this.store.takeAwayMargin), 'minutes')
              .format('HH:mm')
          : moment().add(30, 'minutes').format('HH:mm');
        this.orderHour = moment(this.orderHour, 'HH:mm')
          .add(1, 'minutes')
          .format('HH:mm');
        this.generateHourValues(this.orderHour);
      }
    }

    this.subscription = this.storeProvider.storesSubject.subscribe((res) => {
      let restoExist = res.find((sto) => {
        return sto.id == this.store.id;
      });
      if (restoExist) {
        this.store = restoExist;
        if (
          !this.store.paymentProvider ||
          (this.store.paymentProvider as any) == 0
        ) {
          this.swalProvider.showGeneric({
            title: error.ERROR_NO_PAYMENT_PROVIDER,
            type: 'error',
            options: {
              showConfirmButton: true,
              showCancelButton: false,
              confirmButtonText: 'ok',
              allowOutsideClick: false,
              allowEscapeKey: false,
            },
          });
          this.nav.pop();
        }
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
    fp.src =
      API_URL +
      `Payments/FingerPrint?merchantId=${this.store.merchantId}&sessionId=${this.fingerPrintSessionId}`;
  }

  checkIfItsEditing(store) {
    if (store.isEditing || !store.inProduction || store.isBlocked) {
      this.swalProvider.showIsEditingError();
      this.cartProvider.emptyCart();
      this.nav.setPages([
        { page: HomeSelectorPage },
        { page: HomePage, params: { market: this.marketPlace } },
      ]);
    }
  }

  feedback(store) {
    this.nav.push(ReviewStorePage, { store: store });
  }

  showDetail() {
    this.hideDetail = !this.hideDetail;
  }

  async payWithCoupon() {
    await this.checkCouponUse();
    try {
      this.isBooking
        ? this.analyticsProvider.logButtonClicked(
            'mn_bookingFinishPaymentCoupon',
            'PAY_TA_CHECKOUT'
          )
        : this.analyticsProvider.logButtonClicked(
            'mn_TAFinishPaymentCoupon',
            'PAY_TA_CHECKOUT'
          );

      const paymentId: number = await this.paymentProvider.payWithCoupon({
        storeId: this.store.id,
        type: this.isBooking
          ? PaymentOrderType.BOOKING
          : PaymentOrderType.TAKE_AWAY,
        entity: this.entityId,
        offerCupons: [this.takeAwayOpening.offerCupon],
        discountAmount: this.takeAwayOpening.discountAmmount,
      });
      this.completeTakeAway(paymentId);

      this.isBooking
        ? this.analyticsProvider.logButtonClicked(
            'mn_bookingSuccessPayCoupon',
            'PAY_TA_CHECKOUT'
          )
        : this.analyticsProvider.logButtonClicked(
            'mn_TASuccessPayCoupon',
            'PAY_TA_CHECKOUT'
          );
    } catch (e) {
      this.analyticsProvider.logButtonClicked(
        'err_payWithCouponTA',
        'PAY_TA_CHECKOUT'
      );
      this.revertPayment();

      this.isBooking
        ? this.analyticsProvider.logButtonClicked(
            'mn_bookingDeclinedPayCoupon',
            'PAY_TA_CHECKOUT'
          )
        : this.analyticsProvider.logButtonClicked(
            'mn_TADeclinedPayCoupon',
            'PAY_TA_CHECKOUT'
          );
    }
  }

  async payWithCard() {
    if (this.payMethod !== Enums.PaymentType.TARJETA)
      return this.swalProvider.showInfo(error.ERROR_SELECT_CARD, 'error');
    await this.checkCouponUse();
    let total =
      this.store && this.store.paymentProvider == PAYMENT_PROVIDER.GEOPAY
        ? this.takeAwayOpening.totalToPay
        : this.takeAwayOpening.totalToPay + this.surcharge;

    total = this.takeAwayOpening.paySurcharge ? total : 0;
    this.isBooking
      ? this.analyticsProvider.logButtonClicked(
          'mn_bookingFinishPaymentCard',
          'PAY_TA_CHECKOUT'
        )
      : this.analyticsProvider.logButtonClicked(
          'mn_TAFinishPaymentCard',
          'PAY_TA_CHECKOUT'
        );
    const modal = this.paymentProvider.getPaymentModal(
      {
        amount: total,
        type: this.isBooking
          ? PaymentOrderType.BOOKING
          : PaymentOrderType.TAKE_AWAY,
        entityId: this.entityId,
        store: this.store,
        card: this.selectedCard,
        fingerPrint: this.fingerPrintSessionId,
        offerCupons: [this.takeAwayOpening.offerCupon || null],
        discountAmount: this.takeAwayOpening.discountAmmount,
      },
      (paymentId) => {
        this.isBooking
          ? this.analyticsProvider.logButtonClicked(
              'mn_bookingSuccessPayCard',
              'PAY_TA_CHECKOUT'
            )
          : this.analyticsProvider.logButtonClicked(
              'mn_TASuccessPayCard',
              'PAY_TA_CHECKOUT'
            );
        this.completeTakeAway(paymentId);
      },
      () => {
        this.isBooking
          ? this.analyticsProvider.logButtonClicked(
              'mn_bookingDeclinedPayCard',
              'PAY_TA_CHECKOUT'
            )
          : this.analyticsProvider.logButtonClicked(
              'mn_TADeclinedPayCard',
              'PAY_TA_CHECKOUT'
            );
        this.revertPayment();
      }
    );
    modal.present();
  }

  async revertPayment() {
    this.loadingProvider.present();
    await this.revertUsedCoupon();
    this.calculateTotalToPay();
    this.commonCodeProvider.buttonClickedFalse();
    this.loadingProvider.dismiss();
    await this.modalCtrl
      .create(PaymentResultModalPage, {
        paymentAccepted: false,
        cash: !this.takeAwayOpening.paySurcharge,
      })
      .present({ animate: false });
  }

  ionViewDidLoad() {
    let selectTable = document.getElementById(
      'selectPayMethod'
    ) as HTMLSelectElement;
    if (selectTable) {
      selectTable.addEventListener('click', () => {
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

  toFixed(number) {
    return Number(number).toFixed(2);
  }

  blurEvent(ev) {
    if (ev) {
      this.platform.registerBackButtonAction(() => {
        if (this.nav.canGoBack()) {
          this.nav.pop();
        }
      });
    }
  }

  async completeTakeAway(paymentId: number) {
    try {
      await this.loadingProvider.present();
      if (this.isBooking) {
        this.bookingProvider.addOrderToBooking(this.cart, this.bookingRef);
      }
      const time = await this.generalProvider.getServerTime();

      // TODO: que despues de insertar se agregue la orden. Ahi ya quedaría pronto el TA.
      const resp = await this.takeAwayProvider.registerTakeAwayOpening(
        this.takeAwayOpening,
        time
      );
      this.takeAwayOpening.id = resp.id;
      const orderType: Enums.orderType = !this.isBooking
        ? Enums.orderType.TakeAway
        : Enums.orderType.Reserva;

      const incremental = await this.generalProvider.getServerIncremental();
      const orderNum: any =
        await this.settingsProvider.getOrderNumberAndIncrease();

      this.takeAwayOpening = await this.orderProvider.addOrderTa({
        orderId: this.entityId,
        takeAwayOpening: this.takeAwayOpening,
        orderType: orderType,
        bookingId: this.bookingRef,
        bookingDate: this.bookingDate,
        guestComment: this.guestComment,
        incremental: incremental,
        time: time,
        orderNum: orderNum,
        tableNumber: this.tableNumber,
        isMarket: this.marketPlace,
        discountsTotal: this.getTotalDiscounts(),
      });

      await this.orderProvider.addOrderFamily({
        items: this.takeAwayOpening.orders[0].items,
        store: this.takeAwayOpening.orders[0].store,
        openingId: this.takeAwayOpening.id,
        orderType: orderType,
        takeAwayHour: this.takeAwayOpening.takeAwayHour,
        bookingId: this.bookingRef,
        bookingDate: this.bookingDate,
        userName: this.takeAwayOpening.userName,
      });

      this.cartProvider.emptyCart();

      await this.paymentProvider.addTA(
        this.user,
        this.takeAwayOpening,
        paymentId
      );
      if (!this.isBooking && this.srIntegrationProvider.isSRStore(this.store)) {
        let discountPercent = 0;
        if (this.discounts) {
          const discount = this.discounts.filter(
            (d) => d.Type.valueOf() == DiscountType.DISCOUNT.valueOf()
          )[0];
          discountPercent = discount && discount.Percent ? discount.Percent : 0;
        }
        this.srIntegrationProvider.sendTakeAwayToSoftRestaurant(
          this.store,
          this.takeAwayOpening,
          discountPercent,
          paymentId
        );
      }
      if (this.deliSoftProvider.isDeliSoft1(this.store)) {
        await this.deliSoftProvider.sendOrderToDeliSoft1({
          orderId: this.entityId,
          type: !this.isBooking
            ? this.marketPlace
              ? Enums.orderType.Mercado
              : Enums.orderType.TakeAway
            : Enums.orderType.Reserva,
          storeId: this.store.id,
        });
      }

      this.user.didTakeAway = true;
      const coupons = this.userProvider.getCurrentUser().offerCupons;
      if (coupons) {
        this.user.offerCupons = coupons;
      }
      this.userProvider.update(this.user);
      this.commonCodeProvider.buttonClickedFalse();
      this.loadingProvider.dismiss();
      await this.modalCtrl
        .create(PaymentResultModalPage, { paymentAccepted: true })
        .present({ animate: false });
      this.backToStart();
    } catch (e) {
      this.analyticsProvider.logButtonClicked(
        'err_completeTA',
        'PAY_TA_CHECKOUT'
      );
      await this.revertUsedCoupon();
      await this.modalCtrl
        .create(PaymentResultModalPage, { paymentAccepted: false })
        .present({ animate: false });
      this.logError('completeTakeAway', e);
    }
  }

  async finishTA() {
    // fix temporal para no controlar teléfono en TA

    //REEMPLAZAR EN IF THIS.USER.PHONE POR THIS.USER.phoneVerified
    if (this.user.phone || this.immediateTA || this.marketPlace) {
      if (
        this.marketPlace &&
        this.store.marketAskTableNumber &&
        !this.tableNumber &&
        !this.alreadyAskedForNumber
      ) {
        const swal = await this.swalProvider.showGeneric({
          title: msg.SWAL_INPUT_TABLE_NUMBER,
          type: 'question',
          options: {
            input: 'text',
            inputPlaceholder: 'Mesa',
            showCancelButton: true,
            confirmButtonText: 'confirmar',
            cancelButtonText: 'retiro en barra',
            allowOutsideClick: false,
            allowEscapeKey: false,
          },
        });
        if (swal.value) {
          this.tableNumber = swal.value;
          this.buy();
        } else {
          this.alreadyAskedForNumber = true;
          this.buy();
        }
      } else {
        this.buy();
      }
    } else {
      let modal = this.modalCtrl.create(SendCodePhonePage);
      modal.present();
      modal.onDidDismiss((response) => {
        //REEMPLAZAR IF POR IF COMENTADO
        if (response) {
          this.user = this.userProvider.getCurrentUser();
          this.buy();
        }
        // if (response && response.verified === true) {
        //   this.user.phoneVerified = true;
        //   this.buy();
        // }
      });
    }
  }

  buy() {
    this.commonCodeProvider.clickButtonCall(async () => {
      this.loadingProvider.present();
      if (this.takeAwayOpening.paySurcharge) {
        if (this.cards && this.cards.length == 0) {
          this.commonCodeProvider.buttonClickedFalse();
          this.loadingProvider.dismiss();
          return this.swalProvider.showInfo(error.ERROR_NO_CARDS, 'error');
        }
        if (this.payMethod == undefined || this.payMethod.length == 0) {
          this.commonCodeProvider.buttonClickedFalse();
          this.loadingProvider.dismiss();
          return this.swalProvider.showInfo(
            error.ERROR_SELECT_PAYMENT_METHOD,
            'error'
          );
        }
        if (
          this.payMethod == PaymentType.TARJETA &&
          this.store.paymentProvider == PAYMENT_PROVIDER.GEOPAY &&
          !this.selectedCard
        ) {
          this.commonCodeProvider.buttonClickedFalse();
          this.loadingProvider.dismiss();
          return this.swalProvider.showInfo(error.ERROR_SELECT_CARD, 'error');
        }
      }
      const checkTime = await this.checkTime();
      this.isBooking
        ? this.analyticsProvider.logButtonClicked(
            'mn_confirmPreOrderBooking',
            'PAY_TA_CHECKOUT'
          )
        : this.marketPlace
        ? this.analyticsProvider.logButtonClicked(
            'mn_confirmPaymentMarket',
            'PAY_TA_CHECKOUT'
          )
        : this.analyticsProvider.logButtonClicked(
            'mn_confirmPaymentTA',
            'PAY_TA_CHECKOUT'
          );

      if (
        this.isBooking ||
        this.immediateTA ||
        (this.orderHour && this.orderHour != '' && checkTime)
      ) {
        this.takeAwayOpening.takeAwayHour = this.orderHour;
        this.takeAwayOpening.userName = this.user.name;
        this.takeAwayOpening.payMethod = this.payMethod;
        this.takeAwayOpening.storeLogoImage = this.store.logoImage;
        this.calculateTotalToPay();
        this.takeAwayOpening.paySurcharge
          ? this.payWithCard()
          : this.payWithCoupon();
      } else {
        if (!this.orderHour || this.orderHour == '')
          this.errorText = error.ERROR_MUST_INDICATE_TIME;
        this.commonCodeProvider.buttonClickedFalse();
        this.swalProvider.showInfo(this.errorText, 'error');
        this.loadingProvider.dismiss();
      }
    });
  }

  async backToStart() {
    await this.nav.setRoot(HomePage, {
      viewType: ViewTypes.TAKE_AWAY,
      market: this.marketPlace,
    });
    if (!this.user.didPromptRate) {
      this.appRateProvider.promptRate();
    }
  }

  public handleRefusalToSetEmail(dismissMethod: string): void {
    // dismissMethod can be 'cancel', 'overlay', 'close', and 'timer'
    // ... do something
  }

  getPromoCodes() {
    let filterModal = this.modalCtrl.create(OfferPage, {
      fromCheckout: true,
      fromTA: true,
      storeId: this.store.id,
    });
    filterModal.onDidDismiss((data) => {
      this.setPromoCode(data);
    });
    filterModal.present();
  }

  async setPromoCode(coupon: OfferCupon) {
    if (!coupon) return;
    try {
      this.loadingProvider.present();
      this.takeAwayOpening.offerCupon = coupon;
      this.calculateTotalToPay();
      if (this.selectedCard) this.selectCreditCard();
      this.loadingProvider.dismiss();
      this.swalProvider.showInfo(
        '¡Disfruta tu descuento!',
        'success',
        2000,
        false
      );
    } catch (error) {
      this.analyticsProvider.logButtonClicked(
        'err_setPromoCodeTA',
        'PAY_TA_CHECKOUT'
      );
      this.loadingProvider.dismiss();
      this.swalProvider.showInfo(error, 'error');
    }
  }

  async unsetPromoCode() {
    const swal = await this.swalProvider.showRemoveCouponConfirm();
    if (!swal.value) return;

    try {
      this.loadingProvider.present();
      this.takeAwayOpening.offerCupon = null;
      this.calculateTotalToPay();
      if (this.selectedCard) this.selectCreditCard();
      this.loadingProvider.dismiss();
    } catch (error) {
      this.analyticsProvider.logButtonClicked(
        'err_unsetPromoCodeTA',
        'PAY_TA_CHECKOUT'
      );
      this.loadingProvider.dismiss();
      this.swalProvider.showInfo(error, 'error');
    }
  }

  callAddCardModal() {
    const modal = this.paymentProvider.getAddCardModal(this.store);
    if (this.store.paymentProvider == PAYMENT_PROVIDER.GEOPAY)
      this.analyticsProvider.logButtonClicked(
        'mn_addCardGP',
        'PAY_TA_CHECKOUT'
      );
    else
      this.analyticsProvider.logButtonClicked(
        'mn_addCardMP',
        'PAY_TA_CHECKOUT'
      );
    modal.onDidDismiss((data) => {
      if (data && data.cards) {
        this.cards = data.cards;
        this.selectedCard = undefined;
      }
      this.commonCodeProvider.buttonClickedFalse();
    });
    modal.present();
  }

  addCard() {
    if (!this.cards.length) {
      setTimeout(() => {
        this.swalProvider.showCardAddInfo(() => {
          this.callAddCardModal();
        });
      }, 100);
    } else this.callAddCardModal();
  }

  calculateTotalToPay() {
    this.takeAwayProvider.calculateTotalToPay(
      this.takeAwayOpening,
      this.surcharge
    );
    this.totalToPay = Number(
      (
        this.takeAwayOpening.totalToPay +
        this.surcharge -
        this.getCardDiscounts()
      ).toFixed(2)
    );
  }

  checkTime() {
    return new Promise<any>((resolve, reject) => {
      this.generalProvider.getServerTime().then(async (time) => {
        if (this.isBooking) {
          resolve(true);
        }
        this.errorText = '';
        let res = this.commonCodeProvider.checkTaTime(
          time,
          this.store,
          this.orderHour
        );
        if (!res.result) {
          await this.loadingProvider.dismiss();
          this.errorText = res.message;
        }
        resolve(res.result);
      });
    });
  }

  generateHourValues(startTime) {
    let getHourNum = Number(startTime.split(':')[0]);
    this.hourValues = [];
    let i = moment().day();
    let date = this.store.daysSchedule[i];
    let closes = this.CONSTANT_MIDNIGHT;
    if (date.secondShift && date.secondCloses) {
      closes = Number(date.secondCloses.split(':')[0]);
    } else if (!date.open24Hours) {
      closes = Number(date.firstCloses.split(':')[0]);
    }
    if (closes < getHourNum) {
      closes = this.CONSTANT_MIDNIGHT;
    }
    for (let i = getHourNum; i <= closes; i++) {
      this.hourValues.push('0' + i);
    }
  }

  joinOptions(options) {
    return options
      .map((option) => {
        return option.qty > 1 ? option.name + ' x ' + option.qty : option.name;
      })
      .join(', ');
  }

  async deleteCard() {
    try {
      const cards = await this.paymentProvider.deleteCardConfirm(
        this.selectedCard,
        this.store
      );
      if (cards !== false) this.cards = cards;
    } catch (e) {
      this.analyticsProvider.logButtonClicked(
        'err_deleteCardTA',
        'PAY_TA_CHECKOUT'
      );
      this.swalProvider.showInfo(error.ERROR_CARD_REMOVAL, 'error');
      const errorLog: ErrorLog = {
        error: JSON.stringify(e),
        userId: this.user.email,
        page: 'PayTACheckoutPage',
        function: 'deleteCard L96',
        module: 'mobileApp',
      };
      this.logProvider.addError(errorLog);
      this.logProvider.logErrors(errorLog);
      this.logProvider.sendErrorViaEmail(errorLog);
    }
    this.loadingProvider.dismiss();
  }

  async selectCreditCard() {
    try {
      this.loadingProvider.present();
      this.discounts = [];
      this.loadingDiscounts = true;
      this.discounts = await this.paymentProvider.getDiscounts(
        this.takeAwayOpening.totalToPay,
        this.selectedCard.FirstSixDigits,
        this.store.id
      );
    } catch (error) {
      this.analyticsProvider.logButtonClicked(
        'err_getDiscounts',
        'PAY_TA_CHECKOUT'
      );
      const errorLog: ErrorLog = {
        error: JSON.stringify(error),
        userId: this.user.email,
        page: 'PayTACheckoutPage',
        function: 'selectCreditCard SCC12',
        module: 'mobileApp',
      };
      this.logProvider.addError(errorLog);
      this.logProvider.logErrors(errorLog);
      this.logProvider.sendErrorViaEmail(errorLog);
    }
    this.calculateTotalToPay();
    this.loadingDiscounts = false;
    this.loadingProvider.dismiss();
  }
  getCardDiscounts(withVAT: boolean = true): number {
    let totalDiscounts = 0.0;
    if (this.discounts) {
      for (const discount of this.discounts) {
        if (withVAT || discount.Type !== DiscountType.IVA) {
          totalDiscounts += discount.Amount;
        }
      }
    }
    return totalDiscounts;
  }

  getTotalDiscounts(): number {
    const totalDiscounts =
      Number(this.cart.discountsTotal) +
      Number(this.takeAwayOpening.discountAmmount) +
      Number(this.getCardDiscounts(false));
    return Number(totalDiscounts.toFixed(2));
  }

  async checkCouponUse() {
    try {
      if (!this.takeAwayOpening.offerCupon) return;

      await this.offerCuponProvider.transactionCouponUpdate({
        coupon: this.takeAwayOpening.offerCupon,
        action: Enums.UpdateType.ADD,
        takeAwayOpening: this.takeAwayOpening,
      });
    } catch (e) {
      this.analyticsProvider.logButtonClicked(
        'err_checkCouponUse',
        'PAY_TA_CHECKOUT'
      );
      this.swalProvider.showInfo(e, 'error');
      this.logError('checkCouponUse', e);
      this.takeAwayOpening.offerCupon = null;
      return this.calculateTotalToPay();
    }
  }

  async revertUsedCoupon() {
    try {
      if (!this.takeAwayOpening.offerCupon) return;
      await this.offerCuponProvider.transactionCouponUpdate({
        coupon: this.takeAwayOpening.offerCupon,
        action: Enums.UpdateType.REMOVE,
        takeAwayOpening: this.takeAwayOpening,
      });
    } catch (e) {
      this.analyticsProvider.logButtonClicked(
        'err_revertUsedCoupon',
        'PAY_TA_CHECKOUT'
      );
      this.swalProvider.showInfo(e, 'error');
      this.logError('revertUsedCoupon', e);
    }
  }

  logError(method: string, e: string) {
    this.commonCodeProvider.buttonClickedFalse();
    const error: ErrorLog = {
      error: JSON.stringify(e),
      extraData: e.toString(),
      userId: this.user.email,
      page: 'PayTACheckout',
      function: method,
      module: 'mobileApp',
    };
    this.logProvider.addError(error);
    this.logProvider.logErrors(error);
    this.logProvider.sendErrorViaEmail(error);
    this.loadingProvider.dismiss();
  }
}
