import { Component } from '@angular/core';
import { MenuController, Platform, NavController, NavParams } from 'ionic-angular';
import { User } from "../../models/user";
import { OfferCupon } from "../../models/offerCupon";
import { OfferCuponUser } from '../../models/offerCuponUser';
import { UserProvider } from "../../providers/user/user";
import { OfferCuponProvider } from "../../providers/offerCupon/offerCupon";
import { SwalProvider } from '../../providers/swal/swal';
import { LoadingProvider } from '../../providers/loading/loading';
import { Subscription } from 'rxjs';
import { LandingPage } from '../landing/landing';
import { GeneralProvider } from '../../providers/API/general/general';
import { ERROR_TRY_AGAIN } from '../../providers/errors';
import { AnalyticsProvider } from '../../providers/analytics/analytics';

@Component({
  selector: 'page-addCoupon',
  templateUrl: 'addCoupon.html'
})

export class AddCouponPage {
  user: User;
  offerCupons: Array<OfferCupon>;
  userCupons: Array<OfferCuponUser>;
  code: string;
  type: string;
  private subscriptions: Array<Subscription> = [];

  constructor(
    public userProvider: UserProvider, private swalProvider: SwalProvider, public platform: Platform,
    public offerCuponProvider: OfferCuponProvider, public menuCtrl: MenuController, public nav: NavController,
    public loadingProvider: LoadingProvider, public generalProvider: GeneralProvider,
    public navParams: NavParams, private analyticsProvider: AnalyticsProvider
  ) {
    let sub = this.offerCuponProvider.getCouponsSubject().subscribe(coupons => this.offerCupons = coupons);
    this.subscriptions.push(sub);
    this.user = userProvider.getCurrentUser();
    this.type = navParams.get('type');
    menuCtrl.enable(false);
  }

  ionViewWillEnter() {
    this.platform.registerBackButtonAction(() => {
      this.nav.canGoBack() ? this.nav.pop() : this.nav.setRoot(LandingPage);
    });
  }

  async addCupon() {
    try {
      this.loadingProvider.present();
      let validCoupon = this.offerCuponProvider.checkCoupon(this.code, this.user.offerCupons, null, this.type);
      if (!validCoupon) { throw ERROR_TRY_AGAIN; }
      await this.userProvider.addOfferCupon({ 
        couponId: validCoupon.id, 
        applied: false,
        type: validCoupon.type
      });      
      this.loadingProvider.dismiss();
      this.swalProvider.showInfo('¡Disfruta tu descuento!', 'success', 2000, false);
      this.nav.pop();
    } catch (error) {
      this.analyticsProvider.logButtonClicked('err_addCoupon', 'ADD_COUPON') 
      this.loadingProvider.dismiss();
      this.swalProvider.showInfo(error, 'error');
    }
  }

  ionViewDidLeave() {
    this.subscriptions.forEach(sub => { if(sub) sub.unsubscribe() });
  }
}
