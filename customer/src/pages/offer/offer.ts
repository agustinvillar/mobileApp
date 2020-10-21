import { Component } from '@angular/core';
import { ViewController, NavParams, MenuController, Platform, NavController } from 'ionic-angular';
import { User } from "../../models/user";
import { OfferCupon } from "../../models/offerCupon";
import { UserProvider } from "../../providers/user/user";
import { OfferCuponProvider } from "../../providers/offerCupon/offerCupon";
import { SwalProvider } from '../../providers/swal/swal';
import { HelpPage } from '../help/help';
import { AddCouponPage } from '../addCoupon/addCoupon';
import { Subscription } from 'rxjs';
import { LoadingProvider } from '../../providers/loading/loading';

@Component({
  selector: 'page-offer',
  templateUrl: 'offer.html'
})

export class OfferPage {
  user: User;
  storesCoupons: Array<OfferCupon> = [];
  userCoupons: Array<OfferCupon> = [];
  fromCheckout: boolean = false;
  selectedCupon: OfferCupon;
  private subscriptions: Array<Subscription> = [];

  constructor(
    public userProvider: UserProvider, private swalProvider: SwalProvider, public platform: Platform,
    public offerCuponProvider: OfferCuponProvider, public viewCtrl: ViewController, public navParams: NavParams,
    public menuCtrl: MenuController, public nav: NavController, public loadingProvider: LoadingProvider
  ) {    
    this.menuCtrl.enable(false);
  }

  async ionViewWillEnter() {
    let sub = this.offerCuponProvider.couponsSubject.subscribe(coupons => { 
      this.loadingProvider.present();
      this.storesCoupons = coupons;
      this.user = this.userProvider.getCurrentUser();
      this.userCoupons = this.offerCuponProvider.getUserActiveCoupons(this.user.offerCupons); 
      this.loadingProvider.dismiss();
    });
    this.subscriptions.push(sub);

    this.fromCheckout = this.navParams.get('fromCheckout');
    this.platform.registerBackButtonAction(() => {
      this.dismiss();
    });
  }

  couponInfo(coupon: OfferCupon) {
    this.swalProvider.showCouponDescription(coupon);
  }

  // apply and hide modal
  selectCoupon(coupon: OfferCupon) {
    if (this.fromCheckout) {
      this.selectedCupon = coupon;
      this.viewCtrl.dismiss(coupon);
    }
  }

  addCoupon() {
    this.nav.push(AddCouponPage);
  }

  goToFAQ() {
    this.nav.push(HelpPage);
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

  ionViewDidLeave() {
    this.subscriptions.forEach(sub => { if(sub) sub.unsubscribe() });
  }
}
