import { Component } from '@angular/core';
import {
  MenuController,
  Platform,
  NavParams,
  ViewController,
} from 'ionic-angular';
import { User } from '../../models/user';
import { OfferCupon } from '../../models/offerCupon';
import { OfferCuponUser } from '../../models/offerCuponUser';
import { UserProvider } from '../../providers/user/user';
import { OfferCuponProvider } from '../../providers/offerCupon/offerCupon';
import { SwalProvider } from '../../providers/swal/swal';
import { LoadingProvider } from '../../providers/loading/loading';
import { Subscription } from 'rxjs';
import { GeneralProvider } from '../../providers/API/general/general';
import { ERROR_TRY_AGAIN } from '../../providers/errors';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { LogEvents, Views } from '../../providers/enums';

@Component({
  selector: 'page-addCoupon',
  templateUrl: 'addCoupon.html',
})
export class AddCouponPage {
  user: User;
  offerCupons: Array<OfferCupon>;
  userCupons: Array<OfferCuponUser>;
  code: string;
  type: string;
  private subscriptions: Array<Subscription>= [];
  public menuToogle: boolean = false;
  constructor(
      public userProvider: UserProvider,
      private swalProvider: SwalProvider,
      public platform: Platform,
      public offerCuponProvider: OfferCuponProvider,
      public menuCtrl: MenuController,
      public loadingProvider: LoadingProvider,
      public generalProvider: GeneralProvider,
      public navParams: NavParams,
      private analyticsProvider: AnalyticsProvider,
      public viewCtrl: ViewController
  ) {
      this.type = navParams.get('type');
      this.user = userProvider.getCurrentUser();
      const couponsSub = this.offerCuponProvider
          .getCouponsSubject()
          .subscribe((coupons) => (this.offerCupons = coupons));
      this.subscriptions.push(couponsSub);
      if (!this.navParams.get('menuToogle')) {
          menuCtrl.enable(false);
      }else{
        this.menuToogle= true;
      }
      this.analyticsProvider.trackPage(Views.ADD_COUPON);
  }
  async addCupon() {
      try {
          this.loadingProvider.present();
          const validCoupon = this.offerCuponProvider.checkCoupon(
              this.code,
              this.user.offerCupons,
              null,
              this.type
          );
          if (!validCoupon) {
              throw ERROR_TRY_AGAIN;
          }
          const userCoupon: OfferCuponUser = {
              couponId: validCoupon.id,
              applied: false,
              type: validCoupon.type,
          };
          await this.userProvider.addOfferCupon(userCoupon);
          this.loadingProvider.dismiss();
          this.viewCtrl.dismiss(userCoupon);
      } catch (error) {
          this.analyticsProvider.logEvent(LogEvents.ERROR_ADD_COUPON);
          this.loadingProvider.dismiss();
          this.swalProvider.showInfo(error, 'error');
      }
  }
  dismiss() {
      this.viewCtrl.dismiss();
  }
  ionViewDidLeave() {
      this.subscriptions.forEach((sub) => {
          if (sub) sub.unsubscribe();
      });
      if (this.menuToogle) {
          this.menuCtrl.enable(true);
      }
  }
}