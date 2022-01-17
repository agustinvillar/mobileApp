import { Component } from '@angular/core';
import { NavParams, NavController } from 'ionic-angular';

import { Market } from '../../models/market';
import { Store } from '../../models/store';
import { User } from '../../models/user';

import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { StoreProvider } from "../../providers/store/store";
import { CartProvider } from '../../providers/cart/cart';
import { LogEvents, Views } from '../../providers/enums';
import { LoadingProvider } from '../../providers/loading/loading';

import { AboutPage } from '../about/about';
import { MapPage } from '../map/map';

@Component({
  selector: 'page-promoStores',
  templateUrl: 'promoStores.html'
})

export class PromoStoresPage {
  navigation: number;
  user: User;
  marketPlace: Market;
  stores: Store[];

  constructor(
    private nav: NavController, 
    private navParams: NavParams, 
    private cartProvider: CartProvider,
    private analyticsProvider: AnalyticsProvider, 
    private loadingProvider: LoadingProvider,
    public storeProvider:  StoreProvider
  ) { 
    this.user = this.navParams.get('user');
    this.marketPlace = this.navParams.get('market');
    this.navigation = this.navParams.get('navigation');
    this.stores = this.navParams.get('stores');
    this.analyticsProvider.trackPage(Views.PROMOTION_STORE);
    this.filterPromos();
  }

  async seeDetails(store: Store) {
    this.analyticsProvider.logEvent(LogEvents.OPEN_RESTO_LIST);
    await this.loadingProvider.present();    
    if (await this.cartProvider.proceedToStore(store.id, this.navigation === 2)) {
      this.nav.push(AboutPage, { 
        store: store, 
        user: this.user, 
        immediateTA: this.navigation === 3, 
        market: this.marketPlace
      });
    }
  }
  
  /**
   * Filter if restaurants have active promotions
   */
  filterPromos(){
    this.stores = this.stores.filter((store: Store) => 
    this.storeProvider.checkIsPromo(store) ? store : false)
  }

  storesMap() {
    this.analyticsProvider.logEvent(LogEvents.SEE_RESTO_MAP);
    this.nav.push(MapPage, { stores: this.stores });
  }
}
