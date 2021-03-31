import { HomePage } from './../home/home';
import { Component } from '@angular/core';
import { NavController, Events, MenuController, Platform, ModalController, ModalCmp } from 'ionic-angular';
import { ViewTypes, UserProvider } from '../../providers/user/user';
import { User } from '../../models/user';
import { BookingProvider } from '../../providers/booking/booking';
import { SelectBookingPage } from '../selectBooking/selectBooking';
import { SwalProvider } from '../../providers/swal/swal';
import { ModalJoinTablePage } from '../modalJoinTable/modalJoinTable';
import { CartProvider } from '../../providers/cart/cart';
import { LoginPage } from '../login/login';
import { LoadingProvider } from '../../providers/loading/loading';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { TableProvider } from '../../providers/table/table';
import { QrScannerPage } from '../qrScanner/qrScanner';
import { App } from 'ionic-angular';
import { Item } from '../../models/item';
import { ItemProvider } from '../../providers/item/item';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { AboutPage } from '../about/about';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { SettingsProvider } from '../../providers/settings/settings';

@Component({
  selector: 'page-landing',
  templateUrl: 'landing.html',
})
export class LandingPage {
  user: User;
  taDeliveryLabel: string;
  blockBook: boolean;
  swalInprogress: boolean = false;
  takeAwayItems: Item[];
  stores: Store[] = [];
  recommendedItems: Item[];

  constructor(
    public navCtrl: NavController, public userProvider: UserProvider, public events: Events,
    public bookingProvider: BookingProvider, public menuCtrl: MenuController, public platform: Platform,
    public modalCtrl: ModalController, private swalProvider: SwalProvider, public cartProvider: CartProvider,
    public loadingProvider: LoadingProvider, private analyticsProvider: AnalyticsProvider, private app: App,
    public tableProvider: TableProvider,  private itemProvider: ItemProvider, private storeProvider: StoreProvider,
    private commonCodeProvider: CommonCodeProvider, private settingsProvider: SettingsProvider
  ) {
    if (this.userProvider.isLoggedIn()) {
      this.userProvider.getCurrent().take(1).subscribe(usu => {
        this.user = usu;
        this.blockBook = false;
      });
    }
    this.taDeliveryLabel = this.settingsProvider.getDeliveryEnabled() ? 'pedido' : 'take away';
    this.getHomeData();
  }

  async getHomeData() {   
    this.storeProvider.storesSubject.take(1).subscribe(async (stores: Store[]) => {
      this.recommendedItems = await this.itemProvider.getHomeRecommended(stores, 10, this.userProvider.getCurrentUser(), 3);
      this.takeAwayItems = this.commonCodeProvider.cloneArray(this.recommendedItems).sort(() => Math.random() - 0.5);
      let sub = this.storeProvider.storesSubject.subscribe((stores: Store[]) => {
        for (const store of stores) {
          if (['RestoFede', 'Prueba Ejecutivos', 'Sandra Rest'].includes(store.name)) this.stores.push(store);
        }
        if (this.stores.length) sub.unsubscribe();
      });
    });
  }

  async goToStore(listItem) {
    try {
      const storeId = listItem.storeId || listItem.id;
      listItem.storeId ? this.userProvider.setNavigation(3) : this.userProvider.setNavigation(2);
      
      const store: Store = await this.storeProvider.getStoreById(storeId);
      this.navCtrl.push(AboutPage, { 
          store: store, 
          user: this.user,
          immediateTA: false,
          market: false
      });
    } catch (err) {
      this.swalProvider.showInfo(err, 'error');
    }
  }

  async ionViewWillEnter() {
    this.loadingProvider.dismiss();
    let menu = this.menuCtrl.get();
    menu.swipeEnable(true);
    this.menuCtrl.enable(true);
    this.platform.registerBackButtonAction(() => {
      if (this.navCtrl.canGoBack()) {
        this.navCtrl.pop();
      }
    });
    this.events.subscribe('menu:opened', () => {
      this.platform.registerBackButtonAction(() => {
        if (this.navCtrl.canGoBack()) {
          this.navCtrl.pop();
        }
      });
    });
    menu.swipeEnable(true);
    this.events.subscribe('menu:closed', () => {
      let menu = this.menuCtrl.get('myMenu')
      menu.swipeEnable(true);
    });
    this.events.subscribe("bookingIsClose", book => {
      let component = this.app.getActiveNav().getActive().component
      if (component == ModalCmp) component = this.app.getActiveNav().getActive().data.component;
      if (component != SelectBookingPage && component != ModalJoinTablePage && component != QrScannerPage) this.checkBook();
    });
  }

  ionViewWillLeave() {
    this.events.unsubscribe('menu:closed');
    this.events.unsubscribe('menu:opened');
    this.events.unsubscribe('bookingIsClose');
  }

  async checkBook() {
    let book = this.bookingProvider.bookingCloseToNow;
    new Promise<null>(resolve => {
      if (
        book &&
        !this.tableProvider.getCurrentTableOpening() &&
        !this.swalInprogress && this.navCtrl.getActive().component !== ModalJoinTablePage &&
        this.navCtrl.getActive().component !== QrScannerPage
      ) {
        this.swalInprogress = true;
        this.blockBook = true;
        setTimeout(() => {
          this.swalProvider.showGeneric({
            title: `reserva próxima`,
            lines: [`¿deseas abrir una mesa?`],
            type: 'info',
            options: {
              'showCancelButton': true,
              'confirmButtonText': 'abrir mesa',
              'cancelButtonText': 'volver'
            }
          }).then(swal => {
            if (swal.value) {
              let component = this.app.getActiveNav().getActive().component;
              if (component == ModalCmp) component = this.app.getActiveNav().getActive().data.component;
              if (!this.tableProvider.getCurrentTableOpening() && component !== ModalJoinTablePage && component !== QrScannerPage) {
                this.navCtrl.push(ModalJoinTablePage, { storeId: book.store.id, booking: book });
              }
            }
            this.swalInprogress = false;
            resolve(null);
          })
        }, 100);
      } else {
        resolve(null);
      }
    })

  }

  async booking() {
    //Reservar mesa
    this.analyticsProvider.logButtonClicked('mn_bookingSelected', 'LANDING');
    let cart = this.cartProvider.get();
    if (cart && cart.total > 0) {
      const swal = await this.swalProvider.showClearCartEnter();
      if (swal.value) {
        this.cartProvider.emptyCart();
        this.proceedBooking();
      }
    } else {
      this.proceedBooking()
    }
  }

  proceedBooking() {
    this.checkBook();
    if (!this.blockBook) {
      this.userProvider.setNavigation(ViewTypes.BOOKING);
      this.navCtrl.push(HomePage, { viewType: ViewTypes.BOOKING });
    }
  }

  scheduledDish() {
    //Plato programado
    this.userProvider.setNavigation(ViewTypes.BOOKING);
    this.navCtrl.push(HomePage, { viewType: ViewTypes.SCHEDULE_DISH });
  }

  async eatInRestaurant() {
    //Comer en restaurante
    this.analyticsProvider.logButtonClicked('mn_eatInRestaurantSelected', 'LANDING');
    let cart = this.cartProvider.get();
    if (cart && cart.total > 0) {
      const swal = await this.swalProvider.showClearCartEnter();
      if (swal.value) {
        this.cartProvider.emptyCart();
        this.proceedEatInRestaurant();
      }
    } else {
      this.proceedEatInRestaurant();
    }
  }

  proceedEatInRestaurant() {
    this.checkBook();
    if (!this.blockBook) {
      this.userProvider.setNavigation(ViewTypes.EAT_IN_RESTAURANT);
      this.navCtrl.push(HomePage, { viewType: ViewTypes.EAT_IN_RESTAURANT });
    }
  }
  takeAway() {
    //Takeaway
    this.analyticsProvider.logButtonClicked('mn_takeAwaySelected', 'LANDING');
    this.userProvider.setNavigation(ViewTypes.TAKE_AWAY);
    this.navCtrl.push(HomePage, { viewType: ViewTypes.TAKE_AWAY });
  }

  joinTable() {
    this.analyticsProvider.logButtonClicked('mn_joinTable', 'LANDING');
    this.user = this.userProvider.getCurrentUser();
    this.user ? this.modalCtrl.create(ModalJoinTablePage).present() : this.navCtrl.push(LoginPage, { loginNeeded: true });
  }

}
