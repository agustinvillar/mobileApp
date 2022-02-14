import { Component } from '@angular/core';
import { NavParams, NavController, Modal, ModalController } from 'ionic-angular';

import { Market } from '../../models/market';
import { Store } from '../../models/store';
import { User } from '../../models/user';

import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { StoreProvider } from "../../providers/store/store";
import { CartProvider } from '../../providers/cart/cart';
import { LogEvents, Views } from '../../providers/enums';
import { LoadingProvider } from '../../providers/loading/loading';

import { UserProvider, ViewTypes } from '../../providers/user/user';
import { AboutPage } from '../about/about';
import { MapPage } from '../map/map';
import { SwalProvider } from '../../providers/swal/swal';

import { ModalRecommendedPage } from '../modal-recommended/modal-recommended';
import { ModalJoinTablePage } from '../modalJoinTable/modalJoinTable';
import { LoginPage } from '../login/login';

@Component({
  selector: 'page-promoStores',
  templateUrl: 'promoStores.html'
})

export class PromoStoresPage {
  navigation: number;
  user: User;
  marketPlace: Market;
  stores: Store[];
  viewType: number;

 
  public showModal: boolean = false;
  public fromRecommended: boolean = false;
  public recommendedModal: Modal;

  constructor(
      private nav: NavController,
      private navParams: NavParams,
      private cartProvider: CartProvider,
      private analyticsProvider: AnalyticsProvider,
      private loadingProvider: LoadingProvider,
      public storeProvider: StoreProvider,
      public swalProvider: SwalProvider,
      public userProvider: UserProvider,
      public modalCtrl: ModalController
  ) {
      this.user = this.navParams.get('user');
      this.marketPlace = this.navParams.get('market');
      this.navigation = this.navParams.get('navigation');
      this.viewType = this.navParams.get('viewType');
      this.stores = this.navParams.get('stores');
      this.stores.sort(function (a, b) {
        return a.distanceFromUser - b.distanceFromUser;
    });
      if(this.navParams.get('fromRecommended')){
        this.fromRecommended=true;
      }
      this.filterPromos();
      this.analyticsProvider.trackPage(Views.PROMOTION_STORE);
      this.loadingProvider.dismiss();
  }
  
  /**
   * Filter Promos
   */
  filterPromos(){
    this.stores = this.stores.filter((store: Store) => this.storeProvider.checkIsPromo(store) ? store : false)
  }

  async seeDetails(store: Store) {
    this.analyticsProvider.logEvent(LogEvents.OPEN_RESTO_LIST);
    await this.loadingProvider.present();
    if (this.fromRecommended) {
      await this.openModalStore(store);
    } else {
      if (await this.cartProvider.proceedToStore(store.id, this.navigation === 2)) {
        this.nav.push(AboutPage, {
          store: store,
          user: this.user,
          immediateTA: this.navigation === 3,
          market: this.marketPlace
        });
      }
    }
  }

  storesMap() {
      this.analyticsProvider.logEvent(LogEvents.SEE_RESTO_MAP);
      this.nav.push(MapPage, {
          stores: this.stores
      });
  }


  /**
   * Open Modal Store 
   * @param listItem 
   */
  async openModalStore(store: Store) {
      try {

          if (this.showModal) {
              return false;
          }
          this.showModal = true;
          this.recommendedModal = this.modalCtrl.create(
              ModalRecommendedPage, {
                  store: store,
              }, {
                  cssClass: 'modal-recommended'
              }
          );
          this.recommendedModal.present();
          this.recommendedModal.onDidDismiss((data) => {
              this.showModal = false;
              if (data == ViewTypes.BOOKING || data == ViewTypes.TAKE_AWAY) {
                  this.nav.push(AboutPage, {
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

  joinTable() {
    this.analyticsProvider.logEvent(LogEvents.EAT_RESTAURANT_SELECTED);
    this.user = this.userProvider.getCurrentUser();
    this.user ? this.modalCtrl.create(ModalJoinTablePage).present() : this.nav.push(LoginPage, { loginNeeded: true });
  }
}