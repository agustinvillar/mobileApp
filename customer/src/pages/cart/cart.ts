import { Component } from '@angular/core';
import { NavController, NavParams, MenuController, Platform, Loading, LoadingController, ModalController } from 'ionic-angular';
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
import { HomePage } from '../home/home';

@Component({
  selector: 'page-cart',
  templateUrl: 'cart.html'
})
export class CartPage {
  // cart data
  cart: Cart;
  currentTableOpening : TableOpening;
  takeAwayOpening: TakeAwayOpening;
  isTakeAway: boolean = false;
  store: any;
  isBooking: boolean;
  bookingRef: string;
  guestComment: string;
  showCurrentTotal: number;
  extrasAvailable: Array<any>;
  extrasTotal: number;
  extrasSeleccionados?:Array<Extra>;
  user: User;
  userSubscription: Subscription;
  subscription: Subscription;
  loading: Loading;
  orderSwal: any;

  constructor(public nav: NavController, public cartProvider: CartProvider, public tableProvider: TableProvider,
    public navParams: NavParams, public menuCtrl: MenuController, public platform: Platform, public itemProvider: ItemProvider,
    public logProvider: LogProvider, public loadingCtrl: LoadingController, public generalProvider: GeneralProvider,
    public settingsProvider: SettingsProvider, public orderProvider: OrderProvider, public storeProvider: StoreProvider, 
    public takeAwayProvider: TakeAwayOpeningProvider, public userProvider: UserProvider, public modalCtrl: ModalController, 
    private swalProvider: SwalProvider
    ) {
    this.cart = this.cartProvider.get();
    this.isTakeAway = this.navParams.get('isTakeAway');
    this.store = this.navParams.get('store');
    this.bookingRef = this.navParams.get('bookingRef');
    this.isBooking = this.navParams.get('isBooking');
    this.userSubscription = this.userProvider.getCurrent().subscribe(user =>{
      this.user = user;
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
  
    if (!this.isTakeAway){
      this.currentTableOpening = tableProvider.getCurrentTableOpening();
    }
    menuCtrl.enable(false);   
    this.checkActiveItems(); 
    this.initExtras();
    this.showCurrentTotal = this.cart.total;
  }

  checkIfItsEditing(store) {
    if (store.isEditing || !store.inProduction || store.isBlocked) {
      this.swalProvider.showInfo('El restaurante está en mantenimiento', 'error');
      this.cartProvider.emptyCart();
      this.nav.push(HomePage);
    }
  }

  initExtras() {
    this.extrasSeleccionados = [];
    if (this.store.extras) {      
      this.extrasAvailable = this.store.extras.filter(extra => {
        if (this.isTakeAway && !this.isBooking) {
          return extra.type === Enums.extraType.TakeAway
        } else { 
          return extra.type === Enums.extraType.Mesa
        }
      });
    } else {
      this.extrasAvailable = [];
    }
    this.extrasAvailable.forEach(extra => {
      extra.checked = false;
    });

    if(!this.isTakeAway && !this.currentTableOpening.extras){
      this.currentTableOpening.extras = new Array<Extra>();
    }
  }

  // plus quantity
  addQty(item) {
    this.cartProvider.addQty(item.id, 1, item.options);
  }
  ionViewWillEnter(){
    this.platform.registerBackButtonAction(() =>{
      this.nav.pop();
    })
  }

  goBack() {
    this.nav.pop();    
  }

  // minus quantity
  minusQty(item) {
    if (item.quantity < 2) {
      return ;
    }

    this.cartProvider.removeItem(item,1);
  }

  // remove item from cart
  remove(restId, index) {
    this.cartProvider.removeItem(restId, index);
    this.updateCartTotal();
    if (this.cartProvider.calculateItemsCount() == 0) {
      this.nav.pop();
    }
  }

  selectExtras() {
    const extrasModal = this.modalCtrl.create(
      ExtrasModalPage, 
      {
        extras: this.extrasAvailable
      }
    );
    extrasModal.present();

    extrasModal.onDidDismiss((selectedExtras: Array<any>) => {
      this.extrasSeleccionados = selectedExtras;
      this.seleccioneExtras();
    });  
  }

  removeExtras() {
    this.initExtras();
    this.seleccioneExtras();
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
    this.loading = this.loadingCtrl.create({
      content: 'creando el pedido...',
    });
    this.loading.present();
    let totalToPay = 0;

    this.currentTableOpening.extras = new Array<Extra>();
    if(this.extrasSeleccionados){
      for(let extra of this.extrasSeleccionados){
        this.currentTableOpening.extras.push(extra);
        this.cart.total +=  Number(extra.price);
        totalToPay +=  Number(extra.price);
      }
    }

    try{ 
      let address: any = ""+this.currentTableOpening.tableNumber;
      totalToPay += Number(this.cart.total);
      let items =[];
      let itemMessage = "";
      let orders = [];
      let storeId = '';
      let storeName = "";
      for (let i in this.cart.stores) {
        if (this.cart.stores[i] && this.cart.stores[i].items && this.cart.stores[i].items.length) {
          if(this.cart.stores[i].items[0]){
            items.push(this.cart.stores[i].items[0]);
            orders.push(this.cart.stores[i]);
            storeId = this.cart.stores[i].id;
            storeName = this.cart.stores[i].name;
          }
        }
      }
      
      //agrego extra como orden para verlo en el admin, lo mejor seria manejarlo siempre como extra en OrderFamily
      this.currentTableOpening.extras.forEach(extra => {
        orders.push({
          'items': [{
              'name' : extra.name, 
              'price': +extra.price,
              'subTotal': +extra.price,
              'quantity': 1
            }]
          });
      });
      
      if(items){
        if(items.length>1){
          
          itemMessage =  items[0].name+" y "+(items.length-1)+" items más";
        }else{
          itemMessage = items[0].name+"";
        }
      }
      
      this.generalProvider.getServerTime().then(time => {
        this.generalProvider.getServerIncremental().then(incremental => {
          this.settingsProvider.getOrderNumberAndIncrease().then( orderNum => {
            try{ 
              this.orderProvider.add(orders, address, this.currentTableOpening.id, 'Mesas',"", false, null, null, this.currentTableOpening.userName,"", incremental, time, storeId, storeName, orderNum);
              this.orderProvider.addOrderFamily(items,address, this.currentTableOpening.id, 'Mesas', undefined, false, null, null, this.currentTableOpening.userName, this.cart.stores[0].id,storeName, this.currentTableOpening.extras);
              this.tableProvider.setTableOpeningAddTotalToPay(this.currentTableOpening, totalToPay,itemMessage, this.guestComment);
              this.storeProvider.updateTableNotification(this.store, address).then(() => {
                this.hideLoader();
                this.swalProvider.showInfo(
                  "<p>Tu pedido ha sido creado y está a la espera de confirmación del restaurante.</p>" +
                  "<p>Podrás ver los cambios de estado de tu pedido en 'Ver mi pedido'. Te enviaremos notificaciones cuando se actualice el estado.</p>" +
                  "<p>¡Recuerda que siempre puedes pedir asistencia a un mozo!</p>", 
                  "success"
                );
                this.cartProvider.emptyCart();
                if(!this.currentTableOpening.closed){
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
    this.loading = this.loadingCtrl.create({
      content: 'creando pedido...',
    });
    this.loading.present();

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

      if (this.isBooking) {
        this.takeAwayOpening = this.takeAwayProvider.addOrderToTakeAwayOpening(this.cart.stores, takeAwayOpening, this.guestComment);
        this.nav.push(PayTACheckoutPage, {
          store: this.store,
          takeAwayOpening: this.takeAwayOpening,
          cart: this.cart,
          isBooking: this.isBooking,
          bookingRef: this.bookingRef,
          guestComment : this.guestComment
        });
      } else {
        this.takeAwayOpening = this.takeAwayProvider.addOrderToTakeAwayOpening(this.cart.stores, takeAwayOpening, this.guestComment);
        this.nav.push(PayTACheckoutPage, {
          store: this.store,
          takeAwayOpening: this.takeAwayOpening,
          cart: this.cart,
          bookingRef: this.bookingRef,
          guestComment : this.guestComment
        });
      }      
      this.hideLoader();
    });
  }

  seleccioneExtras(){    
    this.extrasTotal = 0;
    for(let extra of this.extrasSeleccionados){
      this.extrasTotal += Number(extra.price);
    }
    this.updateCartTotal();
  }

  updateCartTotal() {
    this.extrasTotal = this.extrasTotal || 0;
    this.showCurrentTotal = this.cart.total+this.extrasTotal;
  }

  purgeCart(){
    this.cartProvider.clearCart();
  }

  emptyCart(){
    this.cartProvider.emptyCart();
    for  (let i = 0; i < this.cart.stores.length ; i++){
      this.cart.stores[i].subTotal = 0;
    }
  }

  checkActiveItems() {
    this.cart.stores.forEach(cartStore => {
      cartStore.items.forEach(cartItem => {
        this.itemProvider.get(cartItem.id).subscribe(
          item => {
            if (!item.isActive)
              this.forcedRemoveItem(cartItem);
          }
        );
      });
    });
  }

  forcedRemoveItem(cartItem) {
    this.remove(cartItem, cartItem.quantity);
    this.alertCartChanges();
  }

  alertCartChanges() {
    this.swalProvider.showInfo('Un producto de tu carrito ya no está disponible.', 'warning');
  }

  ionViewWillLeave(){
    this.userSubscription.unsubscribe();
    this.subscription.unsubscribe();
  }
  hideLoader() {
    if (this.loading) { this.loading.dismiss(); this.loading = null; }
  }
}
