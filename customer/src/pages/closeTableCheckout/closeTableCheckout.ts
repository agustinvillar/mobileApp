import { SettingsProvider } from './../../providers/settings/settings';
import { PaymentOrderType, PaymentType } from './../../providers/enums';
import { Store, PAYMENT_PROVIDER } from './../../models/store';
import { PaymentProvider } from './../../providers/payment/payment';
import { LoadingProvider } from './../../providers/loading/loading';
import { Component, ViewChild } from '@angular/core';
import {
    NavController,
    NavParams,
    ModalController,
    Platform,
    Select,
    Modal,
    Events,
} from 'ionic-angular';
import { HomePage } from '../home/home';
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';
import { TableProvider } from '../../providers/table/table';
import { CartProvider } from '../../providers/cart/cart';
import { TableOpening } from '../../models/tableOpening';
import { ToastController } from 'ionic-angular';
import { OfferPage } from '../offer/offer';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { StoreProvider } from '../../providers/store/store';
import { OrderProvider } from '../../providers/order/order';
import { LogProvider } from '../../providers/log/log';
import { GeneralProvider } from '../../providers/API/general/general';
import { Order } from '../../models/order';
import * as Enums from '../../providers/enums';
import { ErrorLog } from '../../models/ErrorLog';
import { SwalProvider } from '../../providers/swal/swal';
import { Card } from '../../models/card';
import { AdminNotificationBadgesProvider } from '../../providers/adminNotificationBadges/adminNotificationBadges';
import { NotificationUserProvider } from '../../providers/notificationUser/notificationUser';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { SRIntegrationProvider } from '../../providers/SRIntegration/SRIntegration';
import { Bookings } from '../../models/bookings';
import { BookingProvider } from '../../providers/booking/booking';
import { ModalPayForAllPage } from '../modal-pay-for-all/modal-pay-for-all';
import {
    ERROR_PAY_FOR_ALL_NAVIGATION_TITLE,
    ERROR_PAY_FOR_ALL_NAVIGATION_QUESTION,
    MSG_PAY_FOR_ALL_NEW_TABLE_JOINED,
    INVALID_TIP,
    ERROR_SELECT_PAYMENT_METHOD,
    ERROR_SELECT_CARD,
    ERROR_TRY_AGAIN,
    ERROR_PAYMENT
} from '../../providers/errors';
import { Subscription } from 'rxjs';
import { ApprateProvider } from '../../providers/apprate/apprate';
import { NotificationProvider } from '../../providers/notification/notification';
import { OfferCuponProvider } from '../../providers/offerCupon/offerCupon';
import { OfferCupon } from '../../models/offerCupon';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import Swal from 'sweetalert2';
import { PaymentResultPage } from '../paymentResult/paymentResult';
import { CreditCardProvider } from '../../providers/creditCards/creditCards';
import { PricesProvider } from '../../providers/prices/prices';
import { UserCreditsProvider } from '../../providers/userCredits/userCredits';

@Component({
    selector: 'page-closeTableCheckout',
    templateUrl: 'closeTableCheckout.html',
})
export class CloseTableCheckoutPage {
    readonly DEFAULT_TIP: number = 10;
    get paymentProviderEnum() {
        return PAYMENT_PROVIDER;
    }
    get paymentMethod() {
        return PaymentType;
    }
    @ViewChild('selectPayMethod') select: Select;
    isEditing = false;
    address: any;
    store: Store;
    user: User;
    tableOpening: TableOpening;
    tableFamily: TableOpeningFamily;
    ordersTaken: Array<Order>;
    host: boolean;
    hideDetail: boolean = true;
    hideRUT: boolean = true;
    hideTip: boolean = true;
    payMethod: Enums.PaymentType = Enums.PaymentType.EFECTIVO;
    payMethods = Enums.PaymentType;
    tiposPropina = Enums.tipType;
    propina: any = 0;
    propinaCustom: any = '';
    tipoPropina: Enums.tipType = Enums.tipType.PERCENT;
    rut: string;
    culteryPrice: number = 0;
    booking: Bookings;
    cards: Card[] = [];
    selectedCard: Card;
    storeSubscription: Subscription;
    tableSubscription: Subscription;
    orderSubscription: Subscription;
    subscribeAllOrders: Subscription;
    disableBackButton: boolean = false;
    fingerPrintSessionId: string;
    notificationSubscription: Subscription;
    prevOrders: Array<Order>;
    allOtherOrders: Array<Order>;
    surcharge: number;
    surchargeEnabled: boolean;
    payAllOrders ? : Array<Order>= [];
    canPayForAll: boolean = false;
    prevFamily: TableOpeningFamily;
    totalToPay: number = 0;
    totalAvailableCredit: number = 0;
    subtotal: number = 0;
    listenToSubscription: boolean = true;
    famOrders: any;
    paymentCoupons: OfferCupon[] = [];
    offerPageModal: Modal;
    canLeave: boolean = false;
    calculatingTotal: boolean = false;
    cardsSub: Subscription;
    tabTip: string = '0';
    payWithCard: boolean = false;
    public loadingCards: boolean = true;
    constructor(
        public nav: NavController,
        public navParasm: NavParams,
        public userProvider: UserProvider,
        public tableProvider: TableProvider,
        public cartProvider: CartProvider,
        public toastCtrl: ToastController,
        public modalCtrl: ModalController,
        public orderProvider: OrderProvider,
        private storeProvider: StoreProvider,
        private loading: LoadingProvider,
        private swalProvider: SwalProvider,
        public generalProvider: GeneralProvider,
        public logProvider: LogProvider,
        private platform: Platform,
        private paymentProvider: PaymentProvider,
        private loadingProvider: LoadingProvider,
        public adminNotificationBadgesProvider: AdminNotificationBadgesProvider,
        public notificationUserProvider: NotificationUserProvider,
        public commonCodeProvider: CommonCodeProvider,
        public bookingProvider: BookingProvider,
        public srIntegrationProvider: SRIntegrationProvider,
        private settingsProvider: SettingsProvider,
        private appRateProvider: ApprateProvider,
        public notificationProvider: NotificationProvider,
        public offerCuponProvider: OfferCuponProvider,
        public creditProvider: UserCreditsProvider,
        public analyticsProvider: AnalyticsProvider,
        public events: Events,
        public creditCard: CreditCardProvider,
        public priceServ: PricesProvider,
    ) {
        this.surchargeEnabled = this.settingsProvider.getSurchargeEnabled();
        this.surcharge = this.settingsProvider.getSurcharge();

        this.analyticsProvider.trackPage('CheckoutTablePage');
      
    }
    async ionViewDidEnter() {
        this.canLeave = false;
        await this.loadingProvider.present();
        let storeId;
        this.store = this.navParasm.get('store');
        if (this.store) {
            storeId = this.store.id;
        }
        this.getCards();
        //this.getAvailableCredit();
        this.onChangePaymentMethod();
        this.user = this.userProvider.getCurrentUser();
        this.tableSubscription =
            this.tableProvider.tableOpeningFamilySubject.subscribe(async (res) => {
                this.tableFamily = res;
                if (!this.tableOpening || !this.tableOpening.isPayingFlow) {
                    this.tableOpening = this.tableProvider.getCurrentTableOpening();
                }
                if (this.listenToSubscription) {
                    if (this.tableFamily)
                        this.prevFamily = this.commonCodeProvider.cloneObject(
                            this.tableFamily
                        );
                    this.tableFamily = res;
                    this.tableOpening = this.tableProvider.getCurrentTableOpening();
                    if (
                        this.offerPageModal &&
                        this.tableOpening.paidByOther &&
                        !this.tableFamily.closed
                    ) {
                        this.offerPageModal.dismiss();
                    }
                    if (
                        !this.tableFamily.closed &&
                        !this.tableOpening.closed &&
                        !this.tableOpening.isPayingFlow
                    ) {
                        await this.getOrders();
                        this.checkIfSomeoneJoinedPayForAll();
                        this.calculateTotalToPay();
                        if (
                            this.tableOpening.payingForAll &&
                            !this.tableOpening.paidByOther
                        ) {
                            await this.loadingProvider.dismiss();
                        }
                        this.hideLoader();
                        this.checkIfIcanStillPay();
                        this.rut = '';
                        if (
                            this.store &&
                            this.store.cutlery &&
                            this.store.culteryPrice>0
                        ) {
                            this.culteryPrice = Number(this.store.culteryPrice);
                            this.tableFamily.culteryPricePerHead = this.culteryPrice;
                        }
                    }
                    if (this.tableOpening.cashPaymentConfirmed) {
                        this.showPaymentSuccess();
                    }
                }
            });
        if (this.tableOpening.confirmationCash) {
            this.disableBackButton = true;
            await this.cancelCash();
        } else {
            this.swalProvider.cancelCash();
        }
        if (this.subscribeAllOrders) this.subscribeAllOrders.unsubscribe();
        this.subscribeAllOrders = this.orderProvider.ordersSubject.subscribe(
            async (res) => {
                if (this.listenToSubscription) {
                    await this.getOrders();
                    if (this.prevOrders) {
                        let prevCancAmount = this.prevOrders.filter((or) => {
                            return or.status == Enums.orderStatus.Cancelado;
                        }).length;
                        let nowCancAmount = this.tableOpening.orders.filter((or) => {
                            return or.status == Enums.orderStatus.Cancelado;
                        }).length;
                        if (
                            prevCancAmount != nowCancAmount &&
                            this.tableOpening.orders.length == nowCancAmount
                        ) {
                            this.nav.pop();
                            this.hideLoader();
                        } else {
                            await this.calculateTotalToPay();
                            this.hideLoader();
                        }
                    } else {
                        this.prevOrders = this.commonCodeProvider.cloneArray(
                            this.tableOpening.orders
                        );
                        await this.calculateTotalToPay();
                        this.hideLoader();
                    }
                }
            }
        );
        this.notificationSubscription = this.notificationUserProvider
            .getUserNotifications()
            .subscribe(async (res) => {
                let notis: any = res;
                for (let noti of notis) {
                    if (noti.from === 'cash') {
                        this.showPaymentError(ERROR_PAYMENT);
                        this.notificationUserProvider.deleteNotification(noti);
                    }
                }
            });
        this.storeSubscription = this.storeProvider.storesSubject.subscribe(
            (res) => {
                if (this.listenToSubscription) {
                    let restoExist = res.find((sto) => {
                        return sto.id == storeId;
                    });
                    if (restoExist && !restoExist.isEditing) {
                        this.store = restoExist;
                        if (restoExist.cutlery) {
                            this.culteryPrice = restoExist.culteryPrice;
                            this.tableFamily.culteryPricePerHead = this.culteryPrice;
                        }
                        this.calculateTotalToPay();
                        if (this.store.paymentProvider == PAYMENT_PROVIDER.GEOPAY) {
                            this.cardsSub = this.paymentProvider.userCardsSubject.subscribe(
                                (cards) => {
                                    const cardStillExists = this.selectedCard ?
                                        cards.filter((card) => {
                                            card.Id == this.selectedCard.Id;
                                        }) :
                                        false;
                                    if (!cardStillExists) this.cards = cards;
                                }
                            );
                        }
                    }
                }
            }
        );
        this.platform.registerBackButtonAction(() => {
            if (!this.disableBackButton) {
                if (this.nav.canGoBack()) {
                    if (this.tableOpening.payingForAll) {
                        this.swalBackNavigationCancelPayForAll();
                    } else {
                        this.nav.pop();
                    }
                }
            }
        });
    }
    async getCards() {
        this.cards = await this.paymentProvider.getCards(this.store);
        this.loadingCards= false;
    }
    async getOrders() {
        if (this.tableFamily) {
            this.famOrders = await this.orderProvider.getAllFamilyOrdersQuery(
                this.tableFamily.id
            );
            this.orderProvider.loadOrdersFamily(this.tableFamily, this.famOrders);
            this.payAllOrders = this.orderProvider.filterPayForAllOrders(
                this.famOrders,
                this.tableFamily,
                this.tableOpening
            );
            this.allOtherOrders = this.orderProvider.filterOtherPeopleOrders(
                this.tableFamily,
                this.tableOpening
            );
        }
    }
    checkIfSomeoneJoinedPayForAll() {
        let name;
        if (this.prevFamily && this.tableOpening.payingForAll) {
            this.prevFamily.tableOpenings.forEach((oldTo) => {
                this.tableFamily.tableOpenings.forEach((newTo) => {
                    if (oldTo.id == newTo.id && newTo.id != this.tableOpening) {
                        if (
                            oldTo.isPayingFlow &&
                            !newTo.isPayingFlow &&
                            oldTo.isPayingFlow != newTo.isPayingFlow &&
                            !newTo.closed
                        ) {
                            name = newTo.userName;
                        }
                        if (
                            oldTo.confirmationCash &&
                            !oldTo.cashPaymentConfirmed &&
                            !newTo.confirmationCash &&
                            !newTo.cashPaymentConfirmed
                        ) {
                            name = newTo.userName;
                        }
                    }
                });
            });
            if (name) {
                this.swalProvider.showInfo(
                    MSG_PAY_FOR_ALL_NEW_TABLE_JOINED + name,
                    'info'
                );
            }
        }
    }
    checkIfIcanStillPay() {
        this.canPayForAll = false;
        for (let to of this.tableFamily.tableOpenings) {
            if (to.id != this.tableOpening.id)
                this.canPayForAll =
                this.canPayForAll ||
                (!to.closed && !to.confirmationCash && !to.isPayingFlow);
        }
        if (this.tableOpening.payingForAll && !this.canPayForAll) {
            this.tableProvider.transactionPayAll(this.tableOpening, false);
        }
    }
    validateNum() {
        if (this.propinaCustom && this.payMethod === Enums.PaymentType.TARJETA) {
            let regexResult = new RegExp(/[0-9]/).test(this.propinaCustom);
            if (!regexResult) {
                this.propinaCustom = 0;
                this.swalProvider.showInfo(INVALID_TIP, 'error');
                return false;
            } else {
                this.propinaCustom = Math.abs(this.propinaCustom);
            }
            this.customTip();
        }
        return true;
    }
    payAmount() {
        return this.store.paymentProvider == PAYMENT_PROVIDER.MERCADO_PAGO ?
            this.tableOpening.totalToPay +
            this.tableOpening.propina +
            this.surcharge :
            this.tableOpening.totalToPay + this.tableOpening.propina;
    }
    async paymentFlowStart() {
        this.tableOpening.isPayingFlow = true;
        this.stopListeningToSubscription();
        await this.tableProvider.transactionIsOnPayPage(this.tableOpening, true);
        if (this.tableOpening.offerCupon ||
            (this.tableOpening.payingForAll && this.tableFamily.offerCupon)
        ) {
            this.paymentCoupons.push(this.tableFamily.offerCupon);
        }
    }
    /**
     * the payment has been rejected
     */
    paymentDeclined(msg) {
        this.resumeListeningToSubscription();
        this.tableProvider.transactionIsOnPayPage(this.tableOpening, false);
        this.commonCodeProvider.buttonClickedFalse();
        this.showPaymentError(msg);
    }
    /**
     * Payment has been approved
     * @param paymentId 
     */
    async paymentApproved(paymentId: number) {
        this.commonCodeProvider.buttonClickedFalse();
        this.notificationProvider.addSoundNotification(
            this.store.id,
            Enums.SoundNotificationType.PAYMENT_RECIEVED,
            null,
            null
        );
        await this.executeCloseTableTransaction(paymentId);
    }
    /**
     * The order is not paid
     */
    async zeroPayment() {
        try {
            await this.loadingProvider.present();
            await this.paymentFlowStart();
            let paymentId;

            if ((this.tableOpening.offerCupon || 
                this.tableOpening.discountByCreditAmount) &&
                this.tableOpening.discountAmmount>0) {

                if (this.tableOpening.discountByCouponAmount) {
                    paymentId = await this.paymentProvider.payWithCoupon({
                        storeId: this.store.id,
                        type: PaymentOrderType.TABLE_OPENING,
                        entity: this.tableOpening.id,
                        offerCupons: this.paymentCoupons,
                        discountAmount: this.tableOpening.discountByCouponAmount,
                    });
                    this.analyticsProvider.logEvent(
                        'mn_SuccessPayCoupon',
                        'CLOSE_TABLE_CHECKOUT'
                    );
                } else {
                    paymentId = await this.applyCredit();
                    this.analyticsProvider.logEvent(
                        'mn_SuccessPayCredit',
                        'CLOSE_TABLE_CHECKOUT'
                    );
                }
            } else if (
                this.tableProvider.zeroOrdersPayment(
                    this.tableOpening,
                    this.tableFamily
                )
            ) {
                paymentId = await this.paymentProvider.payExtraZeroOrder(
                    this.tableFamily.id,
                    this.tableOpening.id
                );
            } else {
                throw 'ZERO_PAYMENT_ERROR';
            }
            this.paymentApproved(paymentId);

        } catch (e) {
            this.loadingProvider.dismiss();
            this.analyticsProvider.logEvent(
                'err_zeroPaymentErrorCloseTable',
                'CLOSE_TABLE_CHECKOUT'
            );
            if (e === 'ZERO_PAYMENT_ERROR') throw e;
            this.swalProvider.showInfo(ERROR_TRY_AGAIN, 'error');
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
            type: PaymentOrderType.TABLE_OPENING,
            entityId: this.tableOpening.id,
            amount: this.tableOpening.discountByCreditAmount,
        });
    }
    /**
     * Pay with credit card
     */
    async payWithCreditCard() {
        this.loadingProvider.present();
        await this.paymentFlowStart();
        this.analyticsProvider.logEvent(
            'mn_tableFinishPaymentCard',
            'CLOSE_TABLE_CHECKOUT'
        );
        const modal = this.paymentProvider.getPaymentModal({
                amount: this.payAmount(),
                type: PaymentOrderType.TABLE_OPENING,
                entityId: this.tableOpening.id,
                store: this.store,
                card: this.selectedCard,
                service: this.tableOpening.propina,
                fingerPrint: this.fingerPrintSessionId,
                offerCupons: this.paymentCoupons,
                discountCreditAmount: 0,
                discountAmount: this.getTotalDiscountOrder(),
            },
            (paymentId) => {
                this.analyticsProvider.logEvent(
                    'mn_purchased',
                    'CLOSE_TABLE_CHECKOUT'
                );
                if (this.tableOpening.discountByCreditAmount) {
                    this.applyCredit().then(() => {
                        this.analyticsProvider.logEvent(
                            'mn_SuccessPayCredit',
                            'CLOSE_TABLE_CHECKOUT'
                        );
                    });
                }
                this.paymentApproved(paymentId);
            },
            (err) => {
                this.loadingProvider.dismiss();
                this.analyticsProvider.logEvent('mn_rejectedPayment', 'CLOSE_TABLE_CHECKOUT');
                this.paymentDeclined(err);
            }
        );
        modal.present();
    }
    /**
     * Pay with cash or pos
     * @param isPOS 
     */
    async payWithCash(isPOS ? : boolean) {
        this.disableBackButton = true;
        this.stopListeningToSubscription();
        this.analyticsProvider.logEvent(
            'mn_purchase',
            'CLOSE_TABLE_CHECKOUT'
        );
        await this.tableProvider.transactionConfirmationCash(
            this.tableOpening,
            this.famOrders,
            isPOS
        );
        this.commonCodeProvider.buttonClickedFalse();
        if (!this.tableOpening.confirmationCash) {
            this.resumeListeningToSubscription();
            this.analyticsProvider.logEvent(
                'mn_rejectedPayment',
                'CLOSE_TABLE_CHECKOUT'
            );
        } else
            this.analyticsProvider.logEvent(
                'mn_purchase',
                'CLOSE_TABLE_CHECKOUT'
            );
    }
    async executeCloseTableTransaction(paymentId) {
        this.orderProvider.batchSendPendingToServed(
            this.tableOpening.payingForAll ?
            this.payAllOrders :
            this.tableOpening.orders
        );
        try {
            const tableFamily = await this.tableProvider.transactionCloseTableOpening(
                paymentId,
                this.tableOpening,
                this.famOrders,
                this.tableOpening.payingForAll
            );
            if (this.tableOpening.payingForAll)
                this.tableOpening.orders = this.payAllOrders;
            if (this.store) {
                this.tableOpening.storeLogoImage = this.store.logoImage;
            }
            if (this.tableOpening.payingForAll)
                this.tableOpening.orders = this.payAllOrders;
            this.paymentProvider.add({
                user: this.user,
                tableOpening: this.tableOpening,
                tableOpeningFamily: tableFamily,
                rut: this.rut,
                paymentId: paymentId,
            });
            this.srIntegrationProvider.checkSoftRestCCPayment({
                store: this.store,
                tableOpening: this.tableOpening,
                tableFamily: tableFamily,
                paymentId: paymentId,
            });
            this.adminNotificationBadgesProvider.addNotificationTableActivity(
                this.tableFamily.storeId
            );
            this.showPaymentSuccess();
            this.tableProvider.closedTablePush(this.tableOpening, false, paymentId);
        } catch (e) {
            this.analyticsProvider.logEvent(
                'err_closeTableTransaction',
                'CLOSE_TABLE_CHECKOUT'
            );
            this.logError(e, 'executeCloseTableTransaction L186', paymentId);
            this.resumeListeningToSubscription();
        }
    }
    toggleDetail() {
        this.hideDetail = !this.hideDetail;
    }
    toggleRUT() {
        this.hideRUT = !this.hideRUT;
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
    validateCards() {
        if (
            this.cards &&
            this.payMethod == Enums.PaymentType.TARJETA &&
            this.cards.length == 0
        ) {
            this.swalAddCard();
            return false;
        }
        if (
            this.payMethod == PaymentType.TARJETA &&
            this.store &&
            this.store.paymentProvider == PAYMENT_PROVIDER.GEOPAY &&
            !this.selectedCard
        ) {
            this.swalProvider.showInfo(ERROR_SELECT_CARD, 'error');
            return false;
        }
        return true;
    }
    async closeTable() {
        this.commonCodeProvider.clickButtonCall(async () => {
            try {
                this.analyticsProvider.logEvent(
                    'mn_confirmPaymentTA',
                    'CLOSE_TABLE_CHECKOUT'
                );
                if (!this.validate()) throw 'VALIDATION_FAILED';
                this.cartProvider.clearCart();
                if (this.totalToPay === 0) return this.zeroPayment();
                switch (this.payMethod) {
                    case Enums.PaymentType.EFECTIVO:
                        this.payWithCash(false);
                        await this.cancelCash();
                        break;
                    case Enums.PaymentType.TARJETA:
                        await this.loading.present();
                        this.tableOpening.payMethod = this.payMethod.toString();
                        this.hideDetail = true;
                        this.payWithCreditCard();
                        break;
                    case Enums.PaymentType.POS:
                        this.payWithCash(true);
                        await this.cancelCash();
                        break;
                    default:
                        break;
                }
            } catch (e) {
                this.loadingProvider.dismiss();
                this.commonCodeProvider.buttonClickedFalse();
                if (e != 'VALIDATION_FAILED') {
                    this.analyticsProvider.logEvent(
                        'err_closeTableValidation',
                        'CLOSE_TABLE_CHECKOUT'
                    );
                    this.swalProvider.showInfo(ERROR_TRY_AGAIN, 'error');
                }
                if (e) {
                    this.logError(e, 'closeTable CT493', this.tableOpening);
                    this.analyticsProvider.logEvent(
                        'err_closeTable',
                        'CLOSE_TABLE_CHECKOUT'
                    );
                }
            }
        });
    }
    async cancelCash() {
        const cancelSwalCash = await this.swalProvider.showCashSwal();
        if (cancelSwalCash.dismiss == Swal.DismissReason.cancel) {
            this.swalProvider.cancelCash();
            const cashConfirmation = await this.storeProvider.getCashConfirmation(
                this.store.id,
                this.tableFamily.id
            );
            await this.tableProvider.transactionRejectCash(
                this.tableOpening,
                this.tableFamily,
                cashConfirmation
            );
        }
    }
    validate(): boolean {
        if (this.totalToPay === 0) return true;
        if (!this.validateCards()) return false;
        if (this.propina.length == 0 || this.propina == undefined) {
            this.swalProvider.showInfo(INVALID_TIP, 'error');
            this.commonCodeProvider.buttonClickedFalse();
            this.hideLoader();
            return false;
        }
        if (this.payMethod == undefined) {
            this.swalSelectPaymentMethod();
            this.hideLoader();
            this.commonCodeProvider.buttonClickedFalse();
            return false;
        }
        return true;
    }
    backToStart() {
        this.nav.push(HomePage);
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
            if (this.tableOpening.discountByCreditAmount) {
                this.unsetCreditOrder();
                return false;
            }
            this.loadingProvider.present();
            if (this.totalToPay >= this.totalAvailableCredit) {
                this.tableOpening.discountByCreditAmount = this.totalAvailableCredit;
            } else {
                this.tableOpening.discountByCreditAmount = this.totalToPay;
            }
            this.calculateTotalToPay();
            if (this.selectedCard) this.selectCreditCard();
            this.loadingProvider.dismiss();
            this.analyticsProvider.logEvent(
                'mn_addCredit',
                'CLOSE_TABLE_CHECKOUT'
            );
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
            await this.loadingProvider.present();
            this.tableOpening.discountByCreditAmount = null;
            await this.calculateTotalToPay();
            await this.loadingProvider.dismiss();
            this.analyticsProvider.logEvent(
                'mn_removeCredit',
                'CLOSE_TABLE_CHECKOUT'
            );
        } catch (error) {
            this.analyticsProvider.logEvent(
                'err_creditTA',
                'PAY_TA_CHECKOUT'
            );
            this.loadingProvider.dismiss();
            this.swalProvider.showInfo(error, 'error');
        }
    }
    /**
     * get all coupon
     */
    getPromoCodes() {
        this.analyticsProvider.logEvent('mn_addCoupon', 'CLOSE_TABLE_CHECKOUT');
        this.offerPageModal = this.modalCtrl.create(OfferPage, {
            fromCheckout: true,
            storeId: this.store.id,
        });
        this.offerPageModal.onDidDismiss((data) => {
            this.setPromoCode(data);
        });
        this.offerPageModal.present();
    }
    /**
     * update coupon
     */
    async setPromoCode(coupon: OfferCupon) {
        if (!coupon) return;
        try {
            await this.loadingProvider.present();
            await this.offerCuponProvider.transactionCouponUpdate({
                coupon: coupon,
                action: Enums.UpdateType.ADD,
                tableOpening: this.tableOpening,
            });
            await this.calculateTotalToPay();
            await this.loadingProvider.dismiss();
            this.analyticsProvider.logEvent(
                'mn_addCoupon',
                'CLOSE_TABLE_CHECKOUT'
            );
        } catch (e) {
            this.analyticsProvider.logEvent('err_setPromoCode', 'CLOSE_TABLE_CHECKOUT');
            await this.loadingProvider.dismiss();
            e.error && e.error.Message ?
                this.swalProvider.showInfo(e.error.Message, 'error') :
                this.swalProvider.showInfo(e, 'error');
        }
    }
    /**
     * remove coupon 
     */
    async unsetPromoCode() {
        try {
            await this.loadingProvider.present();
            await this.offerCuponProvider.transactionCouponUpdate({
                coupon: this.tableOpening.offerCupon,
                action: Enums.UpdateType.REMOVE,
                tableOpening: this.tableOpening,
            });
            await this.calculateTotalToPay();
            await this.loadingProvider.dismiss();
            this.analyticsProvider.logEvent(
                'mn_removeCoupon',
                'CLOSE_TABLE_CHECKOUT'
            );
        } catch (error) {
            this.analyticsProvider.logEvent(
                'err_unsetPromoCode',
                'CLOSE_TABLE_CHECKOUT'
            );
            await this.loadingProvider.dismiss();
            this.swalProvider.showInfo(ERROR_TRY_AGAIN, 'error');
        }
    }
    /**
     * get total discounts
     * @returns 
     */
    getTotalDiscountOrder() {
        let total = 0
        if ((this.tableOpening.offerCupon || this.tableOpening.discountByCreditAmount) ||
            (this.tableOpening.payingForAll && this.tableFamily.offerCupon) ||
            (this.tableOpening.payingForAll && this.tableFamily.discountByCreditAmount)
        ) {
            total = this.tableFamily.discountAmmount ? this.tableFamily.discountAmmount : this.tableOpening.discountAmmount;
        }
        return total;
    }
    /**
     * cacultate total order
     * @returns 
     */
    async calculateTotalToPay() {
        try {
            if (!this.tableOpening || this.tableOpening.closed || !this.tableFamily)
                return;
            // if it's calculatingTotal wait to finish
            if (this.calculatingTotal)
                return setTimeout(() => this.calculateTotalToPay(), 100);
            await this.loadingProvider.present();
            this.calculatingTotal = true;
            this.resetTableOpeningTip();
            this.tableOpening.surcharge =
                this.payMethod == Enums.PaymentType.TARJETA ? this.surcharge : 0;
            const data = {
                tableFamily: this.tableFamily,
                tableOpening: this.tableOpening,
                store: this.store,
                payMethod: this.payMethod,
                selectedCard: this.selectedCard,
            };
            this.subtotal = this.tableProvider.getItemsAmount(this.tableOpening);
            this.totalToPay = this.tableOpening.payingForAll ?
                await this.tableProvider.calculatePayingForAllTotal(data) :
                await this.tableProvider.calculateTableTotal(data);
            this.calculatingTotal = false;
        } catch (e) {
            this.analyticsProvider.logEvent('err_calculateTotalToPay', 'CLOSE_TABLE_CHECKOUT');
            this.swalProvider.showInfo(ERROR_TRY_AGAIN, 'error');
            if (e) this.logError(e, 'calculateTotalToPay CTP124', this.tableOpening);
            await this.nav.pop();
        }
        await this.hideLoader();
    }
    ionViewCanLeave() {
        if (
            !this.tableOpening.closed &&
            !this.canLeave &&
            this.tableOpening.payingForAll
        ) {
            this.swalBackNavigationCancelPayForAll();
            return false;
        }
        return true;
    }
    async payForAll() {
        if (!this.tableOpening.payingForAll) {
            let modal = this.modalCtrl.create(ModalPayForAllPage, {
                tableOpeningFamily: this.tableFamily,
                tableOpening: this.tableOpening,
            });
            modal.onDidDismiss((data) => {
                this.payMethod = null;
                this.selectedCard = null;
                if (data) this.calculateTotalToPay();
            });
            modal.present();
        } else {
            await this.loadingProvider.present();
            this.tableProvider
                .transactionPayAll(this.tableOpening, false)
                .then(async () => {
                    this.payMethod = null;
                    this.selectedCard = null;
                    this.tableOpening.payingForAll = false;
                    this.calculateTotalToPay();
                });
        }
    }
    ionViewDidLeave() {
        if (this.storeSubscription) this.storeSubscription.unsubscribe();
        this.storeSubscription = null;
        if (this.tableSubscription) this.tableSubscription.unsubscribe();
        this.tableSubscription = null;
        if (this.orderSubscription) this.orderSubscription.unsubscribe();
        this.orderSubscription = null;
        if (this.subscribeAllOrders) this.subscribeAllOrders.unsubscribe();
        if (this.notificationSubscription)
            this.notificationSubscription.unsubscribe();
        this.notificationSubscription = null;
        if (this.cardsSub) this.cardsSub.unsubscribe();
        this.hideLoader();
    }
    async hideLoader() {
        if (
            !this.tableOpening.paidByOther &&
            (!this.tableOpening.confirmationCash ||
                !(
                    this.tableOpening.confirmationCash &&
                    !this.tableOpening.cashPaymentConfirmed
                ))
        ) {
            await this.loadingProvider.dismiss();
        }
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
            await this.paymentProvider.deleteCardConfirm(
                card,
                this.store
            );

            this.analyticsProvider.logEvent(
                'deleteCard',
                'CLOSE_TABLE_CHECKOUT'
            );
        } catch (e) {
            this.analyticsProvider.logEvent(
                'err_deleteCardTA',
                'CLOSE_TABLE_CHECKOUT'
            );
        }
        this.loadingProvider.dismiss();
    }
    /**
     * show success payment page
     */
    showPaymentSuccess() {
        this.events.publish('closeCashSwal');
        this.nav.setRoot(PaymentResultPage, {
            paymentAccepted: true,
            cash: this.payMethod !== this.payMethods.TARJETA,
            store: this.store,
        });
        if (!this.user.didPromptRate) {
            this.appRateProvider.promptRate();
        }
    }
    /**
     * show error payment page
     * @param msg 
     */
    showPaymentError(msg) {
        this.events.publish('closeCashSwal');
        this.modalCtrl
            .create(PaymentResultPage, {
                paymentAccepted: false,
                error: msg,
                cash: this.payMethod !== this.payMethods.TARJETA,
                store: this.store,
            })
            .present({
                animate: false
            });
    }
    async swalAddCard() {
        await this.swalProvider.showCardAddError();
        return this.callAddCardModal();
    }
    swalSelectPaymentMethod() {
        this.swalProvider.showInfo(ERROR_SELECT_PAYMENT_METHOD, 'error');
    }
    async swalBackNavigationCancelPayForAll() {
        if (!this.tableFamily.closed && !this.tableOpening.closed) {
            const swal = await this.swalProvider.showGeneric({
                title: ERROR_PAY_FOR_ALL_NAVIGATION_TITLE,
                lines: [ERROR_PAY_FOR_ALL_NAVIGATION_QUESTION],
                type: 'question',
                options: {
                    showCancelButton: true,
                    confirmButtonText: 'aceptar',
                    cancelButtonText: 'volver',
                },
            });
            if (!swal.value) return;
            await this.loadingProvider.present();
            await this.tableProvider.transactionPayAll(this.tableOpening, false);
            this.tableOpening.payingForAll = false;
            this.canLeave = true;
            this.analyticsProvider.logEvent('mn_backToHome', 'CLOSE_TABLE_CHECHOUT');
            this.nav.pop();
        }
    }
    /**
     * show modal add card
     */
    callAddCardModal() {
        const modal = this.paymentProvider.getAddCardModal(this.store);
        modal.onDidDismiss((data) => {
            this.getCards();
            this.selectedCard = undefined;
            this.paymentProvider.setCards(this.cards, this.store);
            this.commonCodeProvider.buttonClickedFalse();
        });
        modal.present();
    }
    async addCard() {
        this.analyticsProvider.logEvent('mn_addCard', 'CLOSE_TABLE_CHECKOUT');
        if (!this.cards || !this.cards.length) {
            await this.swalProvider.showCardAddInfo();
        }
        this.callAddCardModal();
    }
    async onChangePaymentMethod() {
        await this.loadingProvider.present();
        if (this.payMethod == PaymentType.TARJETA) {
            if (this.payWithCard) {
                await this.setTip(this.propina, this.tipoPropina);
            } else {
                await this.setTip(this.propina == 0 ? this.DEFAULT_TIP : this.propina, this.tipoPropina);
            }
            this.payWithCard = true;
        } else {
            await this.fixedTip(0);
        }
        await this.calculateTotalToPay();
        await this.hideLoader();
    }
    selectCashOrPos() {
        this.selectedCard = null;
        this.payWithCard = false;
        this.onChangePaymentMethod();
    }
    selectCreditCard() {
        this.payMethod = PaymentType.TARJETA;
        this.onChangePaymentMethod();
    }
    resetTableOpeningTip() {
        if (this.tipoPropina === Enums.tipType.PERCENT) {
            this.tableOpening.tipAmount = null;
            this.tableOpening.tipPercentage = this.propina;
        } else {
            this.tableOpening.tipPercentage = null;
            this.tableOpening.tipAmount =
                this.commonCodeProvider.roundNumberTwoDecimals(Number(this.propina));
        }
    }
    stopListeningToSubscription() {
        this.listenToSubscription = false;
    }
    resumeListeningToSubscription() {
        this.listenToSubscription = true;
    }
    logError(e: any, functionName: string, data: any) {
        const error: ErrorLog = {
            error: e,
            extraData: JSON.stringify(data),
            userId: this.user ? this.user.email : null,
            page: 'CloseTableCheckoutPage',
            function: functionName,
            module: 'mobileApp',
        };
        this.logProvider.addError(error);
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
    }
}