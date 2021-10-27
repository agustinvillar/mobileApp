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
    Select,
    Modal,
    Platform,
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
import { Discount } from '../../providers/API/model/PaymentForEmail';
import { DiscountType } from '../../providers/API/model/PaymentForEmail';
import { ModalPayForAllPage } from '../modal-pay-for-all/modal-pay-for-all';
import {
    ERROR_PAY_FOR_ALL_NAVIGATION_TITLE,
    ERROR_PAY_FOR_ALL_NAVIGATION_QUESTION,
    MSG_PAY_FOR_ALL_NEW_TABLE_JOINED,
    INVALID_TIP,
    ERROR_SELECT_PAYMENT_METHOD,
    ERROR_SELECT_CARD,
    ERROR_CARD_REMOVAL,
    ERROR_TRY_AGAIN,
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
    payMethod: Enums.PaymentType = Enums.PaymentType.TARJETA;
    payMethods = Enums.PaymentType;
    tiposPropina = Enums.tipType;
    propina: any = this.DEFAULT_TIP;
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
    payAllOrders?: Array<Order> = [];
    canPayForAll: boolean = false;
    prevFamily: TableOpeningFamily;
    totalToPay: number = 0;
    listenToSubscription: boolean = true;
    famOrders: any;
    paymentCoupons: OfferCupon[];
    offerPageModal: Modal;
    canLeave: boolean = false;
    discounts: Discount[];
    calculatingTotal: boolean = false;
    cardsSub: Subscription;
    loadingDiscounts: boolean;
    cancelSwalCash: any;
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
        private platform: Platform,
        private swalProvider: SwalProvider,
        public generalProvider: GeneralProvider,
        public logProvider: LogProvider,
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
        public analyticsProvider: AnalyticsProvider,
        public events: Events,
        public creditCard: CreditCardProvider,
        public priceServ: PricesProvider,
    ) {
        this.surchargeEnabled = this.settingsProvider.getSurchargeEnabled();
        this.surcharge = this.settingsProvider.getSurcharge();
    }
    async ionViewDidEnter() {
        this.canLeave = false;
        await this.loadingProvider.present();
        let storeId;
        this.store = this.navParasm.get('store');
        if (this.store) {
          storeId = this.store.id;
        }
        this.propina = this.propina || this.DEFAULT_TIP;
        this.onChangePaymentMethod();
        this.user = this.userProvider.getCurrentUser();
        this.tableOpening = this.tableProvider.getCurrentTableOpening();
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
                  this.store.culteryPrice > 0
                ) {
                  this.culteryPrice = Number(this.store.culteryPrice);
                  this.tableFamily.culteryPricePerHead = this.culteryPrice;
                }
              }
              if (this.tableOpening.cashPaymentConfirmed) {
                this.hideLoader();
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
                this.showPaymentError();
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
                      const cardStillExists = this.selectedCard
                        ? cards.filter((card) => {
                            card.Id == this.selectedCard.Id;
                          })
                        : false;
    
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

        this.calculateTotalToPay();
        this.getCards();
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
    
    async getCards() {
        this.cards = await this.paymentProvider.getCards(this.store);
    }
    checkIfIcanStillPay() {
        this.canPayForAll = false;
        for (let to of this.tableFamily.tableOpenings) {
            if (to.id != this.tableOpening.id)
                this.canPayForAll =
                    this.canPayForAll ||
                    (!to.closed && !to.confirmationCash && !to.isPayingFlow);
        }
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
        this.paymentCoupons = [];
        if (this.tableOpening.offerCupon) {
            this.paymentCoupons.push(this.tableFamily.offerCupon);
        }
    }
    paymentDeclined() {
        this.resumeListeningToSubscription();
        this.tableProvider.transactionIsOnPayPage(this.tableOpening, false);
        this.commonCodeProvider.buttonClickedFalse();
        this.showPaymentError();
        this.hideLoader();
    }
    async paymentApproved(paymentId: number) {
        this.commonCodeProvider.buttonClickedFalse();
        await this.loadingProvider.present();
        this.notificationProvider.addSoundNotification(
            this.store.id,
            Enums.SoundNotificationType.PAYMENT_RECIEVED,
            null,
            null
        );
        await this.executeCloseTableTransaction(paymentId);
        this.hideLoader();
    }
    async zeroPayment() {
        try {
            await this.loadingProvider.present();
            await this.paymentFlowStart();
            let paymentId;
            if (
                this.tableOpening.offerCupon &&
                this.tableOpening.discountAmmount > 0
            ) {
                paymentId = await this.paymentProvider.payWithCoupon({
                    storeId: this.store.id,
                    type: PaymentOrderType.TABLE_OPENING,
                    entity: this.tableOpening.id,
                    offerCupons: this.paymentCoupons,
                    discountAmount: this.getofferCouponDiscount(),
                });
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
            this.analyticsProvider.logButtonClicked(
                'err_zeroPaymentErrorCloseTable',
                'CLOSE_TABLE_CHECKOUT'
            );
            if (e === 'ZERO_PAYMENT_ERROR') throw e;
            this.swalProvider.showInfo(ERROR_TRY_AGAIN, 'error');
        }
    }
    async payWithCreditCard() {
        await this.paymentFlowStart();
        this.analyticsProvider.logButtonClicked(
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
            discountAmount: this.getofferCouponDiscount(),
        },
            (paymentId) => {
                this.analyticsProvider.logButtonClicked(
                    'mn_tableSuccessPayCard',
                    'CLOSE_TABLE_CHECKOUT'
                );
                this.paymentApproved(paymentId);
                modal.dismiss();
            },
            () => {
                this.analyticsProvider.logButtonClicked(
                    'mn_tableDeclinedPayCard',
                    'CLOSE_TABLE_CHECKOUT'
                );
                this.paymentDeclined();
                modal.dismiss();
            }
        );
        modal.present();
    }

    async payWithCash(isPOS?: boolean) {
        this.disableBackButton = true;
        this.stopListeningToSubscription();
        this.analyticsProvider.logButtonClicked(
            'mn_tableFinishPaymentCash',
            'CLOSE_TABLE_CHECKOUT'
        );
        await this.tableProvider.transactionConfirmationCash(
            this.tableOpening,
            this.famOrders,
            isPOS
        );
        this.commonCodeProvider.buttonClickedFalse();


        const interval = setInterval(() => {
            let table = this.tableProvider.getCurrentTableOpening();
            if (table.closed) {

                this.nav.setRoot(PaymentResultPage, {
                    paymentAccepted: true,
                    cash: this.payMethod,
                    store: this.store,
                });
            }
            clearInterval(interval);
        }, 1000);

        if (!this.tableOpening.confirmationCash) {
            this.resumeListeningToSubscription();
            this.analyticsProvider.logButtonClicked(
                'mn_tableDeclinedPayCash',
                'CLOSE_TABLE_CHECKOUT'
            );
        } else
            this.analyticsProvider.logButtonClicked(
                'mn_tableSuccessPayCash',
                'CLOSE_TABLE_CHECKOUT'
            );
    }
    async executeCloseTableTransaction(paymentId) {
        this.orderProvider.batchSendPendingToServed(
            this.tableOpening.payingForAll
                ? this.payAllOrders
                : this.tableOpening.orders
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
            this.analyticsProvider.logButtonClicked(
                'err_closeTableTransaction',
                'CLOSE_TABLE_CHECKOUT'
            );
            this.logError(e, 'executeCloseTableTransaction L186', paymentId);
            this.resumeListeningToSubscription();
        }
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
                this.analyticsProvider.logButtonClicked(
                    'mn_closeTablePay',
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
                    this.analyticsProvider.logButtonClicked(
                        'err_closeTableValidation',
                        'CLOSE_TABLE_CHECKOUT'
                    );
                    this.swalProvider.showInfo(ERROR_TRY_AGAIN, 'error');
                }
                if (e) {
                    this.logError(e, 'closeTable CT493', this.tableOpening);
                    this.analyticsProvider.logButtonClicked(
                        'err_closeTable',
                        'CLOSE_TABLE_CHECKOUT'
                    );
                }
            }
        });
    }
    async cancelCash() {
        this.cancelSwalCash = await this.swalProvider.showCashSwal();
        if (this.cancelSwalCash.dismiss == Swal.DismissReason.cancel) {
            this.swalProvider.cancelCash();
            const cashConfirmation = await this.storeProvider.getCashConfirmation(this.store.id, this.tableFamily.id);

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
        if (!this.payMethod) {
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
    getPromoCodes() {
        const couponModal = this.modalCtrl.create(OfferPage, {
            fromCheckout: true,
            fromTA: true,
            storeId: this.store.id,
        });
        couponModal.onDidDismiss((coupon) => this.setPromoCode(coupon));
        couponModal.present();
    }
    async setPromoCode(coupon: OfferCupon) {
        if (!coupon) return;
        try {
            this.loadingProvider.present();
            this.tableOpening.offerCupon = coupon;
            this.calculateTotalToPay();
            if (this.selectedCard) this.selectCreditCard();
            this.loadingProvider.dismiss();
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
            this.tableOpening.offerCupon = null;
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
    getofferCouponDiscount() {
        if (
          this.tableOpening.offerCupon ||
          (this.tableOpening.payingForAll && this.tableFamily.offerCupon)
        ) {
            return this.tableFamily.discountAmmount ?
                this.tableFamily.discountAmmount :
                this.tableOpening.discountAmmount;
        }
        return 0;
    }
    calculateTotalToPay() {
        this.totalToPay = Number(
            (
                this.tableOpening.totalToPay +
                this.getCardDiscounts()
            ).toFixed(2)
        );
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
              await this.loadingProvider.dismiss();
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
    async deleteCard() {
        try {
            await this.paymentProvider.deleteCardConfirm(
                this.selectedCard,
                this.store
            );
            this.cards = this.cards.filter((item) => {
                if (item.Id != this.selectedCard.Id) {
                    return item;
                }
            });
        } catch (e) {
            this.analyticsProvider.logButtonClicked(
                'err_deleteCardTA',
                'PAY_TA_CHECKOUT'
            );
            this.swalProvider.showInfo(ERROR_CARD_REMOVAL, 'error');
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
    showPaymentError() {
        this.events.publish('closeCashSwal');
        this.loadingProvider.dismiss();
        this.modalCtrl
            .create(PaymentResultPage, {
                paymentAccepted: false,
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
            this.loadingProvider.dismiss();
            this.canLeave = true;
            this.nav.pop();
        }
    }
    joinOptions(options) {
        return options
            .map((option) => {
                return option.qty > 1 ? option.name + ' x ' + option.qty : option.name;
            })
            .join(', ');
    }
    callAddCardModal() {
        const modal = this.paymentProvider.getAddCardModal(this.store);
        if (this.store.paymentProvider == PAYMENT_PROVIDER.GEOPAY)
            this.analyticsProvider.logButtonClicked(
                'mn_addCardGP',
                'CLOSE_TABLE_CHECKOUT'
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
                this.paymentProvider.setCards(this.cards, this.store);
            }
            this.commonCodeProvider.buttonClickedFalse();
        });
        modal.present();
    }
    async addCard() {
        this.canLeave=true;
        if (!this.cards || !this.cards.length) {
            await this.swalProvider.showCardAddInfo();
        }
        this.callAddCardModal();
    }
    async onChangePaymentMethod() {
        this.payMethod === PaymentType.TARJETA ?
            await this.setTip(this.propina || this.DEFAULT_TIP, this.tipoPropina) :
            await this.fixedTip(0);
        await this.calculateTotalToPay();
        await this.hideLoader();
    }
    selectCashOrPos() {
        this.selectedCard = null;
        this.onChangePaymentMethod();
    }
    async selectCreditCard() {
        try {
            this.payMethod = this.payMethods.TARJETA;
            this.loadingProvider.present();
            this.discounts = [];
            this.loadingDiscounts = true;
            this.discounts = await this.paymentProvider.getDiscounts(
                this.tableOpening.totalToPay,
                this.selectedCard.FirstSixDigits,
                this.store.id
            );
        } catch (error) {
            console.error(error);
        }
        this.calculateTotalToPay();
        this.loadingDiscounts = false;
        this.loadingProvider.dismiss();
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

    showDetail() {
        this.hideDetail = !this.hideDetail;
    }
}