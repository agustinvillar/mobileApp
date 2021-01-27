import { Component } from '@angular/core';
import { NavParams, NavController } from 'ionic-angular';

import { Market } from '../../models/market';
import { Store } from '../../models/store';
import { User } from '../../models/user';

import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { CartProvider } from '../../providers/cart/cart';
import { LoadingProvider } from '../../providers/loading/loading';

import { AboutPage } from '../about/about';
import { MapPage } from '../map/map';

@Component({
  selector: 'page-promoStores',
  templateUrl: 'promoStores.html'
})

export class PromoStoresPage {
  navigation: number;
  pageTitle: string;
  user: User;
  marketPlace: Market;
  stores: Store[];

  constructor(
    private nav: NavController, private navParams: NavParams, private cartProvider: CartProvider,
    private analyticsProvider: AnalyticsProvider, private loadingProvider: LoadingProvider
  ) { 
    this.user = this.navParams.get('user');
    this.marketPlace = this.navParams.get('market');
    this.navigation = this.navParams.get('navigation');
    this.stores = this.navParams.get('stores');
    this.pageTitle = this.navParams.get('pageTitle');
  }

  async seeDetails(store: Store) {
    this.analyticsProvider.logButtonClicked('mn_openRestoOnList', 'HOME');
    await this.loadingProvider.present();    
    if (await this.cartProvider.proceedToStore(store.id, this.navigation === 2)) {
      this.nav.push(AboutPage, { 
        store: store, 
        user: this.user, 
        immediateTA: this.navigation === 3, 
        market: this.marketPlace
      });
    }
    await this.loadingProvider.dismiss();
  }

  storesMap() {
    this.analyticsProvider.logButtonClicked('mn_seeRestaurantsMap', 'HOME');
    this.nav.push(MapPage, { stores: this.stores });
  }
}
