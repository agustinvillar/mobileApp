import { DiscountType } from './../../providers/API/model/PaymentForEmail';
import { API_URL, ASAP_STRING, DELIVERY_DELAY_MINS, DELIVERY_INTERVALS } from './../../providers/constants';
import { PaymentType, PaymentOrderType } from './../../providers/enums';
import { Card } from './../../models/card';
import { LoadingProvider } from './../../providers/loading/loading';
import { Component } from '@angular/core';
import { NavController, NavParams, ModalController, Platform } from 'ionic-angular';
import { HomePage } from "../home/home";
import { User, UserAddress } from "../../models/user";
import { Cart } from "../../models/cart";
import { TakeAwayOpening } from "../../models/takeAwayOpening";
import { ViewTypes, UserProvider } from '../../providers/user/user';
import { OrderProvider } from "../../providers/order/order";
import { TakeAwayOpeningProvider } from "../../providers/takeAway/takeAway";
import { PaymentProvider } from "../../providers/payment/payment";
import { CartProvider } from "../../providers/cart/cart";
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
import { HoursModalPage } from '../hoursModal/hoursModal';
import { DeliveryOpening } from '../../models/deliveryOpening';
import { HomeSelectorPage } from '../homeSelector/homeSelector';
import { DeliSoftProvider } from '../../providers/deliSoft/delisoft';

@Component({
  selector: 'page-payTACheckout',
  templateUrl: 'payTACheckout.html'
})
export class PayTACheckoutPage {
  get paymentProviderEnum() { return PAYMENT_PROVIDER; }
  readonly CONSTANT_MIDNIGHT: number = 23;
  isEditing = false;
  address: any;
  store: Store;
  table: any;
  user: User;
  cart: Cart;
  takeAway: boolean;  
  opening: TakeAwayOpening | DeliveryOpening;
  deliveryOpening: DeliveryOpening;
  takeAwayOpening: TakeAwayOpening;
  hideDetail: boolean = true;
  payMethod: Enums.PaymentType = Enums.PaymentType.TARJETA;
  tableOpening: TableOpening;
  orderType: Enums.orderType;
  orderTypes = Enums.orderType;
  isBooking: boolean;
  bookingDate: string;
  hourTakeAway: string;
  bookingRef: any;
  guestComment: any;
  cards: Card[];
  showCards: boolean;
  subscriptions: Subscription[] = [];
  orderHour: string = "";
  openTime: any;
  closesTime: any;
  errorText: string;
  hourValues: string[];  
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
  alreadyAskedForNumber?:boolean;
  deliveryAddress: UserAddress;
  deliveryHour: string = ASAP_STRING;
  totalToPay: string;
  allowDelivery: boolean;

  constructor(
    public nav: NavController, public navParams: NavParams, public userProvider: UserProvider,
    public takeAwayProvider: TakeAwayOpeningProvider, public cartProvider: CartProvider,
    public modalCtrl: ModalController, public orderProvider: OrderProvider, 
    public commonCodeProvider: CommonCodeProvider, private swalProvider: SwalProvider,
    public paymentProvider: PaymentProvider, public bookingProvider: BookingProvider,
    public generalProvider: GeneralProvider, public settingsProvider: SettingsProvider,
    private loadingProvider: LoadingProvider, public logProvider: LogProvider, public platform: Platform,
    public storeProvider: StoreProvider, public srIntegrationProvider: SRIntegrationProvider,
    private analyticsProvider: AnalyticsProvider, private appRateProvider: ApprateProvider,
    public offerCuponProvider: OfferCuponProvider, public deliSoftProvider: DeliSoftProvider
  ) {    
    this.cart = navParams.get('cart');
    this.store = this.navParams.get('store');
    this.takeAwayOpening = this.navParams.get('takeAwayOpening');
    this.immediateTA = this.navParams.get('immediateTA');
    this.guestComment = this.navParams.get('guestComment');
    this.tableOpening = navParams.get('tableOpening');
    this.marketPlace = this.navParams.get('market');    
    this.isBooking = this.navParams.get('isBooking');
    this.bookingRef = this.navParams.get('bookingRef');

    this.surcharge = this.settingsProvider.getSurcharge();
    this.surchargeEnabled = this.settingsProvider.getSurchargeEnabled();
    this.user = userProvider.getCurrentUser();
    this.entityId = this.takeAwayProvider.generateId();
    
    this.payMethod = Enums.PaymentType.TARJETA;
    this.orderType = this.isBooking ? Enums.orderType.Reserva : Enums.orderType.TakeAway;
    this.allowDelivery = Boolean(
      this.settingsProvider.getDeliveryEnabled() &&
      !this.isBooking && !this.immediateTA && !this.marketPlace && 
      this.storeProvider.hasModule(this.store, Enums.StoreModules.DELIVERY)
    );
    if (!this.takeAwayOpening.extras) {
      this.takeAwayOpening.extras = [];
    }    

    this.paymentProvider.getCards(this.store).then(cards => {
      this.cards = cards;
      if (this.cards && this.cards.length == 0)
      this.swalProvider.showInfo('Para continuar con el pago debe agregar tarjetas', 'warning');
    });

    this.setDateHour();
    this.storeCheck();
    this.calculateTotalToPay();
  }

  ngOnInit() {
    this.generateFingerPrint();
  }

  generateFingerPrint() {
    this.fingerPrintSessionId = Date.now() + '';
    let fp = document.getElementById('fingerprint') as HTMLIFrameElement;
    fp.src = API_URL + `Payments/FingerPrint?merchantId=${this.store.merchantId}&sessionId=${this.fingerPrintSessionId}`;
  }

  async setDateHour() {
    if (this.immediateTA) {
      this.orderHour = moment().add(1, 'minutes').format('HH:mm');   
    } else if (this.isBooking) {
      const booking = await this.bookingProvider.getBooking(this.bookingRef);
      this.orderHour = booking.bookingHour;
      this.bookingDate = moment(booking.bookingDate, "YYYY-MM-DD HH:mm").toString();
      this.generateHourValues(this.orderHour);
      let subscription = this.bookingProvider.bookingsSubject.subscribe(res => {
        const found = res.find(b => this.bookingRef == b.id);
        if (found && found.bookingState === Enums.bookingStatus.Cancelada) {
          this.swalProvider.showInfo(error.ERROR_BOOKING_WAS_CANCELED, 'error');
          this.nav.popToRoot();
        }
      });
      this.subscriptions.push(subscription);
    } else {
      this.orderHour = Number(this.store.takeAwayMargin) ? moment().add(Number(this.store.takeAwayMargin), 'minutes').format('HH:mm') : moment().add(30, 'minutes').format('HH:mm');
      this.orderHour = moment(this.orderHour, 'HH:mm').add(1, 'minutes').format('HH:mm');
      this.generateHourValues(this.orderHour);
    }
  }

  storeCheck() {
    let subscription = this.storeProvider.storesSubject.subscribe(res => {
      const store = res.find(sto => sto.id === this.store.id);
      if (store) {
        this.store = store;
        if (!this.store.paymentProvider) {
          this.swalProvider.showGeneric({
            title: error.ERROR_NO_PAYMENT_PROVIDER,
            type: 'error',
            options: {
              'showConfirmButton': true,
              'showCancelButton': false,
              'confirmButtonText': 'ok',
              'allowOutsideClick': false,
              'allowEscapeKey': false
            }
          });
          this.nav.pop();
        }
        this.checkIfItsEditing(store);
      }
    });
    this.subscriptions.push(subscription);
  }

  checkIfItsEditing(store) {
    if (store.isEditing || !store.inProduction || store.isBlocked) {
      this.swalProvider.showIsEditingError();
      this.cartProvider.emptyCart();
      this.nav.setPages([{ page: HomeSelectorPage }, { page: HomePage, params: { market: this.marketPlace } }])
    }
  }

  getPaymentOrderType(): PaymentOrderType {
    return this.orderType === Enums.orderType.Reserva ? 
      PaymentOrderType.BOOKING :
      this.orderType === Enums.orderType.Delivery ? PaymentOrderType.DELIVERY : PaymentOrderType.TAKE_AWAY;
  }

  async payWithCoupon() {
    await this.checkCouponUse();
    try {
      const paymentId: number = await this.paymentProvider.payWithCoupon({
        storeId: this.store.id,
        type: this.getPaymentOrderType(), // delivery check ENDPOINT
        entity: this.entityId,
        offerCupons: [this.takeAwayOpening.offerCupon],
        discountAmount: this.takeAwayOpening.discountAmmount
      });
      this.completeTakeAway(paymentId);
    } catch (e) {
      this.logError('payWithCoupon PWC442', e);
      this.revertPayment();
    }
  }

  async payWithCard() {
    if (this.payMethod !== Enums.PaymentType.TARJETA)
      return this.swalProvider.showInfo(error.ERROR_SELECT_CARD, 'error');

    await this.checkCouponUse();
    let total = this.store && this.store.paymentProvider == PAYMENT_PROVIDER.GEOPAY ?
      this.takeAwayOpening.totalToPay
      : this.takeAwayOpening.totalToPay + this.surcharge;

    total = this.takeAwayOpening.paySurcharge ? total : 0;

    const modal = this.paymentProvider.getPaymentModal({
      amount: total,
      type: this.getPaymentOrderType(), // delivery check ENDPOINT
      entityId: this.entityId,
      store: this.store,
      card: this.selectedCard,
      fingerPrint: this.fingerPrintSessionId,
      offerCupons: [this.takeAwayOpening.offerCupon || null],
      discountAmount: this.takeAwayOpening.discountAmmount
    }, paymentId => {
      this.completeTakeAway(paymentId);
    }, () => {
      this.logError('payWithCard PWC443', '');
      this.revertPayment();
    });
    modal.present();
  }

  async revertPayment() {
    this.loadingProvider.present();
    await this.revertUsedCoupon();
    this.calculateTotalToPay();
    this.commonCodeProvider.buttonClickedFalse();
    this.loadingProvider.dismiss();
    this.swalProvider.showInfo(error.ERROR_PAYMENT_FAILED, 'error');
  }

  async completeTakeAway(paymentId: number) {
    try {
      await this.loadingProvider.present();
      if (this.isBooking) await this.bookingProvider.addOrderToBooking(this.cart, this.bookingRef);      
      
      const [time, incremental, orderNum ] = await Promise.all([
        this.generalProvider.getServerTime(), 
        this.generalProvider.getServerIncremental(),
        this.settingsProvider.getOrderNumberAndIncrease()
      ]);

      // TODO: que despues de insertar se agregue la orden. Ahi ya quedaría pronto el TA.
      const resp = await this.takeAwayProvider.registerTakeAwayOpening(this.opening, time);
      this.opening.id = resp.id;      
      
      let address;
      let orderHour: string = this.opening.takeAwayHour;
      if (this.orderType === Enums.orderType.Delivery) {
        const delivery = this.opening as DeliveryOpening;
        address = delivery.address;
        orderHour = delivery.deliveryHour !== ASAP_STRING ? 
          delivery.deliveryHour : 
          moment(time, 'YYYY-MM-DD HH:mm').format('HH:mm');
      }    

      await Promise.all([
        this.orderProvider.addOrderTa({
          orderId: this.entityId, 
          opening: this.opening,
          bookingId: this.bookingRef,
          bookingDate: this.bookingDate,
          guestComment: this.guestComment,
          incremental: incremental,
          time: time,
          orderHour: orderHour,
          orderNum: orderNum.toString(),
          tableNumber: this.tableNumber,
          isMarket: this.marketPlace,
          discountsTotal: this.getTotalDiscounts()
        }),  
        this.orderProvider.addOrderFamily({
          address: address,
          items: this.opening.orders[0].items,
          store: this.opening.orders[0].store,
          openingId: this.opening.id,
          orderType: this.opening.type,
          orderHour: orderHour,
          bookingId: this.bookingRef,
          bookingDate: this.bookingDate,
          userName: this.opening.userName
        })
      ]);

      this.cartProvider.emptyCart();
      await this.paymentProvider.addTA(this.user, this.opening, paymentId);

      if (!this.isBooking && this.srIntegrationProvider.isSRStore(this.store)) {
        let discountPercent = 0;
        if (this.discounts) {
          const discount = this.discounts.filter(d => d.Type.valueOf() == DiscountType.DISCOUNT.valueOf())[0];
          discountPercent = (discount && discount.Percent) ? discount.Percent : 0;
        }
        this.srIntegrationProvider.sendTakeAwayToSoftRestaurant(this.store, this.opening, discountPercent, paymentId);
      }
      if (this.deliSoftProvider.isDeliSoft1(this.store)) {
        await this.deliSoftProvider.sendOrderToDeliSoft1({
          orderId: this.entityId,
          type:  !this.isBooking ? this.marketPlace ? Enums.orderType.Mercado : Enums.orderType.TakeAway : Enums.orderType.Reserva,
          storeId: this.store.id,
        });
      }

      this.user.didTakeAway = true;
      const coupons = this.userProvider.getCurrentUser().offerCupons;
      if (coupons) { this.user.offerCupons = coupons; }
      this.userProvider.update(this.user);
      this.commonCodeProvider.buttonClickedFalse();
      this.backToStart();
      await this.swalProvider.showInfo(
        this.isBooking ? msg.ORDER_CONFIRMED_BOOKING : msg.ORDER_CONFIRMED_TA, 
        'success', 
        2000, 
        false
      );
      this.loadingProvider.dismiss();
    } catch (e) {
      await this.revertUsedCoupon();
      this.logError('completeTakeAway', e);
    }
  }

  dontAskForPhoneNumber(): boolean {
    return Boolean(this.user.phone || this.immediateTA || this.marketPlace);
  }
  askForTableNumber(): boolean {
    return this.marketPlace && this.store.marketAskTableNumber && !this.tableNumber && !this.alreadyAskedForNumber;
  }

  async finishTA() {
    // fix temporal para no controlar teléfono en TA

    //REEMPLAZAR EN IF THIS.USER.PHONE POR THIS.USER.phoneVerified

    if (this.dontAskForPhoneNumber()) {
      if (this.askForTableNumber()) {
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
            allowEscapeKey: false
          }
        });
        swal.value ? this.tableNumber = swal.value : this.alreadyAskedForNumber = true;
      }
      this.buy();
    } else {
      const modal = this.modalCtrl.create(SendCodePhonePage);
      modal.present();
      modal.onDidDismiss(response => {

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

  validatePayMethod() {
    if (this.cards && this.cards.length == 0) {
      throw { errorMsg: error.ERROR_NO_CARDS };
    } else if (this.payMethod == undefined || this.payMethod.length == 0) {
      throw { errorMsg: error.ERROR_SELECT_PAYMENT_METHOD };
    } else if (this.payMethod == PaymentType.TARJETA && this.store.paymentProvider == PAYMENT_PROVIDER.GEOPAY && !this.selectedCard) {
      throw { errorMsg: error.ERROR_SELECT_CARD };
    }
  }

  async validate() {
    if (this.takeAwayOpening.paySurcharge) this.validatePayMethod();    

    if (this.orderType === Enums.orderType.Delivery && !this.deliveryAddress) 
      throw { errorMsg: error.ERROR_NO_ADDRESS };    
    
    if (!this.immediateTA && !this.isBooking) {
      const checkTime = await this.checkTime(); 
      if (!checkTime || !this.orderHour) {
        if (!this.orderHour || this.orderHour == "") this.errorText = error.ERROR_MUST_INDICATE_TIME;        
        throw { errorMsg: this.errorText };
      }
    }
  }

  buy() {
    this.commonCodeProvider.clickButtonCall(async () => {
      try {
        await this.validate();
  
        this.isBooking ?
          this.analyticsProvider.logButtonClicked('mn_confirmPreOrderBooking', 'PAY_TA_CHECKOUT') :
          this.analyticsProvider.logButtonClicked('mn_confirmPaymentTA', 'PAY_TA_CHECKOUT');
  
        this.takeAwayOpening.type = this.orderType;
        this.takeAwayOpening.userName = this.user.name;
        this.takeAwayOpening.payMethod = this.payMethod;
        this.takeAwayOpening.storeLogoImage = this.store.logoImage;
        this.calculateTotalToPay();
  
        if (this.orderType !== Enums.orderType.Delivery) {
          this.takeAwayOpening.takeAwayHour = this.orderHour;
          this.opening = this.takeAwayOpening;
        } else {
          this.deliveryOpening = this.commonCodeProvider.cloneObject(this.takeAwayOpening) as DeliveryOpening;
          this.deliveryOpening.deliveryHour = this.deliveryHour;
          this.deliveryOpening.address = this.deliveryAddress;
          this.opening = this.deliveryOpening;
        }
        
        this.opening.paySurcharge ? await this.payWithCard() : await this.payWithCoupon();
        this.loadingProvider.dismiss();

      } catch(error) {
        this.loadingProvider.dismiss();
        this.commonCodeProvider.buttonClickedFalse();
        if (error && error.errorMsg)
          return this.swalProvider.showInfo(error.errorMsg, 'error');      
        this.swalProvider.showInfo(error.ERROR_TRY_AGAIN, 'error');      
        this.logError('buy B42', error);
      }
    });
  }

  async backToStart() {
    await this.nav.setRoot(HomePage, { viewType: ViewTypes.TAKE_AWAY, market: this.marketPlace });
    if (!this.user.didPromptRate) this.appRateProvider.promptRate();    
  }

  getPromoCodes() {
    const filterModal = this.modalCtrl.create(OfferPage, { fromCheckout: true, fromTA: true, storeId: this.store.id });
    filterModal.onDidDismiss(data => {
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
      this.swalProvider.showInfo('¡Disfruta tu descuento!', 'success', 2000, false);
    } catch (e) {
      this.loadingProvider.dismiss();
      this.logError('setPromoCode S42', e);
      this.swalProvider.showInfo(error.ERROR_TRY_AGAIN, 'error');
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
    } catch (e) {
      this.loadingProvider.dismiss();
      this.logError('unsetPromoCode U43', e);
      this.swalProvider.showInfo(error.ERROR_TRY_AGAIN, 'error');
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

  calculateTotalToPay() {
    this.takeAwayProvider.calculateTotalToPay(this.takeAwayOpening);
    this.totalToPay = !this.takeAwayOpening.paySurcharge ? '0' :
      (this.takeAwayOpening.totalToPay + this.surcharge - this.getCardDiscounts()).toFixed(2);
  }

  checkTime() {
    return new Promise<any>(async (resolve, reject) => {
      this.errorText = "";
      if (
        this.orderType === Enums.orderType.Reserva || 
        (this.orderType === Enums.orderType.Delivery && this.deliveryHour === ASAP_STRING)
      ) {
        return resolve(true);
      }
            
      const hour = this.orderType === Enums.orderType.Delivery ? this.deliveryHour : this.orderHour;
      const time = await this.generalProvider.getServerTime();
      const res = this.commonCodeProvider.checkTaTime(time, this.store, hour);
      if (!res.result) {
        await this.loadingProvider.dismiss();
        this.errorText = res.message;
      }
      return resolve(res.result);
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

  async deleteCard() {
    try {
      const cards = await this.paymentProvider.deleteCardConfirm(this.selectedCard, this.store);
      if (cards !== false) this.cards = cards;
    } catch (e) {
      this.swalProvider.showInfo(error.ERROR_CARD_REMOVAL, 'error');
      this.logError('deleteCard L96', e);
    }
    this.loadingProvider.dismiss();
  }

  async selectCreditCard() {
    try {
      this.loadingProvider.present();
      this.discounts = [];
      this.loadingDiscounts = true;
      this.discounts = await this.paymentProvider.getDiscounts(this.takeAwayOpening.totalToPay, this.selectedCard.FirstSixDigits, this.store.id);
    } catch(e) {
      this.logError('selectCreditCard SC57', e);
    }
    this.loadingDiscounts = false;
    this.loadingProvider.dismiss();
  }

  getCardDiscounts(withVAT: boolean = true): number {
    let totalDiscounts = 0.0;
    if (this.discounts) {
      for (const discount of this.discounts) {
        if (withVAT || discount.Type !== DiscountType.IVA) { totalDiscounts += discount.Amount; }
      }
    }
    return totalDiscounts;
  }

  getTotalDiscounts(): number {
    const totalDiscounts = Number(this.cart.discountsTotal) + Number(this.takeAwayOpening.discountAmmount) + Number(this.getCardDiscounts(false));
    return Number(totalDiscounts.toFixed(2));
  }

  async checkCouponUse() {
    try {
      if (!this.takeAwayOpening.offerCupon) return;

      await this.offerCuponProvider.transactionCouponUpdate({
        coupon: this.takeAwayOpening.offerCupon,
        action: Enums.UpdateType.ADD,
        takeAwayOpening: this.takeAwayOpening
      });
    } catch (e) {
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
        takeAwayOpening: this.takeAwayOpening
      });
    } catch (e) {
      this.logError('revertUsedCoupon', e);
    }
  }

  async showHours() {
    await this.loadingProvider.present();
    const hours = await this.getDeliveryHours();

    const hoursModal = this.modalCtrl.create(
      HoursModalPage,
      {
        enableBackdropDismiss: true,
        hours: hours,
        selectedHour: this.deliveryHour,
        showASAP: true
      },
      { cssClass: 'modal-bottom' }
    );
    this.loadingProvider.dismiss();
    hoursModal.present();

    hoursModal.onDidDismiss(async (deliveryHour: string) => {
      this.deliveryHour = deliveryHour;
      if (this.deliveryHour !== ASAP_STRING) {
        await this.loadingProvider.present();
        await this.checkTime();
        this.loadingProvider.dismiss();
      }
    });
  }

  async getDeliveryHours(): Promise<string[]> {
    const increDate = await this.generalProvider.getServerIncrementalAndDate();
    const startingHour = moment(increDate.Date, 'YYYY-MM-DD HH:mm').add(DELIVERY_DELAY_MINS, 'minutes').format("HH:mm");

    let hours: string[] = [];
    for (const availableHour of this.hourValues) {      
      for (const interval of DELIVERY_INTERVALS) {
        const hour = `${availableHour.slice(1)}:${interval}`;
        if (hour >= startingHour) hours.push(hour);
      }
    }    
    return hours;
  }

  logError(method: string, e: string) {
    this.swalProvider.showInfo(e, 'error');
    this.commonCodeProvider.buttonClickedFalse();
    const error: ErrorLog = {
      error: JSON.stringify(e),
      extraData: e.toString(),
      userId: this.user.email,
      page: "PayTACheckout",
      function: method,
      module: "mobileApp"
    }
    this.logProvider.addError(error)
    this.logProvider.logErrors(error)
    this.logProvider.sendErrorViaEmail(error);
    this.loadingProvider.dismiss();
  }

  ionViewWillLeave() {
    for (const sub of this.subscriptions) sub.unsubscribe();
  }
}
