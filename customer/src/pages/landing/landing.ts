import { HomePage } from './../home/home';
import { Component } from '@angular/core';
import { NavController, Events, MenuController, Platform, ModalController, ModalCmp, Modal, Keyboard } from 'ionic-angular';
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
import { SearchPage } from '../search/search';
import { AboutPage } from '../about/about';
import { App } from 'ionic-angular';
import { Item } from '../../models/item';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { SettingsProvider } from '../../providers/settings/settings';
import { HomeList, HomeListStore, HomeListItem, ListAction } from '../../models/homeList';
import { Subscription } from 'rxjs';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { LogEvents, Views } from '../../providers/enums';
import { GO_BACK, OPEN_TABLE, SEARCH_PLACEHORDER_HOME, TEXT_OPEN_TABLE, TITLE_OPEN_TABLE } from '../../providers/messages';
import { Locals } from '../../providers/enums';
import { ModalRecommendedPage } from '../modal-recommended/modal-recommended';
import { INTERVAL_SUSCRIBE_TABLE } from '../../providers/constants';
import { StorageProvider } from '../../providers/storage/storage';


@Component({
  selector: 'page-landing',
  templateUrl: 'landing.html',
})
export class LandingPage {

  public user: User;
  public blockBook: boolean;
  public swalInprogress: boolean = false;
  public takeAwayItems: Item[];
  public stores: Store[] = [];
  public recommendedItems: Item[];
  public lists: HomeList[] = [];
  public listSubs: Subscription;
  public showModal: boolean = false;
  public recommendedModal: Modal;
  public searchTerm: String = '';
  readonly searchPlaceholder = SEARCH_PLACEHORDER_HOME;
  constructor(
    public navCtrl: NavController,
    public userProvider: UserProvider,
    public events: Events,
    public bookingProvider: BookingProvider,
    public menuCtrl: MenuController,
    public platform: Platform,
    public modalCtrl: ModalController,
    private swalProvider: SwalProvider,
    public cartProvider: CartProvider,
    public loadingProvider: LoadingProvider,
    private analyticsProvider: AnalyticsProvider,
    private app: App,
    public tableProvider: TableProvider,
    private storeProvider: StoreProvider,
    private settingsProvider: SettingsProvider,
    private commonCodeProvider: CommonCodeProvider,
    public storage: StorageProvider,
    private keyboard: Keyboard
  ) {
    menuCtrl.enable(true);
    this.analyticsProvider.trackPage(Views.LANDING);
    if (this.userProvider.isLoggedIn()) {
      this.userProvider.getCurrent().take(1).subscribe(usu => {
        this.user = usu;
        this.blockBook = false;
      });
    }
    this.checkCity();
    this.getHomeData();
  }

  async getHomeData() {
    this.listSubs = this.settingsProvider.homeListsSubject.subscribe((lists: HomeList[]) => {
      this.lists = lists;
    });
    if(this.userProvider.getCurrentUser()){
      await this.checkOpenTaBle();
    }
  }
  /**
   * check if the table is open
   */
  checkOpenTaBle = async () => {
    new Promise((resolve) => {
      let interval = setInterval(async () => {
        this.tableProvider.stopSubscriptionToTableFamily();
        this.userProvider.getCurrent().take(1).subscribe(usu => {
          this.user = usu;
          if (this.user.currentFamilyOpened) {
            this.storage.clearItem(Locals.SWAL_CUTLERY);
            this.tableProvider.InitializeSubscriptionToTableOpeningFamily(
              this.user.currentFamilyOpened
            );
            clearInterval(interval);
            resolve(true);
          }
        });
      }, INTERVAL_SUSCRIBE_TABLE)
    })
  }

  /**
   * OptionsCarrousel 
   * @param listItem 
   */
  async optionsCarrousel(listItem: HomeListStore, action: ListAction, list: number) {
    if (list != 0) {
      await this.goToStore(listItem, action);
    } else {
      await this.openModalStore(listItem);
    }
  }

  /**
   * Go to Store
   * @param listItem 
   * @param action 
   */
  async goToStore(listItem: HomeListStore | HomeListItem, action: ListAction) {
    try {
      await this.loadingProvider.present();
      action === ListAction.TakeAway ?
        this.userProvider.setNavigation(ViewTypes.TAKE_AWAY) :
        this.userProvider.setNavigation(ViewTypes.BOOKING);

      const store: Store = await this.storeProvider.getStoreById(listItem.storeId);
      await this.loadingProvider.dismiss();

      this.navCtrl.push(AboutPage, {
        store: store,
        user: this.user,
        immediateTA: false,
        market: false
      });
    } catch (err) {
      this.analyticsProvider.logEvent(LogEvents.ERROR_GO_STORE_RECOMMENDED);
      await this.loadingProvider.dismiss();
      this.swalProvider.showInfo(err, 'error');
    }
  }


  /**
   * Open Modal Store 
   * @param listItem 
   */
  async openModalStore(listItem: HomeListStore) {
    try {

      if (this.showModal) {
        return false;
      }
      this.showModal = true;
      const store: Store = await this.storeProvider.getStoreById(listItem.storeId);
      await this.loadingProvider.dismiss();
      this.recommendedModal = this.modalCtrl.create(
        ModalRecommendedPage, {
        store: store,
      },
        { cssClass: 'modal-recommended' }
      );
      this.recommendedModal.present();
      this.recommendedModal.onDidDismiss((data) => {
        this.showModal = false;
        if (data == ViewTypes.BOOKING || data == ViewTypes.TAKE_AWAY) {
          this.navCtrl.push(AboutPage, {
            store: store,
            user: this.user,
            immediateTA: false,
            market: false
          });
        }
        if (data == ViewTypes.JOIN_TABLE) {
          this.joinTable();
        }
        this.loadingProvider.dismiss();
      });
    } catch (err) {
      this.analyticsProvider.logEvent(LogEvents.ERROR_GO_STORE_RECOMMENDED);
      await this.loadingProvider.dismiss();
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
    this.events.subscribe("bookingIsClose", book => {
      let component = this.app.getActiveNavs()[0].getActive().component
      if (component == ModalCmp) component = this.app.getActiveNavs()[0].getActive().data.component;
      if (component != SelectBookingPage && component != ModalJoinTablePage && component != QrScannerPage) this.checkBook();
    });
  }

  ionViewWillLeave() {
    this.listSubs.unsubscribe();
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
            title: TITLE_OPEN_TABLE,
            lines: [TEXT_OPEN_TABLE],
            type: 'info',
            options: {
              'showCancelButton': true,
              'confirmButtonText': OPEN_TABLE,
              'cancelButtonText': GO_BACK
            }
          }).then(swal => {
            if (swal.value) {
              let component = this.app.getActiveNavs()[0].getActive().component;
              this.analyticsProvider.logEvent(LogEvents.OPEN_TABLE);
              if (component == ModalCmp) component = this.app.getActiveNavs()[0].getActive().data.component;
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

  async checkCity() {
    if (this.userProvider.isLocationChecked()) return;

    const locationAuth = await this.commonCodeProvider.isLocationAuthorized();
    const user = this.userProvider.getCurrentUser();
    if (user) this.userProvider.setLocationProvided(locationAuth);

    if (!user && !this.lists.length) {
      await this.loadingProvider.present();
      const userCityData = await this.userProvider.getGuestCityData();
      await this.settingsProvider.getHomeLists({ city: userCityData.city, department: userCityData.department });
      await this.loadingProvider.dismiss();
    }
  }

  async booking() {
    //Reservar mesa
    this.analyticsProvider.logEvent(LogEvents.BOOKING_SELECTED);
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
    //Comer en local
    this.analyticsProvider.logEvent(LogEvents.EAT_RESTAURANT_SELECTED);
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
    this.analyticsProvider.logEvent(LogEvents.TA_SELECTED);
    this.userProvider.setNavigation(ViewTypes.TAKE_AWAY);
    this.navCtrl.push(HomePage, { viewType: ViewTypes.TAKE_AWAY });
  }

  joinTable() {
    this.analyticsProvider.logEvent(LogEvents.EAT_RESTAURANT_SELECTED);
    this.user = this.userProvider.getCurrentUser();
    this.user ? this.modalCtrl.create(ModalJoinTablePage).present() : this.navCtrl.push(LoginPage, { loginNeeded: true });
  }
  /**
   * Close Keyboard search
   */
  search() {
    this.analyticsProvider.logEvent(LogEvents.SEARCH);
    this.keyboard.close();
    if(this.searchTerm){
      this.navCtrl.push(SearchPage, { searchTerm: this.searchTerm });
    }
  }

  logFocus() {
    this.analyticsProvider.logEvent(LogEvents.SEARCH);
  }

}
