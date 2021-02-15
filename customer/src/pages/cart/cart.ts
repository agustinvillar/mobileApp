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
import { TableOpeningLandingPage } from '../tableOpeningLanding/tableOpeningLanding';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';
import { User } from '../../models/user';
import { Subscription } from 'rxjs';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { TakeAwayOpeningProvider } from '../../providers/takeAway/takeAway';
import { PayTACheckoutPage } from '../payTACheckout/payTACheckout';
import { SwalProvider } from '../../providers/swal/swal';
import { SRIntegrationProvider } from '../../providers/SRIntegration/SRIntegration';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { LoadingProvider } from '../../providers/loading/loading';
import { AdminNotificationBadgesProvider } from '../../providers/adminNotificationBadges/adminNotificationBadges';
import { BookingProvider } from '../../providers/booking/booking';
import { ERROR_BOOKING_WAS_CANCELED } from '../../providers/errors';
import * as Enums from '../../providers/enums';
import { Market } from '../../models/market';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { Extra } from '../../models/extra';
import { ExtrasModalPage } from '../extrasModal/extrasModal';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { Order } from '../../models/order';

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
  extrasAvailable: Array<any> = [];
  extrasSeleccionados?: Array<Extra> = [];
  user: User;
  userSubscription: Subscription;
  subscription: Subscription;
  orderSwal: any;
  bookingSubscription: Subscription;
  immediateTA?:boolean;
  marketPlace:Market;

  constructor(
    public nav: NavController, public cartProvider: CartProvider, public tableProvider: TableProvider,
    public navParams: NavParams, public menuCtrl: MenuController, public platform: Platform, public itemProvider: ItemProvider,
    public logProvider: LogProvider, public loadingProvider: LoadingProvider, public generalProvider: GeneralProvider,
    public settingsProvider: SettingsProvider, public orderProvider: OrderProvider, public storeProvider: StoreProvider,
    public takeAwayProvider: TakeAwayOpeningProvider, public userProvider: UserProvider, public modalCtrl: ModalController,
    private swalProvider: SwalProvider, public adminNotificationBadgesProvider: AdminNotificationBadgesProvider,
    public bookingProvider:BookingProvider, public srIntegrationProvider: SRIntegrationProvider,
    private analyticsProvider: AnalyticsProvider, public commonCodeProvider: CommonCodeProvider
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

    if(this.bookingRef){
      this.bookingSubscription = this.bookingProvider.bookingsSubject.subscribe(res=>{
        let books:any = res;
        let found = books.find(b=>{
          return this.bookingRef == b.id;
        })
        if(found && found.bookingState == Enums.bookingStatus.Cancelada){
          this.swalProvider.showInfo(ERROR_BOOKING_WAS_CANCELED,'error');
          this.nav.popToRoot();
        }
      })
    }
    this.subscription = this.storeProvider.storesSubject.subscribe(res => {
      let restoExist = res.find(sto => {
        return sto.id == this.store.id;
      })
      if (restoExist) {
        this.store = restoExist;
        this.checkIfItsEditing(restoExist);
        this.checkActiveItems();
        this.initExtras();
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
      if(this.nav.canGoBack()){
        this.nav.pop();
      }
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
    const swal = await this.swalProvider.showGeneric({
      title: `¿Deseas finalizar el pedido?`,
      type: 'question',
      options: {
        showCancelButton: true,
        confirmButtonText: 'confirmar',
        cancelButtonText: 'volver',
        allowOutsideClick: false,
        allowEscapeKey: false
      }
    });
    if (swal.value) {
      if (this.isTakeAway || this.isBooking || this.marketPlace || this.immediateTA) {
        this.isBooking ?
          this.analyticsProvider.logButtonClicked('mn_payOrderBooking', 'CART') :
          this.analyticsProvider.logButtonClicked('mn_payOrderTA', 'CART');
        this.confirmTA();
      } else {
        this.confirmTableOrder();
      }
    }
  }

  async confirmTableOrder() {
    if (this.guestComment == undefined || this.guestComment == null) {
      this.guestComment = '';
    }
    this.loadingProvider.present('Creando el pedido...');
    let totalToPay = 0;

    try {
      let address: any = "" + this.commonCodeProvider.getTableNumberToShow(this.currentTableOpening);
      totalToPay += Number(this.cart.total);
      let items = [];
      let itemMessage = "";
      let logoImage = this.cart.store.logoImage;

      this.addExtrasAsOrder();
      for (let item of this.cart.items) { items.push(item); }
      if (items) {
        itemMessage = items.length > 1 ?
          items[0].name + " y " + (items.length - 1) + " items más" :
          itemMessage = items[0].name + "";
      }

      if (!this.currentTableOpening.closed) {
        const increDate = await this.generalProvider.getServerIncrementalAndDate();
        const orderNum: any = await this.settingsProvider.getOrderNumberAndIncrease();

        try {                
          const orders: Order[] = await this.orderProvider.add({
            items: this.cart.items, 
            address: address, 
            tableOpeningFamilyId: this.currentTableFamily.id, 
            tableOpeningId: this.currentTableOpening.id,  
            userName: this.currentTableOpening.userName, 
            guestComment: this.guestComment, 
            incremental: increDate.Number, 
            time: increDate.Date, 
            store: this.cart.store,
            logoImage: logoImage, 
            orderNum: orderNum
          });
          this.hideLoader();
          await this.swalProvider.showInfo(
            "<p>¡Tu pedido ha sido creado!</p>" +
            "<p>Podrás ver los cambios de estado de tu pedido en 'Ver mi pedido'. Te enviaremos notificaciones cuando se actualice el estado.</p>" +
            "<p>¡Recuerda que siempre puedes pedir asistencia a un mozo!</p>",
            "success"
          );
          this.cartProvider.emptyCart();
          if (!this.currentTableOpening.closed) {
            this.nav.setRoot(
              TableOpeningLandingPage,
              { store: this.store, tableOpening: this.currentTableFamily }
            );
          }

          await this.orderProvider.addOrderFamily({
            items: items, 
            store: this.cart.store,
            address: address, 
            openingId: this.currentTableFamily.id, 
            orderType: Enums.orderType.Mesa, 
            userName: this.currentTableOpening.userName
          });
          this.storeProvider.updateTableNotification(this.store, address);
          this.adminNotificationBadgesProvider.addNotificationTableActivity(this.currentTableFamily.storeId);
          const familyOrders = await this.orderProvider.getAllFamilyOrdersQuery(this.currentTableFamily.id);
          await this.tableProvider.setTableOpeningAddTotalToPay(this.currentTableOpening, totalToPay, itemMessage, this.currentTableFamily.culteryPricePerHead, familyOrders);
          if (this.srIntegrationProvider.isSRStore(this.store)) {
            this.srIntegrationProvider.sendOrdersToSoftRestaurant({
              store: this.store, 
              orders: orders, 
              tableNumber: this.currentTableOpening.tableNumber, 
              tableOpening: this.currentTableOpening,
              paymentId : 0
            });
          }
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
      takeAwayOpening.userPhone = this.user.phone || null;
      takeAwayOpening.observations = this.guestComment;
      takeAwayOpening.extras = [];
      for (let extra of this.extrasSeleccionados) {
        takeAwayOpening.extras.push(extra);
      }
      takeAwayOpening.orders = [];
      
      this.takeAwayOpening = this.takeAwayProvider.addOrderToTakeAwayOpening(this.cart, takeAwayOpening, this.guestComment);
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
          immediateTA:this.immediateTA,
          market:this.marketPlace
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
      this.extrasAvailable = this.store.extras.filter(extra => {
        return this.isTakeAway && !this.isBooking ? 
          extra.type === Enums.extraType.TakeAway : 
          extra.type === Enums.extraType.Mesa
      });
      this.extrasAvailable.forEach(extra => {
        extra.checked = false;
      });
    }

    // if (!this.isTakeAway && !this.currentTableOpening.extras) {
    //   this.currentTableOpening.extras = new Array<Extra>();
    // }
  }
  selectExtras() {
    const extrasModal = this.modalCtrl.create(
      ExtrasModalPage, 
      { extras: this.extrasAvailable },
      { cssClass: "modal-auto-height" }
    );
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

  addExtrasAsOrder() {
    let extrasNames = 'Extras:';
    this.extrasSeleccionados.forEach(extra => { 
      extrasNames+= ' ' + extra.name + ','; 
    });
    if (extrasNames != 'Extras:') {
      this.cart.items.push({
        'isExtra': true,
        'name': extrasNames.slice(0, -1),
        'price': this.extrasTotal,
        'subTotal': this.extrasTotal,
        'total': this.extrasTotal,
        'quantity': 1,
        'storeId': this.cart.store.id,
        'options': []               
      });
      this.removeExtras();
    }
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
    if(this.bookingSubscription) this.bookingSubscription.unsubscribe();
    this.hideLoader();
  }
  hideLoader() {
    this.loadingProvider.dismiss();
  }

  returnItemTotal(total){
    return Number(total).toFixed(2);
  }
}
