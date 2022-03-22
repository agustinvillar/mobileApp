import { Component } from '@angular/core';
import { NavController, NavParams, MenuController, Platform, ModalController } from 'ionic-angular';
import { Cart } from "../../models/cart";
import { CartProvider } from "../../providers/cart/cart";
import { TableOpening } from "../../models/tableOpening";
import { TableProvider } from "../../providers/table/table";
import { ItemProvider } from "../../providers/item/item";
import { LogProvider } from '../../providers/log/log';
import { GeneralProvider } from '../../providers/API/general/general';
import { ErrorLog } from '../../models/ErrorLog';
import { SettingsProvider } from '../../providers/settings/settings';
import { OrderProvider } from '../../providers/order/order';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';
import { User } from '../../models/user';
import { Subscription } from 'rxjs';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { TakeAwayOpeningProvider } from '../../providers/takeAway/takeAway';
import { PayTACheckoutPage } from '../payTACheckout/payTACheckout';
import { TableOpeningLandingPage } from '../tableOpeningLanding/tableOpeningLanding';
import { SwalProvider } from '../../providers/swal/swal';
import { SRIntegrationProvider } from '../../providers/SRIntegration/SRIntegration';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { LoadingProvider } from '../../providers/loading/loading';
import { AdminNotificationBadgesProvider } from '../../providers/adminNotificationBadges/adminNotificationBadges';
import { BookingProvider } from '../../providers/booking/booking';
import { ERROR_BOOKING_WAS_CANCELED, ERROR_TRY_AGAIN } from '../../providers/errors';
import * as Enums from '../../providers/enums';
import { Market } from '../../models/market';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { Extra } from '../../models/extra';
import { ExtrasPage } from '../extras/extras';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { PricesProvider } from '../../providers/prices/prices';
import { StorageProvider } from '../../providers/storage/storage';


@Component({
    selector: 'page-cart',
    templateUrl: 'cart.html'
})
export class CartPage {
    cart: Cart;
    currentTableOpening: TableOpening;
    currentTableFamily: TableOpeningFamily;
    takeAwayOpening: TakeAwayOpening;
    isTakeAway: boolean = false;
    store: any;
    isBooking: boolean;
    bookingRef: string;
    guestComment: string = '';
    showCurrentTotal: number;
    extrasTotal: number;
    extrasAvailable: Array<any> = [];
    extrasSeleccionados?: Array<Extra> = [];
    user: User;
    userSubscription: Subscription;
    subscription: Subscription;
    orderSwal: any;
    bookingSubscription: Subscription;
    immediateTA?: boolean;
    marketPlace: Market;
    constructor(
        public nav: NavController,
        public cartProvider: CartProvider,
        public tableProvider: TableProvider,
        public navParams: NavParams,
        public menuCtrl: MenuController,
        public platform: Platform,
        public itemProvider: ItemProvider,
        public logProvider: LogProvider,
        public loadingProvider: LoadingProvider,
        public generalProvider: GeneralProvider,
        public settingsProvider: SettingsProvider,
        public orderProvider: OrderProvider,
        public storeProvider: StoreProvider,
        public takeAwayProvider: TakeAwayOpeningProvider,
        public userProvider: UserProvider,
        public modalCtrl: ModalController,
        private swalProvider: SwalProvider,
        public adminNotificationBadgesProvider: AdminNotificationBadgesProvider,
        public bookingProvider: BookingProvider,
        public srIntegrationProvider: SRIntegrationProvider,
        private analyticsProvider: AnalyticsProvider,
        public commonCodeProvider: CommonCodeProvider,
        public priceServ: PricesProvider,
        public storage: StorageProvider
    ) {
        this.cart = this.cartProvider.get();
        this.isTakeAway = this.navParams.get('isTakeAway');
        this.immediateTA = this.navParams.get('immediateTA');
        this.store = this.navParams.get('store');
        this.bookingRef = this.navParams.get('bookingRef');
        this.isBooking = this.navParams.get('isBooking');
        this.marketPlace = this.navParams.get('market');
        this.userSubscription = this.userProvider.getCurrent().subscribe(user => {
            this.user = user;
            if (!this.isTakeAway) {
                this.currentTableFamily = tableProvider.getCurrentTableOpeningFamily();
                this.currentTableOpening = tableProvider.getCurrentTableOpening();
                this.showCurrentTotal = this.cart.total;
            }
        });
        if (this.bookingRef) {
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
            this.analyticsProvider.trackPage(Enums.Views.CART);
        }
        this.subscription = this.storeProvider.storesSubject.subscribe(res => {
            let restoExist = res.find(sto => {
                return sto.id == this.store.id;
            })
            if (restoExist) {
                this.store = restoExist;
                this.checkIfItsEditing(restoExist);
                this.checkActiveItems();
                if (this.isTakeAway || this.immediateTA || this.marketPlace) {
                    this.initExtras();
                }
            }
        });
        this.showCurrentTotal = this.cart.total;
    }
    checkIfItsEditing(store) {
        if (store.isEditing || !store.inProduction || store.isBlocked) {
            this.swalProvider.showIsEditingError();
            this.cartProvider.emptyCart();
            this.nav.popToRoot();
        }
    }
    // plus quantity
    addQty(item) {
        this.cartProvider.addQty(item.id, 1, item.options);
    }
    ionViewWillEnter() {
        this.platform.registerBackButtonAction(() => {
            if (this.nav.canGoBack()) {
                this.analyticsProvider.logEvent(this.isTakeAway ? Enums.LogEvents.BACK_TA : Enums.LogEvents.BACK_TABLE);
                this.nav.pop();
            }
        })
    }
    goBack() {
        this.store.isMarket ?
            this.analyticsProvider.logEvent(Enums.LogEvents.ADD_NEW_PRODUCT_MARKET) :
            this.analyticsProvider.logEvent(this.isTakeAway ? Enums.LogEvents.ADD_NEW_PRODUCT_TA : Enums.LogEvents.ADD_NEW_PRODUCT_TABLE);
        this.nav.pop();
    }
    // minus quantity
    minusQty(item) {
        if (item.quantity < 2) {
            return;
        }
        this.cartProvider.minusQty(item, 1);
    }
    // remove item from cart
    remove(item) {
        this.cartProvider.removeItem(item);
        this.updateCartTotal();
        if (this.cartProvider.calculateItemsCount() == 0) {
            this.nav.pop();
        }
    }
    async buy() {
        try {
            this.analyticsProvider.logEvent(Enums.LogEvents.FINISH_ORDER);
            if (this.isTakeAway || this.isBooking || this.marketPlace || this.immediateTA) {
                this.analyticsProvider.logEvent(Enums.LogEvents.CONFIRM_ORDER_TA);
                this.confirmTA();
            } else {
                this.analyticsProvider.logEvent(Enums.LogEvents.ORDER_DISH_TABLE);
                await this.cartProvider.confirmTableOrder(this.currentTableOpening, this.currentTableFamily);
                if (!this.currentTableOpening.closed) {
                    this.nav.setRoot(
                        TableOpeningLandingPage, {
                        store: this.store,
                        tableOpening: this.currentTableFamily
                    }
                    );
                }
            }
        } catch (e) {
            this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_BUY)
            const error: ErrorLog = {
                error: JSON.stringify(e),
                extraData: e,
                userId: this.cart.userId,
                page: "CartPage",
                function: "buy BUY213",
                module: "mobileApp"
            }
            this.logProvider.addError(error)
            this.logProvider.logErrors(error);
            this.logProvider.sendErrorViaEmail(error);
            this.swalProvider.showInfo(ERROR_TRY_AGAIN, 'error');
        }
    }
    async confirmTA() {
        await this.loadingProvider.present('Creando el pedido...');
        let takeAwayOpening = new TakeAwayOpening();
        takeAwayOpening.userId = this.userProvider.getUid();
        takeAwayOpening.storeId = this.store.id;
        takeAwayOpening.userName = this.user.name;
        takeAwayOpening.userPhone = this.user.phone || null;
        takeAwayOpening.observations = this.guestComment;
        takeAwayOpening.extras = [];
        for (let extra of this.extrasSeleccionados) {
            takeAwayOpening.extras.push(extra);
        }
        takeAwayOpening.orders = [];
        this.takeAwayOpening = this.takeAwayProvider.addOrderToTakeAwayOpening(
            this.cart,
            takeAwayOpening,
            this.guestComment
        );
        if (this.isBooking) {
            this.nav.push(PayTACheckoutPage, {
                store: this.store,
                takeAwayOpening: this.takeAwayOpening,
                cart: this.cart,
                isBooking: this.isBooking,
                bookingRef: this.bookingRef,
                guestComment: this.guestComment,
            });
        } else {
            this.nav.push(PayTACheckoutPage, {
                store: this.store,
                takeAwayOpening: this.takeAwayOpening,
                cart: this.cart,
                bookingRef: this.bookingRef,
                guestComment: this.guestComment,
                immediateTA: this.immediateTA,
                market: this.marketPlace
            });
        }
        this.hideLoader();
    }
    updateCartTotal() {
        this.extrasTotal = this.extrasTotal || 0;
        this.showCurrentTotal = this.cart.total + this.extrasTotal;
    }
    purgeCart() {
        this.cartProvider.clearCart();
    }
    emptyCart() {
        this.cartProvider.emptyCart();
    }
    checkActiveItems() {
        this.itemProvider.findByStoreId(this.store.id, 'name', 'asc').then(res => {
            let listItems: any = res;
            let item;
            this.cart.items.forEach(cartItem => {
                item = listItems.find(i => {
                    return i.id == cartItem.id;
                });
                if (item && !item.isActive)
                    this.forcedRemoveItem(cartItem);
            });
        })
    }
    forcedRemoveItem(cartItem) {
        this.remove(cartItem);
        this.alertCartChanges();
    }
    initExtras() {
        this.extrasSeleccionados = [];
        if (this.store.extras) {
            this.extrasAvailable = this.store.extras.filter(extra => extra.type === Enums.extraType.TakeAway);
            this.extrasAvailable.forEach(extra => {
                extra.checked = false;
            });
        }
    }
    selectExtras() {
        const extrasModal = this.modalCtrl.create(ExtrasPage, {
            extras: this.extrasAvailable,
            isModal: true
        });
        extrasModal.present();
        extrasModal.onDidDismiss((selectedExtras: Array<any>) => {
            this.extrasSeleccionados = selectedExtras ? selectedExtras : [];
            this.extrasUpdated();
        });
    }
    extrasUpdated() {
        this.extrasTotal = 0;
        for (let extra of this.extrasSeleccionados) {
            this.extrasTotal += Number(extra.price);
        }
        this.updateCartTotal();
    }
    removeExtras() {
        this.initExtras();
        this.extrasUpdated();
    }
    alertCartChanges() {
        this.swalProvider.showInfo('Un artículo de su pedido ya no se encuentra disponible..', 'warning');
    }
    ionViewWillLeave() {
        if (this.userSubscription) {
            this.userSubscription.unsubscribe();
        }
        if (this.subscription) {
            this.subscription.unsubscribe();
        }
        if (this.bookingSubscription) this.bookingSubscription.unsubscribe();
        this.hideLoader();
    }
    hideLoader() {
        this.loadingProvider.dismiss();
    }
}