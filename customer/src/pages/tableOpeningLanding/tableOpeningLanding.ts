import { Component } from '@angular/core';
import {
    NavController,
    NavParams,
    Events,
    MenuController,
    Platform,
} from 'ionic-angular';
import { CartPage } from '../cart/cart';
import { CategoriesPage } from '../categories/categories';
import { CloseTableCheckoutPage } from '../closeTableCheckout/closeTableCheckout';
import { OrderProvider } from '../../providers/order/order';
import { StoreProvider } from '../../providers/store/store';
import { TableProvider } from '../../providers/table/table';
import { UserProvider } from '../../providers/user/user';
import { User } from '../../models/user';
import { Cart } from '../../models/cart';
import { TableOpening } from '../../models/tableOpening';
import { Order } from '../../models/order';
import { ToastController } from 'ionic-angular';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { ShareTablePage } from '../shareTable/shareTable';
import { CartProvider } from '../../providers/cart/cart';
import { LogProvider } from '../../providers/log/log';
import { GeneralProvider } from '../../providers/API/general/general';
import { OrdersPage } from '../orders/orders';
import * as Enums from '../../providers/enums';
import { SwalProvider } from '../../providers/swal/swal';
import { LoadingProvider } from '../../providers/loading/loading';
import { Subscription } from 'rxjs';
import { Store } from '../../models/store';
import { AdminNotificationBadgesProvider } from '../../providers/adminNotificationBadges/adminNotificationBadges';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import {
    ERROR_REDIRECTION_FAILED,
    ERROR_TRY_AGAIN,
} from '../../providers/errors';
import { LandingPage } from '../landing/landing';
import { SRIntegrationProvider } from '../../providers/SRIntegration/SRIntegration';
import { OfferCupon } from '../../models/offerCupon';
import { OfferCuponProvider } from '../../providers/offerCupon/offerCupon';
import { Extra } from '../../models/extra';
import { ExtrasPage } from '../extras/extras';
import { SettingsProvider } from '../../providers/settings/settings';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { PaymentResultPage } from '../paymentResult/paymentResult';
import { PaymentProvider } from '../../providers/payment/payment';
import { StorageProvider } from '../../providers/storage/storage';
import { PrintProvider } from '../../providers/print/print';
import { TIMEOUT_LOADER_CARD } from '../../providers/constants';

@Component({
    selector: 'page-tableOpeningLanding',
    templateUrl: 'tableOpeningLanding.html',
})
export class TableOpeningLandingPage {
    cart: Cart;
    user: User;
    isEditing = false;
    address: any;
    store: any;
    tableNumber: any;
    host: boolean;
    tableOpened: TableOpening;
    tableOpeningsHost: Array<TableOpening>;
    ordersToPay: Array<Order>;
    tableOpeningFamily: TableOpeningFamily;
    countPreparing: number;
    countsPending: number;
    countTotalOrders: number;
    currentFamilyPeopleCount: number;
    countItems: number = 0;
    storeSubscription: Subscription;
    tableSubscription: Subscription;
    orderSubscription: Subscription;
    disableContent: boolean = true;
    showCouponSwal: boolean = true;
    storeActiveCoupon: OfferCupon;
    storeCouponUsed: boolean = false;
    private subscriptions: Array<Subscription> = [];
    extrasAvailable: Array<Extra> = [];
    constructor(
        public nav: NavController,
        public navParams: NavParams,
        public platform: Platform,
        public menuCtrl: MenuController,
        public orderProvider: OrderProvider,
        public cartProvider: CartProvider,
        public userProvider: UserProvider,
        public tableProvider: TableProvider,
        public events: Events,
        private swalProvider: SwalProvider,
        public storeProvider: StoreProvider,
        public toastCtrl: ToastController,
        public logProvider: LogProvider,
        public loadingProvider: LoadingProvider,
        public generalProvider: GeneralProvider,
        public adminNotificationBadgesProvider: AdminNotificationBadgesProvider,
        private printProvider: PrintProvider,
        public commonCodeProvider: CommonCodeProvider,
        public srIntegrationProvider: SRIntegrationProvider,
        public offerCuponProvider: OfferCuponProvider,
        public settingsProvider: SettingsProvider,
        private analyticsProvider: AnalyticsProvider,
        private paymentProvider: PaymentProvider,
        public storage: StorageProvider
    ) {
        this.analyticsProvider.trackPage(Enums.Views.TABLE_OPENING);
    }
    async ionViewWillEnter() {
        this.menuCtrl.swipeEnable(false);
        this.platform.registerBackButtonAction(() => {
            if (this.nav.canGoBack()) {
                this.nav.pop();
            }
        });
        if (!this.disableContent) {
            let table = this.tableProvider.getCurrentTableOpening();
            if (table && table.closed) {
                this.nav.setRoot(PaymentResultPage, {
                    store: this.store,
                    noConsumption: false,
                    paymentAccepted: true,
                    cash: true,
                });
            }
        }
        try {
            this.user = this.userProvider.getCurrentUser();
            this.host = false;
            let storeSub = this.storeProvider.storesSubject.subscribe((res) => {
                try {
                    let storeId = this.navParams.get('storeId');
                    this.tableOpeningFamily =
                        this.tableProvider.getCurrentTableOpeningFamily();
                    if (this.tableOpeningFamily) {
                        storeId = this.tableOpeningFamily.storeId;
                    }
                    let restoExist = res.find((sto) => {
                        return sto.id == storeId;
                    });
                    if (restoExist) {
                        this.store = restoExist;
                        // this.checkStoreCoupons();
                        if (this.tableOpeningFamily)
                            this.tableOpeningFamily.culteryPricePerHead =
                                this.store.culteryPrice;
                        if (this.store.extras) {
                            this.extrasAvailable = this.store.extras.filter(
                                (extra) => extra.type === Enums.extraType.Mesa
                            );
                        }
                    }
                } catch (err) {
                    this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_ENTER_TABLE_OPENING);
                    console.error('error', err);
                    this.swalProvider.showInfo(ERROR_REDIRECTION_FAILED, 'error');
                }
            });
            this.subscriptions.push(storeSub);
            let tableSub = this.tableProvider.tableOpeningFamilySubject.subscribe(
                (res) => {
                    try {
                        this.tableOpeningFamily = res;
                        if (this.store)
                            this.tableOpeningFamily.culteryPricePerHead =
                                this.store.culteryPrice;
                        if (this.tableOpeningFamily) {
                            this.tableOpened = this.tableProvider.getCurrentTableOpening();
                            if (
                                this.tableOpeningFamily &&
                                this.tableOpeningFamily != null &&
                                this.tableOpened &&
                                this.tableOpened != null
                            ) {
                                this.tableOpened.orders = this.orderProvider.loadOrdersTable(
                                    this.tableOpened.id
                                );
                                this.events.publish('dismissJoinTable');
                                if (
                                    !this.tableOpened.paidByOther &&
                                    !this.tableOpened.confirmationCash
                                ) {
                                    this.hideLoader();
                                    this.disableContent = false;
                                    this.swalProvider.cancelPaidByOtherSwal();
                                } else if (
                                    this.tableOpened.paidByOther &&
                                    !this.tableOpened.closed
                                ) {
                                    this.swalProvider.showBlockingPaidByOtherSwal();
                                } else {
                                    this.swalProvider.cancelPaidByOtherSwal();
                                }
                                this.host =
                                    this.tableOpeningFamily.hostUserId == this.tableOpened.userId;
                                if (this.host && this.tableOpeningFamily.newUser) {
                                    this.swalProvider.showInfo(
                                        '¡Nuevo invitado en tu mesa!',
                                        'info'
                                    );
                                    this.tableProvider.updateTableOpeningFamilyNoNewUser();
                                }
                            }
                        } else {
                            this.nav.setRoot(LandingPage);
                        }
                    } catch (err) {
                        this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_ENTER_TABLE_OPENING);
                        console.error('error', err);
                        this.swalProvider.showInfo(ERROR_REDIRECTION_FAILED, 'error');
                    }
                    this.subscriptions.push(tableSub);
                }
            );
            let orderSub = this.orderProvider.ordersSubject.subscribe(async () => {
                try {
                    if (this.tableOpeningFamily && this.tableOpeningFamily.id) {
                        let orders = await this.orderProvider.getAllFamilyOrdersQuery(
                            this.tableOpeningFamily.id
                        );
                        this.orderProvider.loadOrdersFamily(
                            this.tableOpeningFamily,
                            orders
                        );
                    } else {
                        this.tableOpened.orders = this.orderProvider.loadOrdersTable(
                            this.tableOpened.id
                        );
                    }
                    if (this.tableOpened && this.tableOpened.orders) {
                        this.initializeCountItems();
                    }
                } catch (err) {
                    this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_TABLE_OPENING);
                    console.error('error', err);
                    this.swalProvider.showInfo(ERROR_REDIRECTION_FAILED, 'error');
                }
            });
            this.subscriptions.push(orderSub);
            this.checkStoreCoupons();
        } catch (err) {
            this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_TABLE_OPENING);
            console.error('error', err);
            this.swalProvider.showInfo(ERROR_REDIRECTION_FAILED, 'error');
        }
        if (this.store && !this.storage.get(Enums.Locals.SWAL_CUTLERY)) {
            this.restoChargeCutlery(this.store).then(() => {
                this.storage.set(Enums.Locals.SWAL_CUTLERY, '1');
            });
        }
        if (this.store) {
            await this.getCards();
        }
        await this.checkIfExternal();
    }
    ionViewWillLeave() {
        this.subscriptions.forEach((sub) => {
            if (sub) sub.unsubscribe();
        });
    }
    hideLoader() {
        this.loadingProvider.dismiss();
    }
    shareTableQR() {
        this.analyticsProvider.logEvent(Enums.LogEvents.SHARE_TABLE);
        this.nav.push(ShareTablePage, {
            store: this.store,
            tableOpeningFamily: this.tableOpeningFamily,
        });
    }
    goToCart() {
        if (this.store == undefined || this.store == null) {
            this.store = this.storeProvider.getStoreInUse();
        }
        this.nav.push(CartPage, {
            store: this.store,
            isTakeAway: false
        });
    }
    addExtra() {
        this.nav.push(ExtrasPage, {
            extras: this.extrasAvailable,
            tableOpening: this.tableOpened,
            tableFamily: this.tableOpeningFamily,
        });
    }
    editOrder() {
        this.analyticsProvider.logEvent(Enums.LogEvents.ORDER_TABLE);
        if (this.store == undefined || this.store == null) {
            this.store = this.storeProvider.getStoreInUse();
        }
        this.nav.push(CategoriesPage, {
            store: this.store,
            isTakeAway: false,
            tableOpeningFamily: this.tableOpeningFamily,
        });
    }
    viewTableOrders() {
        this.analyticsProvider.logEvent(Enums.LogEvents.VIEW_ORDER_TABLE);
        if (this.store == undefined || this.store == null) {
            this.store = this.storeProvider.getStoreInUse();
        }
        this.nav.push(OrdersPage, {
            store: this.store,
            tableOpening: this.tableOpened,
        });
    }
    async closeTable() {
        this.analyticsProvider.logEvent(Enums.LogEvents.PAY_MY_ACCOUNT);
        this.loadingProvider.present();
        this.countPreparing = 0;
        this.countsPending = 0;
        this.countTotalOrders = 0;
        if (this.store == undefined || this.store == null) {
            this.store = this.storeProvider.getStoreInUse();
        }
        this.tableOpened.orders = this.orderProvider.loadOrdersTable(
            this.tableOpened.id
        );
        this.tableOpened.id;
        this.checkIfPendingOrders(this.tableOpened);
        this.tableProvider.calculateFamilyCutlery(this.tableOpeningFamily);
        this.hideLoader();
        (await this.tableProvider.hasConsumption(this.tableOpened)) ?
            this.presentCloseTableQuestionSwal() : this.presentNoConsumptionSwal();
    }
    checkIfPendingOrders(tableOpening: TableOpening) {
        if (tableOpening.orders && tableOpening.orders.length > 0) {
            for (let i = 0; i < tableOpening.orders.length; i++) {
                if (tableOpening.orders[i].status != Enums.orderStatus.Cancelado) {
                    if (tableOpening.orders[i].status == Enums.orderStatus.Preparando) {
                        this.countPreparing++;
                    }
                    this.countTotalOrders++;
                }
            }
        }
    }
    async presentCloseTableQuestionSwal() {
        this.nav.push(CloseTableCheckoutPage, {
            store: this.store,
            tableOpening: this.tableOpened,
            tableFamily: this.tableOpeningFamily,
        });
    }
    async presentNoConsumptionSwal() {
        this.closeTableWithOutOrders();
    }
    presentCloseTableConfirmation() {
        let toast = this.toastCtrl.create({
            message: '¡La mesa ha sido cerrada!',
            duration: 2000,
            closeButtonText: 'X',
        });
        toast.present();
    }
    async closeTableWithOutOrders() {
        try {
            await this.loadingProvider.present();
            this.cartProvider.clearCart();
            if (this.tableOpened.offerCupon) {
                await this.offerCuponProvider.transactionCouponUpdate({
                    coupon: this.tableOpened.offerCupon,
                    action: Enums.UpdateType.REMOVE,
                    tableOpening: this.tableOpened,
                });
            }
            this.tableOpened.totalToPay = 0;
            await this.executeCloseTableTransaction();
        } catch (e) {
        }
        this.loadingProvider.dismiss();
    }
    async executeCloseTableTransaction() {
        const orders = await this.orderProvider.getAllFamilyOrdersQuery(
            this.tableOpeningFamily.id
        );
        await this.tableProvider.calculateTableTotal({
            tableFamily: this.tableOpeningFamily,
            tableOpening: this.tableOpened,
        });
        await this.tableProvider.transactionCloseTableOpening(
            '',
            this.tableOpened,
            orders
        );
        await this.nav.setRoot(PaymentResultPage, {
            noConsumption: true
        });
        this.adminNotificationBadgesProvider.addNotificationTableActivity(
            this.tableOpeningFamily.storeId
        );
        this.tableProvider.closedTablePush(this.tableOpened, true);

        this.printProvider.addPrintingEvent(Enums.PrintEvents.TABLE_CLOSED, this.tableOpened.tableFamilyId, null);

        if (this.srIntegrationProvider.isSRStore(this.store)) {
            this.srIntegrationProvider.closeTable(
                this.store,
                this.tableOpeningFamily,
                false
            );
        }
    }
    initializeCountItems() {
        this.countItems = 0;
        if (this.tableOpened.orders) {
            this.tableOpened.orders.forEach((order) => {
                if (
                    order.items &&
                    order.status != Enums.orderStatus.Cancelado &&
                    order.status != Enums.orderStatus.Reembolsado
                ) {
                    order.items.forEach((item) => {
                        this.countItems += item.quantity;
                    });
                }
            });
        }
    }
    async checkStoreCoupons() {
        let couponAsk: boolean = await this.settingsProvider.getCouponAsk();
        if (couponAsk) {
            if (
                this.tableOpeningFamily.offerCupon ||
                !this.showCouponSwal ||
                this.tableProvider.isSomeonePaying()
            )
                return;
            this.storeProvider.getActiveCoupon(this.store).then((coupon) => {
                this.storeActiveCoupon = coupon;
            });
            if (this.storeActiveCoupon) {
                this.showCouponSwal = false;
                this.getCouponSwal();
            }
        }
    }
    getCouponSwal() {
        this.user = this.userProvider.getCurrentUser();
        const userCoupon =
            this.user.offerCupons &&
            this.user.offerCupons.find(
                (userCoupon) =>
                    userCoupon.couponId === this.storeActiveCoupon.id &&
                    userCoupon.type &&
                    userCoupon.type.includes(Enums.couponType.TABLE)
            );
        if (userCoupon && userCoupon.applied) return (this.storeCouponUsed = true);
        userCoupon ? this.showUseCouponSwal() : this.showAddCouponSwal();
    }
    async showUseCouponSwal() {
        const swal = await this.swalProvider.showGeneric({
            title: `¿Deseas usar el cupón ${this.storeActiveCoupon.code}?`,
            type: 'question',
            options: {
                showCancelButton: true,
                confirmButtonText: 'usar cupón',
                cancelButtonText: 'volver',
                allowOutsideClick: false,
                allowEscapeKey: false,
            },
        });
        if (swal.value) {
            try {
                this.loadingProvider.present();
                await this.addCouponToTable(this.storeActiveCoupon);
            } catch (error) {
                this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_ADD_COUPON);
                this.loadingProvider.dismiss();
                this.swalProvider.showInfo(error, 'error');
            }
        }
    }
    async showAddCouponSwal() {
        const swal = await this.swalProvider.showGeneric({
            title: `¿Deseas usar un cupón?`,
            type: 'question',
            options: {
                input: 'text',
                inputPlaceholder: 'CÓDIGO',
                showCancelButton: true,
                confirmButtonText: 'usar cupón',
                cancelButtonText: 'volver',
                allowOutsideClick: false,
                allowEscapeKey: false,
            },
        });
        if (swal.value) {
            try {
                this.loadingProvider.present();
                let validCoupon = this.offerCuponProvider.checkCoupon(
                    swal.value,
                    this.user.offerCupons,
                    this.store.id,
                    Enums.couponType.TABLE
                );
                if (!validCoupon) {
                    throw ERROR_TRY_AGAIN;
                }
                await this.userProvider.addOfferCupon({
                    couponId: validCoupon.id,
                    applied: false,
                });
                await this.addCouponToTable(validCoupon);
            } catch (error) {
                this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_ADD_COUPON);
                this.loadingProvider.dismiss();
                this.swalProvider.showInfo(error, 'error');
            }
        }
    }
    async addCouponToTable(coupon: OfferCupon) {
        await this.offerCuponProvider.transactionCouponUpdate({
            coupon: coupon,
            action: Enums.UpdateType.ADD,
            tableOpening: this.tableOpened,
        });
        this.loadingProvider.dismiss();
        this.swalProvider.showInfo(
            '¡Disfruta tu descuento!',
            'success',
            2000,
            false
        );
    }
    goToLiveService() {
        this.commonCodeProvider.goToLiveService(this.user);
    }
    goHome() {
        this.analyticsProvider.logEvent(Enums.LogEvents.BACK_HOME);
        this.nav.setRoot(LandingPage);
    }
    /**
     * get credit cards user and save local storage
     */
    async getCards() {
        let cards = await this.paymentProvider.getCards(this.store) || [];
        setTimeout(() => {
            this.storage.set(Enums.Locals.CREDIT_CARDS, JSON.stringify(cards));
        }, TIMEOUT_LOADER_CARD);
    }
    /**
     * validate if the restaurant charges cutlery
     * @param store 
     */
    async restoChargeCutlery(store: Store) {
        if (store.culteryPrice) {
            const swal = await this.swalProvider.showCutlery(store.culteryPrice);
            if (!swal.value) {
                return false
            };
        }
        return true;
    }
    /**
     * Check if the document has been saved in externalTableOpening
     */
    async checkIfExternal(){
        if (this.srIntegrationProvider.isSRStore(this.store)) {
            let external = await this.srIntegrationProvider.getExternalTableOpening(this.tableOpened.tableFamilyId);
            if (!external.exists) {
                await this.srIntegrationProvider.openTable(this.store, this.tableOpened);
            }
        }
    }
}