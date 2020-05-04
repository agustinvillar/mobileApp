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
import { SwalProvider } from '../../providers/swal/swal';
import { LoadingProvider } from '../../providers/loading/loading';

@Component({
  selector: 'page-cart',
  templateUrl: 'cart.html'
})
export class CartPage {
  cart: Cart;
  currentTableOpening: TableOpening;
  takeAwayOpening: TakeAwayOpening;
  isTakeAway: boolean = false;
  store: any;
  isBooking: boolean;
  bookingRef: string;
  guestComment: string;
  showCurrentTotal: number;
  extrasAvailable: Array<any>;
  extrasTotal: number;
  extrasSeleccionados?: Array<Extra>;
  user: User;
  userSubscription: Subscription;
  orderSwal: any;
  itemMessage: string;
  totalToPay: number;

  constructor(public nav: NavController, public cartProvider: CartProvider, public tableProvider: TableProvider,
    public navParams: NavParams, public menuCtrl: MenuController, public platform: Platform, public itemProvider: ItemProvider,
    public logProvider: LogProvider, public loadingProvider: LoadingProvider, public generalProvider: GeneralProvider,
    public settingsProvider: SettingsProvider, public orderProvider: OrderProvider, public storeProvider: StoreProvider,
    public takeAwayProvider: TakeAwayOpeningProvider, public userProvider: UserProvider, public modalCtrl: ModalController,
    private swalProvider: SwalProvider
  ) {
    this.cart = this.cartProvider.get();
    this.isTakeAway = this.navParams.get('isTakeAway');
    this.store = this.navParams.get('store');
    this.bookingRef = this.navParams.get('bookingRef');
    this.isBooking = this.navParams.get('isBooking');
    this.userSubscription = this.userProvider.getCurrent().subscribe(user => {
      this.user = user;
    })
    if (!this.isTakeAway) {
      this.currentTableOpening = tableProvider.getCurrentTableOpening();
    }
    menuCtrl.enable(false);
    this.checkActiveItems();
    // this.initExtras();
    this.showCurrentTotal = this.cart.total;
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
    this.cartProvider.removeItem(restId, 1);
    if (this.cartProvider.get().items.length <= 0) {
      this.nav.pop();
    }
  }

  buy() {
    if (this.isTakeAway || this.isBooking) {
      this.confirmTA();
    } else {
      this.confirmTableOrder();
    }
  }

  confirmOrder() {
    this.totalToPay = 0;
    this.totalToPay += Number(this.cart.total);
    this.itemMessage = "";
    let orders = [];
    let order;
    let cart = this.cartProvider.get();
    for (let cartItem of cart.items) {
      order = {
        total: cartItem.subTotal,
        item: cartItem,
        comments: cartItem.review,
      }
      orders.push(order);
    }
    if (cart.items) {
      if (cart.items.length > 1) {
        this.itemMessage = cart.items[0].name + " y " + (cart.items.length - 1) + " items más";
      } else {
        this.itemMessage = cart.items[0].name + "";
      }
    }
    return orders;
  }

  confirmTableOrder() {
    this.loadingProvider.present('Creando el pedido...');
    let address: any = "" + this.currentTableOpening.tableNumber;
    let orders = this.confirmOrder();
    try {
      this.generalProvider.getServerTime().then(time => {
        this.generalProvider.getServerIncremental().then(incremental => {
          this.settingsProvider.getOrderNumberAndIncrease().then(orderNum => {
            try {
              this.orderProvider.add(orders, address, this.currentTableOpening.id, 'Mesas', "", null, null, this.currentTableOpening.userName, time, this.store.id, this.store.name, orderNum);
              this.tableProvider.setTableOpeningAddTotalToPay(this.currentTableOpening, this.totalToPay, this.itemMessage, this.guestComment);
              this.storeProvider.updateTableNotification(this.store, address).then(() => {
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
                    { store: this.store, tableOpening: this.currentTableOpening }
                  );
                }
              });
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
    let orders = this.confirmOrder();
    this.generalProvider.getServerTime().then(() => {
      let takeAwayOpening = new TakeAwayOpening();
      takeAwayOpening.userId = this.user.id;
      takeAwayOpening.storeId = this.store.id;
      takeAwayOpening.userName = this.user.name;
      takeAwayOpening.observations = this.guestComment;
      takeAwayOpening.extras = [];
      for (let extra of this.extrasSeleccionados) {
        takeAwayOpening.extras.push(extra);
      }
      takeAwayOpening.orders = [];

      this.nav.push(PayTACheckoutPage, {
        store: this.store,
        takeAwayOpening: this.takeAwayOpening,
        cart: this.cart,
        orders: orders,
        isBooking: this.isBooking ? true : false,
        bookingRef: this.bookingRef,
        guestComment: this.guestComment
      });
      this.hideLoader();
    });
  }

  purgeCart() {
    this.cartProvider.clearCart();
  }

  emptyCart() {
    this.cartProvider.emptyCart();
    for (let i = 0; i < this.cart.items.length; i++) {
      this.cart.items = [];
      this.cart.total = 0;
    }
  }

  checkActiveItems() {
    this.cart.items.forEach(cartItem => {
      this.itemProvider.get(cartItem.id).subscribe(
        item => {
          if (!item.isActive)
            this.forcedRemoveItem(cartItem);
        }
      );
    });
  }

  forcedRemoveItem(cartItem) {
    this.remove(cartItem, cartItem.quantity);
    this.alertCartChanges();
  }

  alertCartChanges() {
    this.swalProvider.showInfo('Un producto de tu carrito ya no está disponible.', 'warning');
  }

  ionViewWillLeave() {
    this.userSubscription.unsubscribe();
  }
  hideLoader() {
    this.loadingProvider.dismiss();
  }
}
