import { Component } from '@angular/core';
import { NavController, NavParams, MenuController, Platform, ModalController } from 'ionic-angular';
import { Cart } from "../../models/cart";
import { CartProvider } from "../../providers/cart/cart";
import { TableOpening } from "../../models/tableOpening";
import { TableProvider } from "../../providers/table/table";
import { ItemProvider } from "../../providers/item/item";
import { LogProvider } from '../../providers/log/log';
import { GeneralProvider } from '../../providers/API/general/general';
import { Extra } from '../../models/extra';
import { ErrorLog } from '../../models/ErrorLog';
import { SettingsProvider } from '../../providers/settings/settings';
import { OrderProvider } from '../../providers/order/order';
import { TableOpeningLandingPage } from '../tableOpeningLanding/tableOpeningLanding';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';
import { User } from '../../models/user';
import { Subscription } from 'rxjs';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { TakeAwayOpeningProvider } from '../../providers/takeAway/takeAway';
import { PayTACheckoutPage } from '../payTACheckout/payTACheckout';
import { ExtrasModalPage } from '../extrasModal/extrasModal';
import { SwalProvider } from '../../providers/swal/swal';
import * as Enums from '../../providers/enums';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { HomePage } from '../home/home';
import { LoadingProvider } from '../../providers/loading/loading';
import { AdminNotificationBadgesProvider } from '../../providers/adminNotificationBadges/adminNotificationBadges';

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
  guestComment: string;
  showCurrentTotal: number;
  extrasTotal: number;
  user: User;
  userSubscription: Subscription;
  subscription: Subscription;
  orderSwal: any;

  constructor(public nav: NavController, public cartProvider: CartProvider, public tableProvider: TableProvider,
    public navParams: NavParams, public menuCtrl: MenuController, public platform: Platform, public itemProvider: ItemProvider,
    public logProvider: LogProvider, public loadingProvider: LoadingProvider, public generalProvider: GeneralProvider,
    public settingsProvider: SettingsProvider, public orderProvider: OrderProvider, public storeProvider: StoreProvider,
    public takeAwayProvider: TakeAwayOpeningProvider, public userProvider: UserProvider, public modalCtrl: ModalController,
    private swalProvider: SwalProvider, public adminNotificationBadgesProvider: AdminNotificationBadgesProvider
  ) {
    this.cart = this.cartProvider.get();
    this.isTakeAway = this.navParams.get('isTakeAway');
    this.store = this.navParams.get('store');
    this.bookingRef = this.navParams.get('bookingRef');
    this.isBooking = this.navParams.get('isBooking');
    this.userSubscription = this.userProvider.getCurrent().subscribe(user => {
      this.user = user;
      if (!this.isTakeAway) {
        this.currentTableFamily = tableProvider.getCurrentTableOpeningFamily();
        this.currentTableOpening = tableProvider.getCurrentTableOpening();
        this.checkActiveItems();
        this.showCurrentTotal = this.cart.total;
      }
    });
    this.subscription = this.storeProvider.storesSubject.subscribe(res => {
      let restoExist = res.find(sto => {
        return sto.id == this.store.id;
      })
      if (restoExist) {
        this.store = restoExist;
        this.checkIfItsEditing(restoExist);
      }
    });
    menuCtrl.enable(false);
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
      this.nav.pop();
    })
  }

  goBack() {
    this.nav.pop();
  }

  // minus quantity
  minusQty(item) {
    if (item.quantity < 2) {
      return;
    }

    this.cartProvider.removeItem(item, 1);
  }

  // remove item from cart
  remove(restId, index) {
    this.cartProvider.removeItem(restId, index);
    this.updateCartTotal();
    if (this.cartProvider.calculateItemsCount() == 0) {
      this.nav.pop();
    }
  }

  // click buy button
  buy() {
    if (this.isTakeAway || this.isBooking) {
      this.confirmTA();
    } else {
      this.confirmTableOrder();
    }
  }

  confirmTableOrder() {
    if (this.guestComment == undefined || this.guestComment == null) {
      this.guestComment = '';
    }
    this.loadingProvider.present('Creando el pedido...');
    let totalToPay = 0;

    try {
      let address: any = "" + this.currentTableOpening.tableNumber;
      totalToPay += Number(this.cart.total);
      let items = [];
      let itemMessage = "";
      let orders = [];
      let storeId = '';
      let storeName = "";
      for (let i in this.cart.stores) {
        if (this.cart.stores[i] && this.cart.stores[i].items && this.cart.stores[i].items.length) {
          if (this.cart.stores[i].items[0]) {
            items.push(this.cart.stores[i].items[0]);
            orders.push(this.cart.stores[i]);
            storeId = this.cart.stores[i].id;
            storeName = this.cart.stores[i].name;
          }
        }
      }

      if (items) {
        if (items.length > 1) {

          itemMessage = items[0].name + " y " + (items.length - 1) + " items más";
        } else {
          itemMessage = items[0].name + "";
        }
      }
      if (!this.currentTableOpening.closed) {
        this.generalProvider.getServerTime().then(time => {
          this.generalProvider.getServerIncremental().then(incremental => {
            this.settingsProvider.getOrderNumberAndIncrease().then(orderNum => {
              try {
                this.orderProvider.add(orders, address, this.currentTableFamily.id, this.currentTableOpening.id, 'Mesas', "", false, null, null, this.currentTableOpening.userName, this.guestComment, incremental, time, storeId, storeName, orderNum).then(() => {
                  this.hideLoader();
                  this.swalProvider.showInfo(
                    "<p>Tu pedido ha sido creado y está a la espera de confirmación del restaurante.</p>" +
                    "<p>Podrás ver los cambios de estado de tu pedido en 'Ver mi pedido'. Te enviaremos notificaciones cuando se actualice el estado.</p>" +
                    "<p>¡Recuerda que siempre puedes pedir asistencia a un mozo!</p>",
                    "success"
                  );
                  this.cartProvider.emptyCart();
                  if (!this.currentTableOpening.closed) {
                    this.nav.push(
                      TableOpeningLandingPage,
                      { store: this.store, tableOpening: this.currentTableFamily }
                    );
                  }
                });
                this.orderProvider.addOrderFamily(items, address, this.currentTableFamily.id, 'Mesas', undefined, false, null, null, this.currentTableOpening.userName, this.cart.stores[0].id, storeName)
                this.tableProvider.setTableOpeningAddTotalToPay(this.currentTableOpening, totalToPay, itemMessage)
                this.storeProvider.updateTableNotification(this.store, address)
                this.adminNotificationBadgesProvider.addNotificationTableActivity(this.currentTableFamily.storeId);
              } catch (e) {
                const error: ErrorLog = {
                  error: JSON.stringify(e),
                  userId: this.user.email,
                  page: "CheckoutPage",
                  function: "buy L164",
                  module: "mobileApp"
                }
                this.logProvider.addError(error);
                this.logProvider.logErrors(error);
                this.logProvider.sendErrorViaEmail(error);
                this.hideLoader();
              }
            })
          });
        });
      }
    } catch (e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        userId: this.user.email,
        page: "CheckoutPage",
        function: "buy L189",
        module: "mobileApp"
      }
      this.logProvider.addError(error)
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
      this.hideLoader();
    }
  }

  confirmTA() {
    this.loadingProvider.present('Creando el pedido...');
    this.generalProvider.getServerTime().then(() => {
      let takeAwayOpening = new TakeAwayOpening();
      takeAwayOpening.userId = this.user.id;
      takeAwayOpening.storeId = this.store.id;
      takeAwayOpening.userName = this.user.name;
      takeAwayOpening.observations = this.guestComment;
      takeAwayOpening.extras = [];
      takeAwayOpening.orders = [];

      if (this.isBooking) {
        this.takeAwayOpening = this.takeAwayProvider.addOrderToTakeAwayOpening(this.cart.stores, takeAwayOpening, this.guestComment);
        this.nav.push(PayTACheckoutPage, {
          store: this.store,
          takeAwayOpening: this.takeAwayOpening,
          cart: this.cart,
          isBooking: this.isBooking,
          bookingRef: this.bookingRef,
          guestComment: this.guestComment
        });
      } else {
        this.takeAwayOpening = this.takeAwayProvider.addOrderToTakeAwayOpening(this.cart.stores, takeAwayOpening, this.guestComment);
        this.nav.push(PayTACheckoutPage, {
          store: this.store,
          takeAwayOpening: this.takeAwayOpening,
          cart: this.cart,
          bookingRef: this.bookingRef,
          guestComment: this.guestComment
        });
      }
      this.hideLoader();
    });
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
    for (let i = 0; i < this.cart.stores.length; i++) {
      this.cart.stores[i].subTotal = 0;
    }
  }

  checkActiveItems() {
    this.itemProvider.findByStoreId(this.store.id, 'name', 'asc').then(res => {
      let listItems: any = res;
      let item;
      this.cart.stores.forEach(cartStore => {
        cartStore.items.forEach(cartItem => {
          item = listItems.find(i => {
            return i.id == cartItem.id;
          });
          if (item && !item.isActive)
            this.forcedRemoveItem(cartItem);
        });
      });
    })
  }


  forcedRemoveItem(cartItem) {
    this.remove(cartItem, cartItem.quantity);
    this.alertCartChanges();
  }

  alertCartChanges() {
    this.swalProvider.showInfo('Un producto de tu carrito ya no está disponible.', 'warning');
  }

  ionViewWillLeave() {
    if (this.userSubscription) {
      this.userSubscription.unsubscribe();
    }
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    this.hideLoader();
  }
  hideLoader() {
    this.loadingProvider.dismiss();
  }
}
