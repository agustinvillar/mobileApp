import { Component } from '@angular/core';
import { ModalController, NavController, NavParams, ViewController } from 'ionic-angular';
import { Store } from '../../models/store';
import { DEFAULT_IMG_PLACEHOLDER } from '../../providers/constants';
import { TITLE_MODAL_RECOMMENDED } from '../../providers/messages';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { LogEvents, Views, PromoCards } from '../../providers/enums';
import { ViewTypes, UserProvider } from '../../providers/user/user';
import { User } from '../../models/user';
import { StoreProvider } from '../../providers/store/store';

@Component({
  selector: 'page-modal-recommended',
  templateUrl: 'modal-recommended.html',
})
export class ModalRecommendedPage {
  readonly TITLE_MODAL_RECOMMENDED = TITLE_MODAL_RECOMMENDED;
  readonly DEFAULT_IMG_PLACEHOLDER = DEFAULT_IMG_PLACEHOLDER;
  readonly promoCards = Object.values(PromoCards);
  readonly STORE_PHOTOS_SIZE: number = 1400;
  public store: Store;
  public user: User;

  /**
   * initialize constructor
   * @param analyticsProvider 
   * @param navCtrl 
   * @param navParams 
   * @param viewCtrl 
   * @param userProvider 
   * @param modalCtrl 
   */
  constructor(
    private analyticsProvider: AnalyticsProvider,
    public navCtrl: NavController,
    public navParams: NavParams,
    public storeProvider: StoreProvider,
    public viewCtrl: ViewController,
    public userProvider: UserProvider,
    public modalCtrl: ModalController) {
    this.store = this.navParams.get('store');
    this.user = this.userProvider.getCurrentUser();
    this.store = storeProvider.setDiscounts(this.store);
    this.analyticsProvider.trackPage(Views.MODAL_RECOMMENDED);
    if (this.store.generalPromotion && this.store.generalPromotion.activated && storeProvider.hasPromo(this.store.generalPromotion, 2)) {
      this.store.activePromotion = this.store.generalPromotion;
    }
  }
  /**
   * get background images
   * @param store 
   * @returns 
   */
  getBackground(store: Store) {

    if (store.photos && store.photos.length > 0) {
      return {
        'background-image': `url(${store.photos[0]})`
      };
    }
    return {
      'background-image': `url(${DEFAULT_IMG_PLACEHOLDER})`
    };
  }

  /**
   * Default Img
   * @returns 
   */
  getImgDefault() {
    return {
      'background-image': `url(${DEFAULT_IMG_PLACEHOLDER})`
    };
  }
  /**
   * hide modal
   */
  dismiss() {
    this.viewCtrl.dismiss();
  }
  /**
   * Go to detail Store (Reserve)
   */
  reserve() {
    this.navParams.get('promotion') ?
      this.analyticsProvider.logEvent(LogEvents.RECOMENDED_OPT_TABLE) :
      this.analyticsProvider.logEvent(LogEvents.RECOMENDED_OPT_TABLE_HOME)
    this.userProvider.setNavigation(ViewTypes.BOOKING);
    this.viewCtrl.dismiss(ViewTypes.BOOKING);
  }
  /**
   * Go to detail Store (Take Away)
   */
  takeAway() {
    this.navParams.get('promotion') ?
      this.analyticsProvider.logEvent(LogEvents.RECOMENDED_OPT_TA) :
      this.analyticsProvider.logEvent(LogEvents.RECOMENDED_OPT_TA_HOME)
    this.userProvider.setNavigation(ViewTypes.TAKE_AWAY);
    this.viewCtrl.dismiss(ViewTypes.TAKE_AWAY);
  }
  /**
   * Join Table by Qr
   */
  joinTable() {
    this.navParams.get('promotion') ?
      this.analyticsProvider.logEvent(LogEvents.RECOMENDED_OPT_TABLE) :
      this.analyticsProvider.logEvent(LogEvents.RECOMENDED_OPT_TABLE_HOME)
    this.viewCtrl.dismiss(ViewTypes.JOIN_TABLE);
  }

  /**
   * Validate if the restaurant has more than one discount available
   * @param store 
   * @returns 
   */
  checkTwoDiscounts(store: Store) {
    if ((store.highestDiscount && store.highestDiscount.discountPercent > 0) &&
      ((store.activeCoupon && store.activeCoupon.showApp) || store.activePromotion)) {
      return true;
    }
    return false;
  }

}