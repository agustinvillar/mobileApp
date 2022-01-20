import { Component } from '@angular/core';
import { NavParams, ViewController, Nav } from 'ionic-angular';
import { NewsMessage } from '../../models/news';
import { NewsProvider } from '../../providers/news/news';
import { LoadingProvider } from '../../providers/loading/loading';
import { CartProvider } from '../../providers/cart/cart';
import { SwalProvider } from '../../providers/swal/swal';
import { AboutPage } from '../about/about';
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';
import { restoPushType, Views } from '../../providers/enums';
import { StoreProvider } from '../../providers/store/store';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { LOADING_LOCAL } from '../../providers/messages';


@Component({
  selector: 'page-newsmodal',
  templateUrl: 'newsmodal.html',
})
export class NewsmodalPage {

  menews: NewsMessage;
  user: User;
  nav: Nav;

  constructor(public navParams: NavParams, public newsProvider: NewsProvider,
    private viewCtrl: ViewController, private loadingProvider: LoadingProvider, private cartProvider: CartProvider,
    private swalProvider: SwalProvider, private userProvider: UserProvider, public analyticsProvider: AnalyticsProvider,
    private storeProvider: StoreProvider) {
    this.menews = navParams.get('news');
    this.nav = navParams.get('nav');
    this.analyticsProvider.trackPage(Views.NEWS);
  }

  deleteNew() {
    this.viewCtrl.dismiss();
    this.newsProvider.deleteNewForUser(this.menews);
  }

  async goToStore(storeId) {
    this.viewCtrl.dismiss();
    this.showLoader();
    this.user = await this.userProvider.getCurrentUser();
    let store = this.storeProvider.findStoreById(storeId);
    if (store) {
      if (this.cartProvider.calculateItemsCount() > 0 && this.cartProvider.get().store.id != store.id) {
        const swal = await this.swalProvider.showClearCartEnter();
        if (swal.value) {
          this.cartProvider.emptyCart();
          if (this.menews.pushStoreType == restoPushType.RESERVA)
            this.nav.push(AboutPage, { store: store, user: this.user, immediateTA: false, market: null, menuSelected: true, direction: 0 });
          else
            this.nav.push(AboutPage, { store: store, user: this.user, immediateTA: false, market: null, menuSelected: true, direction: 2 });
        }
      } else {
        if (this.menews.pushStoreType == restoPushType.RESERVA)
          this.nav.push(AboutPage, { store: store, user: this.user, immediateTA: false, market: null, menuSelected: true, direction: 0 });
        else
          this.nav.push(AboutPage, { store: store, user: this.user, immediateTA: false, market: null, menuSelected: true, direction: 2 });
      }
    }
    this.hideLoader();
  }

  showLoader() {
    this.loadingProvider.present(LOADING_LOCAL);
  }
  hideLoader() {
    this.loadingProvider.dismiss();
  }
}
