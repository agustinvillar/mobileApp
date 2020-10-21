import { Component } from '@angular/core';
import { MenuController, Platform, NavController } from 'ionic-angular';
import { User } from "../../models/user";
import { OfferCupon } from "../../models/offerCupon";
import { OfferCuponUser } from '../../models/offerCuponUser';
import { UserProvider } from "../../providers/user/user";
import { OfferCuponProvider } from "../../providers/offerCupon/offerCupon";
import { SwalProvider } from '../../providers/swal/swal';
import { LoadingProvider } from '../../providers/loading/loading';
import { Subscription } from 'rxjs';
import { LandingPage } from '../landing/landing';
import { ERROR_INVALID_CODE_NOT_EXISTS, ERROR_USED_COUPON } from '../../providers/errors';


@Component({
  selector: 'page-addCoupon',
  templateUrl: 'addCoupon.html'
})

export class AddCouponPage {
  user: User;
  offerCupons: Array<OfferCupon>;
  userCupons: Array<OfferCuponUser>;
  code: string;
  private subscriptions: Array<Subscription> = [];

  constructor(
    public userProvider: UserProvider, private swalProvider: SwalProvider, public platform: Platform,
    public offerCuponProvider: OfferCuponProvider, public menuCtrl: MenuController, public nav: NavController,
    public loadingProvider: LoadingProvider
  ) {
    let sub = this.offerCuponProvider.couponsSubject.subscribe(coupons => this.offerCupons = coupons);
    this.subscriptions.push(sub);
    this.user = userProvider.getCurrentUser();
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
      let validCupon = this.offerCupons.find(
        coupon => coupon.code.toUpperCase() === this.code.toUpperCase()
      );
      this.checkCoupon(validCupon);
      
      this.user.offerCupons.push({ couponId: validCupon.id, applied: false });
      await this.userProvider.updateOfferCupons(this.user);
      this.loadingProvider.dismiss();
      this.swalProvider.showInfo('¡Disfruta tu descuento!', 'success', 2000, false);
      this.nav.pop();
    } catch (e) {
      this.loadingProvider.dismiss();
      return this.showError(e);
    }
  }

  checkCoupon(coupon: OfferCupon) {
    if (!coupon) { throw ERROR_INVALID_CODE_NOT_EXISTS; }

    if (this.user.offerCupons) {
      if (this.user.offerCupons.find(userCoupon => userCoupon.couponId === coupon.id)) {
        throw ERROR_USED_COUPON;
      }
    } else {
      this.user.offerCupons = new Array<OfferCuponUser>();
    }
  }

  showError(error: string) {
    this.loadingProvider.dismiss();
    this.swalProvider.showInfo(error, 'error');
  }

  ionViewDidLeave() {
    this.subscriptions.forEach(sub => { if(sub) sub.unsubscribe() });
  }
}
