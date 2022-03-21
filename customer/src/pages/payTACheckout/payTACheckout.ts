import { DiscountType } from '../../providers/API/model/PaymentForEmail';
import { API_URL, TIMEOUT_LOADER_CARD, TIME_ZONE } from '../../providers/constants';
import { PaymentType, PaymentOrderType } from '../../providers/enums';
import { Card } from '../../models/card';
import { LoadingProvider } from '../../providers/loading/loading';
import { Component, ViewChild } from '@angular/core';
import {
    NavController,
    NavParams,
    ModalController,
    Platform,
    Select,
    Events
} from 'ionic-angular';
import { HomePage } from '../home/home';
import { User } from '../../models/user';
import { Cart } from '../../models/cart';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { UserProvider } from '../../providers/user/user';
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
import 'moment-timezone';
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
import { IcgSoftProvider } from '../../providers/icg/icg';
import { PaymentResultPage } from '../paymentResult/paymentResult';
import { PricesProvider } from '../../providers/prices/prices';
import { CreditCardProvider } from '../../providers/creditCards/creditCards';
import { UserCreditsProvider } from '../../providers/userCredits/userCredits';
import { StorageProvider } from '../../providers/storage/storage';
import { DEFAULT_TIP } from '../../providers/constants';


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
    totalAvailableCredit: number = 0;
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
    cards: Card[] = [];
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
    cardsSub: Subscription;
    public loadingCards: boolean = true;
    public date = moment().tz(TIME_ZONE).format('YYYY-MM-DD');
    tabTip: string = '0';
    tiposPropina = Enums.tipType;
    propina: any;
    propinaCustom: any = '';
    tipoPropina: Enums.tipType = Enums.tipType.PERCENT;
    hideTip: boolean = true;

    readonly CREDIT_CARD = msg.CREDIT_CARD;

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
        public creditProvider: UserCreditsProvider,
        public deliSoftProvider: DeliSoftProvider,
        public icgSoftProvider: IcgSoftProvider,
        public priceServ: PricesProvider,
        public creditCard: CreditCardProvider,
        public events: Events,
        public storage: StorageProvider
    ) {
        this.analyticsProvider.trackPage(Enums.Views.CHECKOUT_TA);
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
        //this.getAvailableCredit();
        this.getCards();
        if (this.isBooking) {
            this.bookingProvider.getBooking(this.bookingRef).then((booking) => {
                this.orderHour = booking.bookingHour;
                this.bookingDate = moment(
                    booking.bookingDate,
                    'YYYY-MM-DD HH:mm'
                ).tz(TIME_ZONE).toString();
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
            this.setTakeAwayHour();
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
        if (this.store.acceptsTips && this.store.isMarket) {
            this.setTip(DEFAULT_TIP, this.tipoPropina);
        }
    }
    ngOnInit() {
        this.generateFingerPrint();
    }
    async getCards() {
        this.cards = JSON.parse(this.storage.get(Enums.Locals.CREDIT_CARDS));
        this.loadingCards = false;
    }

    setTakeAwayHour() {
        if (this.immediateTA) {
            this.orderHour = moment().tz(TIME_ZONE).add(1, 'minutes').format('HH:mm');
        } else {
            this.orderHour = '';
            this.orderHour = this.getHour();
            this.generateHourValues(this.orderHour);
        }
    }

    recalculateHours() {
        let validHour = moment().tz(TIME_ZONE).add(1, 'minutes').format('HH:mm');
        if (!this.immediateTA) {
            validHour = this.getHour();
        }
        if (moment(`${this.date} ${this.orderHour}`).tz(TIME_ZONE).unix() < moment(`${this.date} ${validHour}`).tz(TIME_ZONE).unix()) {
            this.setTakeAwayHour();
        }
    }

    getHour() {
        let Hour = Number(this.store.takeAwayMargin) ? moment().tz(TIME_ZONE).add(Number(this.store.takeAwayMargin), 'minutes').format('HH:mm') :
            moment().tz(TIME_ZONE).add(30, 'minutes').format('HH:mm');
        return moment(Hour, 'HH:mm').add(1, 'minutes').format('HH:mm');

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
            this.nav.setPages([{
                page: HomeSelectorPage
            },
            {
                page: HomePage,
                params: {
                    market: this.marketPlace
                }
            },
            ]);
        }
    }
    feedback(store) {
        this.nav.push(ReviewStorePage, {
            store: store
        });
    }
    showDetail() {
        this.hideDetail = !this.hideDetail;
    }
    async payWithCouponOrCredit() {
        this.loadingProvider.present();
        await this.checkCouponUse();
        try {
            this.isBooking ?
                this.analyticsProvider.logEvent(Enums.LogEvents.FINISH_PAYMENT_COUPON_BK) :
                this.analyticsProvider.logEvent(Enums.LogEvents.FINISH_PAYMENT_COUPON_TA);

            if (this.takeAwayOpening.discountByCouponAmount) {
                const paymentId: number = await this.paymentProvider.payWithCoupon({
                    storeId: this.store.id,
                    type: this.isBooking ? PaymentOrderType.BOOKING : PaymentOrderType.TAKE_AWAY,
                    entity: this.entityId,
                    offerCupons: [this.takeAwayOpening.offerCupon],
                    discountAmount: this.takeAwayOpening.discountByCouponAmount,
                });
                this.isBooking ?
                    this.analyticsProvider.logEvent(Enums.LogEvents.SUCCESS_PAY_COUPON_BK) :
                    this.analyticsProvider.logEvent(Enums.LogEvents.SUCCESS_PAY_COUPON_TA);
                this.completeTakeAway(paymentId);
            } else {
                const paymentId: number = await this.applyCredit();
                this.completeTakeAway(paymentId);
            }
        } catch (e) {
            this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_PAY_COUPON);
            this.revertPayment(error.ERROR_PAYMENT);
            this.isBooking ?
                this.analyticsProvider.logEvent(Enums.LogEvents.DECLINE_COUPON_BK) :
                this.analyticsProvider.logEvent(Enums.LogEvents.DECLINE_COUPON_TA);
        }
    }
    /**
     * Register the amount of the selected credit in the database
     * @returns 
     */
    async applyCredit() {
        return await this.paymentProvider.payWithCredit({
            customerEmail: this.userProvider.getEmail(),
            storeId: this.store.id,
            type: this.isBooking ? PaymentOrderType.BOOKING : PaymentOrderType.TAKE_AWAY,
            entityId: this.entityId,
            amount: this.takeAwayOpening.discountByCreditAmount,
        });
    }
    async payWithCard() {
        if (this.payMethod !== Enums.PaymentType.TARJETA)
            return this.swalProvider.showInfo(error.ERROR_SELECT_CARD, 'error');
        await this.checkCouponUse();
        let total =
            this.store && this.store.paymentProvider == PAYMENT_PROVIDER.GEOPAY ?
                this.takeAwayOpening.totalToPay :
                this.takeAwayOpening.totalToPay + this.surcharge;
        total = this.takeAwayOpening.paySurcharge ? total : 0;
        const modal = this.paymentProvider.getPaymentModal({
            amount: total,
            type: this.isBooking ?
                PaymentOrderType.BOOKING : PaymentOrderType.TAKE_AWAY,
            entityId: this.entityId,
            store: this.store,
            card: this.selectedCard,
            fingerPrint: this.fingerPrintSessionId,
            offerCupons: [this.takeAwayOpening.offerCupon || null],
            discountAmount: this.takeAwayOpening.discountAmmount,
        },
            (paymentId) => {
                this.loadingProvider.present();
                this.completeTakeAway(paymentId);
            },
            (e) => {
                this.store.isMarket ?
                    this.analyticsProvider.logEvent(Enums.LogEvents.REJECTED_PAYMENT_MARKET) :
                    this.analyticsProvider.logEvent(Enums.LogEvents.REJECTED_PAYMENT_TA);
                this.revertPayment(e);
            }
        );
        modal.present();
    }
    async revertPayment(msg) {
        await this.revertUsedCoupon();
        this.calculateTotalToPay();
        this.commonCodeProvider.buttonClickedFalse();
        this.showPaymentError(msg);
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
        if (this.cardsSub) this.cardsSub.unsubscribe();
    }
    blurEvent(ev) {
        if (ev) {
            this.platform.registerBackButtonAction(() => {
                if (this.nav.canGoBack()) {
                    this.store.isMarket ?
                        this.analyticsProvider.logEvent(Enums.LogEvents.BACK_MARKET) :
                        this.analyticsProvider.logEvent(Enums.LogEvents.BACK_TA);
                    this.nav.pop();
                }
            });
        }
    }
    async completeTakeAway(paymentId: number) {
        try {
            if (this.isBooking) {
                this.bookingProvider.addOrderToBooking(this.cart, this.bookingRef);
            }
            const time = this.generalProvider.serverTime;
            // TODO: que despues de insertar se agregue la orden. Ahi ya quedaría pronto el TA.
            const [incremental, orderNum, taOpening] = await Promise.all([
                this.generalProvider.getServerIncremental(),
                this.settingsProvider.getOrderNumberAndIncrease(),
                this.takeAwayProvider.registerTakeAwayOpening(
                    this.takeAwayOpening,
                    time
                ),
            ]);
            this.takeAwayOpening.id = taOpening.id;
            const orderType: Enums.orderType = !this.isBooking ?
                Enums.orderType.TakeAway :
                Enums.orderType.Reserva;
            this.takeAwayOpening = await this.orderProvider.addOrderTa({
                orderId: this.entityId,
                takeAwayOpening: this.takeAwayOpening,
                orderType: orderType,
                bookingId: this.bookingRef,
                bookingDate: this.bookingDate,
                guestComment: this.guestComment,
                incremental: incremental,
                time: time,
                orderNum: orderNum as string,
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

            this.store.isMarket ?
                this.analyticsProvider.logEvent(Enums.LogEvents.PURCHASE_SUCCESS_MARKET) :
                this.analyticsProvider.logEvent(Enums.LogEvents.PURCHASE_SUCCESS_TA);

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
                this.deliSoftProvider.sendOrderToDeliSoft1({
                    orderId: this.entityId,
                    type: !this.isBooking ?
                        this.marketPlace ?
                            Enums.orderType.Mercado :
                            Enums.orderType.TakeAway : Enums.orderType.Reserva,
                    storeId: this.store.id,
                });
            }
            if (this.icgSoftProvider.isIcgSoft(this.store)) {
                this.icgSoftProvider.sendOrderToIcg({
                    OrderId: this.entityId,
                    Status: Enums.IntegrationICG.PRONTO,
                    StoreAuxId: this.store.id,
                    cardType: this.selectedCard ? this.selectedCard.PaymentMethod.Name : Enums.IntegrationICG.MENOO,
                    orderNumber: orderNum
                });
            }
            this.user.didTakeAway = true;
            const coupons = this.userProvider.getCurrentUser().offerCupons;
            if (coupons) {
                this.user.offerCupons = coupons;
            }
            this.userProvider.update(this.user);
            this.commonCodeProvider.buttonClickedFalse();
            this.backToStart();
        } catch (e) {
            this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_COMPLETE_TA);
            await this.revertUsedCoupon();
            this.showPaymentError(error.ERROR_PAYMENT);
            this.logError('completeTakeAway', e);
        }
    }
    async finishTA() {
        this.store.isMarket ?
            this.analyticsProvider.logEvent(Enums.LogEvents.CONFIRM_PAYMENT_MARKET) :
            this.analyticsProvider.logEvent(Enums.LogEvents.CONFIRM_PAYMENT_TA);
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
                if (response) {
                    this.user = this.userProvider.getCurrentUser();
                    this.buy();
                }
            });
        }
    }
    buy() {
        this.commonCodeProvider.clickButtonCall(async () => {
            this.loadingProvider.present();
            if (this.takeAwayOpening.paySurcharge && this.totalToPay > 0) {
                if (this.cards && this.cards.length == 0) {
                    this.commonCodeProvider.buttonClickedFalse();
                    this.loadingProvider.dismiss();
                    await this.swalProvider.showCardAddError();
                    return this.callAddCardModal();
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
            this.recalculateHours();
            const checkTime = await this.checkTime();
            this.isBooking ?
                this.analyticsProvider.logEvent(Enums.LogEvents.CONFIRM_PREORDER) :
                this.marketPlace ?
                    this.analyticsProvider.logEvent(Enums.LogEvents.CONFIRM_PAYMENT_MARKET) :
                    this.analyticsProvider.logEvent(Enums.LogEvents.CONFIRM_PAYMENT_TA);
            if (this.isBooking || this.immediateTA || (this.orderHour && this.orderHour != '' && checkTime)) {
                this.takeAwayOpening.takeAwayHour = this.orderHour;
                this.takeAwayOpening.userName = this.user.name;
                this.takeAwayOpening.payMethod = this.payMethod;
                this.takeAwayOpening.storeLogoImage = this.store.logoImage;
                this.calculateTotalToPay();
                if (this.totalToPay > 0) {
                    this.takeAwayOpening.paySurcharge ? this.payWithCard() : this.payWithCouponOrCredit();
                } else {
                    this.payWithCouponOrCredit();
                }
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
        await this.nav.setRoot(PaymentResultPage, {
            paymentAccepted: true,
            cash: this.payMethod !== this.payMethods.TARJETA,
            store: this.store,
        });
        if (!this.user.didPromptRate) {
            this.appRateProvider.promptRate();
        }
    }
    /**
     * Get total available credit
     */
    async getAvailableCredit() {
        //this.totalAvailableCredit = await this.creditProvider.getTotal();
    }
    /**
     * set credit order
     * @param credit 
     * @returns 
     */
    async setCreditOrder() {
        try {
            if (this.takeAwayOpening.discountByCreditAmount) {
                this.unsetCreditOrder();
                return false;
            }
            this.loadingProvider.present();
            if (this.totalToPay >= this.totalAvailableCredit) {
                this.takeAwayOpening.discountByCreditAmount = this.totalAvailableCredit;
            } else {
                this.takeAwayOpening.discountByCreditAmount = this.totalToPay;
            }
            this.calculateTotalToPay();
            if (this.selectedCard) this.selectCreditCard();
            this.loadingProvider.dismiss();
            this.store.isMarket ?
                this.analyticsProvider.logEvent(Enums.LogEvents.ADD_CREDIT_MARKET) :
                this.analyticsProvider.logEvent(Enums.LogEvents.ADD_CREDIT_TA);
        } catch (error) {
            this.loadingProvider.dismiss();
            this.swalProvider.showInfo(error, 'error');
        }
    }
    /**
     * remove credit 
     */
    async unsetCreditOrder() {
        try {
            this.loadingProvider.present();
            this.takeAwayOpening.discountByCreditAmount = null;
            this.calculateTotalToPay();
            if (this.selectedCard) this.selectCreditCard();
            this.loadingProvider.dismiss();
            this.store.isMarket ?
                this.analyticsProvider.logEvent(Enums.LogEvents.REMOVE_CREDIT_MARKET) :
                this.analyticsProvider.logEvent(Enums.LogEvents.REMOVE_CREDIT_TA);
        } catch (error) {
            this.loadingProvider.dismiss();
            this.swalProvider.showInfo(error, 'error');
        }
    }
    /**
     * get all promo 
     */
    getPromoCodes() {
        const couponModal = this.modalCtrl.create(OfferPage, {
            fromCheckout: true,
            fromTA: true,
            storeId: this.store.id,
        });
        couponModal.onDidDismiss((coupon) => this.setPromoCode(coupon));
        couponModal.present();
    }
    /**
     * update coupon selected
     * @param coupon 
     * @returns 
     */
    async setPromoCode(coupon: OfferCupon) {
        if (!coupon) return;
        try {
            this.loadingProvider.present();
            this.takeAwayOpening.offerCupon = coupon;
            this.calculateTotalToPay();
            if (this.selectedCard) this.selectCreditCard();
            this.loadingProvider.dismiss();
            this.store.isMarket ?
                this.analyticsProvider.logEvent(Enums.LogEvents.ADD_COUPON_MARKET) :
                this.analyticsProvider.logEvent(Enums.LogEvents.ADD_COUPON_TA);
        } catch (error) {
            this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_ADD_COUPON_TA);
            this.loadingProvider.dismiss();
            this.swalProvider.showInfo(error, 'error');
        }
    }
    /**
     * remove coupon
     */
    async unsetPromoCode() {
        try {
            this.loadingProvider.present();
            this.takeAwayOpening.offerCupon = null;
            this.calculateTotalToPay();
            if (this.selectedCard) this.selectCreditCard();
            this.loadingProvider.dismiss();
            this.store.isMarket ?
                this.analyticsProvider.logEvent(Enums.LogEvents.REMOVE_COUPON_MARKET) :
                this.analyticsProvider.logEvent(Enums.LogEvents.REMOVE_COUPON_TA);
        } catch (error) {
            this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_REMOVE_COUPON_TA);
            this.loadingProvider.dismiss();
            this.swalProvider.showInfo(error, 'error');
        }
    }
    /**
     * show modal add credit card
     */
    async callAddCardModal() {
        const modal = this.paymentProvider.getAddCardModal(this.store);
        modal.onDidDismiss(() => {
            if (this.storage.get(Enums.Locals.ADD_CARD)) {
                this.loadingProvider.present();
                this.paymentProvider.getCards(this.store).then((cards) => {
                    this.cards = cards || [];
                    this.storage.clearItem(Enums.Locals.CREDIT_CARDS_GEO);
                    this.storage.clearItem(Enums.Locals.CREDIT_CARDS_MP);
                    setTimeout(() => {
                        this.storage.set(Enums.Locals.CREDIT_CARDS, JSON.stringify(this.cards));
                    }, TIMEOUT_LOADER_CARD);
                    this.loadingProvider.dismiss();
                    this.storage.clearItem(Enums.Locals.ADD_CARD)
                });
                this.selectedCard = undefined;
                this.paymentProvider.setCards(this.cards, this.store);
                this.commonCodeProvider.buttonClickedFalse();
            }
        });
        modal.present();
    }
    async addCard() {
        this.store.isMarket ?
            this.analyticsProvider.logEvent(Enums.LogEvents.ADD_CREDIT_CARD_MARKET) :
            this.analyticsProvider.logEvent(Enums.LogEvents.ADD_CREDIT_CARD_TA);
        if (!this.cards || !this.cards.length) {
            await this.swalProvider.showCardAddInfo();
        }
        this.callAddCardModal();
    }
    calculateTotalToPay() {

        this.resetTip();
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
        return new Promise<any>(async (resolve, reject) => {
            if (this.isBooking) {
                return resolve(true);
            }
            this.errorText = '';
            const time = this.commonCodeProvider.checkTaTime(
                this.generalProvider.serverTime,
                this.store,
                this.orderHour
            );
            if (!time.result) {
                await this.loadingProvider.dismiss();
                this.errorText = time.message;
            }
            resolve(time.result);
        });
    }
    generateHourValues(startTime) {
        let getHourNum = Number(startTime.split(':')[0]);
        this.hourValues = [];
        let i = moment().tz(TIME_ZONE).day();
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
    /**
     * delete Card Geopay
     * @param card 
     */
    async deleteCard(card: Card) {
        const swal = await this.swalProvider.showGeneric({
            title: `¿Seguro de eliminar la tarjeta ${this.paymentProvider.getCardNumber(card)}?`,
            type: 'warning',
            options: {
                showCancelButton: true,
                confirmButtonText: 'eliminar tarjeta',
                cancelButtonText: 'volver',
                allowOutsideClick: false,
                allowEscapeKey: false,
            },
        });
        if (!swal.value) return false;
        this.cards = this.cards.filter((item) => {
            if (item.Id != card.Id) {
                return item;
            }
        });
        try {
            this.storage.set(Enums.Locals.CREDIT_CARDS, JSON.stringify(this.cards));

            this.store.isMarket ?
                this.analyticsProvider.logEvent(Enums.LogEvents.DELETE_CREDIT_CARD_MARKET) :
                this.analyticsProvider.logEvent(Enums.LogEvents.DELETE_CREDIT_CARD_TA);

            await this.paymentProvider.deleteCardConfirm(card, this.store);
        } catch (e) {
            this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_DELETE_CREDIT_CARD_TA);
        }
        this.loadingProvider.dismiss();
    }
    async selectCreditCard() {
        try {
            this.store.isMarket ?
                this.analyticsProvider.logEvent(Enums.LogEvents.SELECT_CREDIT_CARD_MARKET) :
                this.analyticsProvider.logEvent(Enums.LogEvents.SELECT_CREDIT_CARD_TA);
            this.loadingProvider.present();
            this.loadingDiscounts = true;
            this.discounts = await this.paymentProvider.getDiscounts(
                this.takeAwayOpening.totalToPay,
                this.selectedCard.FirstSixDigits,
                this.store.id
            );

        } catch (error) {
            this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_GET_DISCOUNTS_TA);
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
            this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_CHECK_USED_COUPON_TA);
            this.logError('checkCouponUse', e);
            this.takeAwayOpening.offerCupon = null;
            return this.calculateTotalToPay();
        }
    }
    async revertUsedCoupon() {
        try {
            if (!this.takeAwayOpening.offerCupon) return;
            this.loadingProvider.present();
            await this.offerCuponProvider.transactionCouponUpdate({
                coupon: this.takeAwayOpening.offerCupon,
                action: Enums.UpdateType.REMOVE,
                takeAwayOpening: this.takeAwayOpening,
            });
        } catch (e) {
            this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_REVERT_USED_COUPON_TA);
            this.logError('revertUsedCoupon', e);
        }
    }
    /**
     * show payment error
     * @param msg 
     */
    showPaymentError(msg) {
        this.loadingProvider.dismiss();
        this.events.publish('closeCashSwal');
        this.modalCtrl
            .create(PaymentResultPage, {
                paymentAccepted: false,
                error: msg,
                cash: !this.takeAwayOpening.paySurcharge,
            })
            .present({
                animate: false
            });
    }
    /**
     * log error
     * @param method 
     * @param e 
     */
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

    showCustomTip() {
        this.hideTip = false;
        this.customTip();
    }
    fixedTip(tip: number) {
        this.hideTip = true;
        this.setTip(tip, Enums.tipType.PERCENT);
    }
    customTip() {
        setTimeout(() => {
            this.setTip(Number(this.propinaCustom), Enums.tipType.VALUE);
        }, 500);
    }
    async setTip(tip: number, tipType: Enums.tipType) {
        if (!tip) {
            tip = 0;
        }
        if (this.hideTip) {
            this.tabTip = String(tip);
        } else {
            this.tabTip = 'none';
        }
        if (this.propina !== tip || this.tipoPropina !== tipType) {
            this.propina = tip;
            this.tipoPropina = tipType;
            await this.calculateTotalToPay();
        }
    }

    validateNum() {
        if (this.propinaCustom) {
            let regexResult = new RegExp(/[0-9]/).test(this.propinaCustom);
            if (!regexResult) {
                this.propinaCustom = 0;
                this.swalProvider.showInfo(error.INVALID_TIP, 'error');
                return false;
            } else {
                this.propinaCustom = Math.abs(this.propinaCustom);
            }
            this.customTip();
        }
        return true;
    }

    resetTip() {
        if (this.tipoPropina === Enums.tipType.PERCENT) {
            this.takeAwayOpening.tipAmount = null;
            this.takeAwayOpening.tipPercentage = this.propina;
        } else {
            this.takeAwayOpening.tipPercentage = null;
            this.takeAwayOpening.tipAmount =
                this.commonCodeProvider.roundNumberTwoDecimals(Number(this.propina));
        }
    }
}